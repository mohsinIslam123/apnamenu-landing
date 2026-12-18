#!/usr/bin/env node
/**
 * PreToolUse guard for Claude Code (zipla.in). Node ESM, zero dependencies,
 * works on macOS, Linux and Windows.
 *
 * Contract: reads the hook JSON payload from stdin.
 *   exit 0 = allow
 *   exit 2 = block, reason printed to stderr as "[SAFETY GUARD BLOCKED] <rule>"
 *
 * FAIL-CLOSED: non-empty stdin that is not a JSON object, or any internal
 * error while inspecting, blocks the tool call.
 *
 * Scope: Bash/Monitor commands, Read, and Edit/Write/MultiEdit.
 * This is a best-effort guard against accidents, not a sandbox. It cannot see
 * through shell variables (`a=rm; $a -rf x`), scripts run from files, or
 * tools outside the settings.json matcher (Grep, Glob, NotebookEdit).
 */
import { writeSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';

const TAG = '[SAFETY GUARD BLOCKED]';
const MAX_DEPTH = 8;

class Block extends Error {}
const block = (rule) => {
  throw new Block(rule);
};

function fail(message) {
  try {
    writeSync(2, `${TAG} ${message}\n`);
  } catch {
    /* stderr closed: still exit 2 */
  }
  process.exit(2);
}

/* ------------------------------------------------------------------ */
/* Path classification                                                 */
/* ------------------------------------------------------------------ */

/** Backslashes to slashes, collapse `.`/`..`, strip leading `./`. */
function normPath(p) {
  let s = path.posix.normalize(String(p).replace(/\\/g, '/'));
  while (s.startsWith('./')) s = s.slice(2);
  return s;
}

const show = (t) => String(t).replace(/\s+/g, ' ').slice(0, 120);

const SEO_BASENAMES = new Set(['robots.txt', '_redirects', '_headers']);

/**
 * Returns 'hooks' | 'settings' | 'env' | 'key' | 'seo' | null.
 * Case-insensitive (macOS/Windows file systems) and ignores trailing dots or
 * spaces that Windows drops. `.env.example` is the only allowed `.env*` file.
 */
function classify(raw) {
  if (typeof raw !== 'string' || raw === '') return null;
  const segs = normPath(raw).toLowerCase().split('/').filter(Boolean);
  if (!segs.length) return null;
  const base = segs[segs.length - 1].replace(/[. ]+$/, '');
  for (let i = 0; i < segs.length - 1; i++) {
    if (segs[i] === '.claude' && segs[i + 1] === 'hooks') return 'hooks';
  }
  if (
    segs.length >= 2 &&
    segs[segs.length - 2] === '.claude' &&
    (base === 'settings.json' || base === 'settings.local.json')
  ) {
    return 'settings';
  }
  if (base.startsWith('.env') && base !== '.env.example') return 'env';
  if (/\.(pem|key)$/.test(base)) return 'key';
  if (SEO_BASENAMES.has(base) || /^sitemap.*\.xml$/.test(base)) return 'seo';
  return null;
}

const SECRET = ['env', 'key'];
const WRITE_PROTECTED = ['env', 'settings', 'hooks', 'seo'];
const NONSECRET_PROTECTED = ['settings', 'hooks', 'seo'];
const hasAny = (kinds, list) => list.some((k) => kinds.has(k));

/* Minimal glob support so `cat .en*` or `rm .claude/hook?/*` do not slip by. */
const GLOB_CATALOG = [
  '.env',
  '.env.local',
  '.env.production',
  '.env.development',
  '.env.test',
  '.env.production.local',
  '.env.development.local',
  '.claude/settings.json',
  '.claude/settings.local.json',
  '.claude/hooks/guard-destructive.mjs',
];

function segRegex(seg) {
  let r = '';
  let i = 0;
  const lead = /^[*?[]/.test(seg);
  while (i < seg.length) {
    const ch = seg[i];
    if (ch === '*') {
      r += '[^/]*';
      i++;
    } else if (ch === '?') {
      r += '[^/]';
      i++;
    } else if (ch === '[') {
      const j = seg.indexOf(']', i + 2);
      if (j < 0) {
        r += '\\[';
        i++;
      } else {
        let cls = seg.slice(i + 1, j).replace(/\\/g, '\\\\');
        if (cls[0] === '!') cls = `^${cls.slice(1)}`;
        r += `[${cls}]`;
        i = j + 1;
      }
    } else if (ch === '{') {
      const j = seg.indexOf('}', i + 1);
      if (j < 0) {
        r += '\\{';
        i++;
      } else {
        const alts = seg.slice(i + 1, j).split(',');
        r += `(?:${alts.map((a) => a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`;
        i = j + 1;
      }
    } else {
      r += ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      i++;
    }
  }
  return (lead ? '(?!\\.)' : '') + r;
}

const globToRegex = (p) => new RegExp(`^${p.split('/').map(segRegex).join('/')}$`, 'i');

function globKinds(t) {
  const out = [];
  try {
    const p = normPath(t);
    const full = globToRegex(p);
    for (const name of GLOB_CATALOG) if (full.test(name)) out.push(classify(name));
    if (p.includes('/')) {
      const last = globToRegex(p.split('/').pop());
      for (const name of GLOB_CATALOG) {
        if (!name.includes('/') && last.test(name)) out.push(classify(name));
      }
    }
  } catch {
    /* un-compilable pattern: ignore */
  }
  return out;
}

/** Raw source text of a word when it holds backslashes the shell parser consumed (PowerShell/cmd paths). */
const rawPath = (w) =>
  w.raw && w.raw.includes('\\') && !/[$`]/.test(w.raw) ? w.raw.replace(/['"]/g, '') : null;

/** Kinds of protected files a shell word may refer to (`--file=.env`, `HEAD:.env`, `@.env`). */
function kindsOf(w) {
  const kinds = new Set();
  const t = w.t;
  const cands = new Set([t, ...t.split(/[=:@]/)]);
  const raw = rawPath(w);
  if (raw) for (const c of [raw, ...raw.split(/[=:@]/)]) cands.add(c);
  for (const c of cands) {
    const k = classify(c);
    if (k) kinds.add(k);
  }
  if (w.glob) for (const k of globKinds(t)) if (k) kinds.add(k);
  return kinds;
}

/* ------------------------------------------------------------------ */
/* Shell parser                                                        */
/* ------------------------------------------------------------------ */
/**
 * Quote-aware parser. Splits on && || ; | & newline, tracks quotes and
 * escapes, recurses into $(...), `...`, <(...), >(...), skips heredoc bodies
 * (but inspects substitutions inside unquoted ones) and records redirections.
 * Text inside quotes stays inside one word, so `git commit -m "rm -rf x"` is
 * a single harmless argument.
 */
const newCmd = () => ({ words: [], redirs: [], heredocs: [] });

function scanSubstitutions(text, depth, out) {
  for (let i = 0; i < text.length; ) {
    if (text[i] === '\\') {
      i += 2;
    } else if (text[i] === '$' && text[i + 1] === '(') {
      i = parseShell(text, i + 2, ')', depth + 1, out);
    } else if (text[i] === '`') {
      i = parseShell(text, i + 1, '`', depth + 1, out);
    } else {
      i++;
    }
  }
}

function parseShell(src, start, term, depth, out) {
  if (depth > MAX_DEPTH) block('Shell nesting too deep to inspect');
  const n = src.length;
  let i = start;
  let cmd = newCmd();
  let word = null;
  let redir = null;
  let hereStrip = null;
  let hereString = false;
  let groupDepth = 0;
  const pendingHere = [];

  const ensure = () => (word ??= { t: '', glob: false, quoted: false, s: i, raw: '' });
  const endWord = () => {
    if (!word) return;
    const w = word;
    word = null;
    w.raw = src.slice(w.s, Math.min(i, n));
    if (redir) {
      redir.word = w;
      cmd.redirs.push(redir);
      redir = null;
    } else if (hereStrip !== null) {
      pendingHere.push({ delim: w.t, strip: hereStrip, quoted: w.quoted, cmd });
      hereStrip = null;
    } else if (hereString) {
      cmd.heredocs.push(w.t);
      hereString = false;
    } else {
      cmd.words.push(w);
    }
  };
  const endCmd = () => {
    endWord();
    redir = null;
    hereStrip = null;
    hereString = false;
    if (cmd.words.length || cmd.redirs.length || cmd.heredocs.length) out.push(cmd);
    cmd = newCmd();
  };

  while (i < n) {
    const c = src[i];

    if (term === ')' && c === ')' && groupDepth === 0) {
      endCmd();
      return i + 1;
    }
    if (term === '`' && c === '`') {
      endCmd();
      return i + 1;
    }

    if (c === '\\') {
      if (src[i + 1] === '\n') {
        i += 2;
      } else if (i + 1 < n) {
        ensure().t += src[i + 1];
        i += 2;
      } else {
        i++;
      }
      continue;
    }

    if (c === "'") {
      const w = ensure();
      w.quoted = true;
      let j = src.indexOf("'", i + 1);
      if (j < 0) j = n;
      w.t += src.slice(i + 1, j);
      i = j + 1;
      continue;
    }

    if (c === '"') {
      const w = ensure();
      w.quoted = true;
      i++;
      while (i < n && src[i] !== '"') {
        const d = src[i];
        if (d === '\\' && i + 1 < n) {
          const e = src[i + 1];
          if (e === '\n') {
            i += 2;
          } else if ('$`"\\'.includes(e)) {
            w.t += e;
            i += 2;
          } else {
            w.t += d + e;
            i += 2;
          }
        } else if (d === '$' && src[i + 1] === '(') {
          w.t += '\uFFFF';
          i = parseShell(src, i + 2, ')', depth + 1, out);
        } else if (d === '`') {
          w.t += '\uFFFF';
          i = parseShell(src, i + 1, '`', depth + 1, out);
        } else {
          w.t += d;
          i++;
        }
      }
      i++;
      continue;
    }

    if (c === '$' && src[i + 1] === "'") {
      const w = ensure();
      w.quoted = true;
      i += 2;
      const esc = { n: '\n', t: '\t', r: '\r', '\\': '\\', "'": "'", '"': '"' };
      while (i < n && src[i] !== "'") {
        if (src[i] === '\\' && i + 1 < n) {
          const e = src[i + 1];
          const hex = e === 'x' ? /^[0-9a-fA-F]{1,2}/.exec(src.slice(i + 2, i + 4)) : null;
          const oct = /[0-7]/.test(e) ? /^[0-7]{1,3}/.exec(src.slice(i + 1, i + 4)) : null;
          if (hex) {
            w.t += String.fromCharCode(parseInt(hex[0], 16));
            i += 2 + hex[0].length;
          } else if (oct) {
            w.t += String.fromCharCode(parseInt(oct[0], 8));
            i += 1 + oct[0].length;
          } else {
            w.t += esc[e] ?? e;
            i += 2;
          }
        } else {
          w.t += src[i++];
        }
      }
      i++;
      continue;
    }

    if (c === '$' && src[i + 1] === '(') {
      ensure().t += '\uFFFF';
      i = parseShell(src, i + 2, ')', depth + 1, out);
      continue;
    }

    if (c === '`') {
      ensure().t += '\uFFFF';
      i = parseShell(src, i + 1, '`', depth + 1, out);
      continue;
    }

    if (c === ' ' || c === '\t' || c === '\r') {
      endWord();
      i++;
      continue;
    }

    if (c === '\n') {
      endCmd();
      i++;
      for (const h of pendingHere.splice(0)) {
        let body = '';
        while (i < n) {
          let eol = src.indexOf('\n', i);
          if (eol < 0) eol = n;
          const line = src.slice(i, eol);
          i = Math.min(eol + 1, n);
          const cmp = (h.strip ? line.replace(/^\t+/, '') : line).replace(/\r$/, '');
          if (cmp === h.delim) break;
          body += `${line}\n`;
        }
        h.cmd.heredocs.push(body);
        if (!h.quoted) scanSubstitutions(body, depth + 1, out);
      }
      continue;
    }

    if (c === ';') {
      endCmd();
      i++;
      continue;
    }

    if (c === '&') {
      if (src[i + 1] === '&') {
        endCmd();
        i += 2;
      } else if (src[i + 1] === '>') {
        endWord();
        redir = { op: 'out' };
        i += src[i + 2] === '>' ? 3 : 2;
      } else {
        endCmd();
        i++;
      }
      continue;
    }

    if (c === '|') {
      endCmd();
      i += src[i + 1] === '|' || src[i + 1] === '&' ? 2 : 1;
      continue;
    }

    if (c === '(') {
      endCmd();
      groupDepth++;
      i++;
      continue;
    }

    if (c === ')') {
      endCmd();
      if (groupDepth > 0) groupDepth--;
      i++;
      continue;
    }

    if (c === '#' && !word) {
      while (i < n && src[i] !== '\n') i++;
      continue;
    }

    if (c === '>' || c === '<') {
      // A bare fd number before the operator (`2>file`) is not a word.
      if (word && !word.quoted && /^\d+$/.test(word.t) && src[i + 1] !== '(') word = null;
      else if (src[i + 1] !== '(') endWord();

      if (src[i + 1] === '(') {
        ensure().t += '\uFFFF';
        i = parseShell(src, i + 2, ')', depth + 1, out);
        continue;
      }
      if (c === '<' && src[i + 1] === '<') {
        if (src[i + 2] === '<') {
          hereString = true;
          i += 3;
        } else {
          let j = i + 2;
          const strip = src[j] === '-';
          if (strip) j++;
          hereStrip = strip;
          i = j;
        }
        continue;
      }
      let j = i + 1;
      if (c === '>' && (src[j] === '>' || src[j] === '|')) j++;
      if (src[j] === '&') {
        const m = /^(\d+|-)/.exec(src.slice(j + 1, j + 9));
        if (m) {
          i = j + 1 + m[0].length; // fd duplication such as 2>&1 or >&-
          continue;
        }
        j++; // `>&file` redirects to a file
      }
      redir = { op: c === '>' ? 'out' : 'in' };
      i = j;
      continue;
    }

    const w = ensure();
    if (c === '*' || c === '?' || c === '[' || c === '{') w.glob = true;
    w.t += c;
    i++;
  }

  endCmd();
  return n;
}

function parseCommands(script, depth) {
  const out = [];
  parseShell(String(script), 0, null, depth, out);
  return out;
}

function reparse(script, depth) {
  if (depth + 1 > MAX_DEPTH) block('Shell nesting too deep to inspect');
  analyzeAll(parseCommands(script, depth + 1), depth + 1);
}

/* ------------------------------------------------------------------ */
/* Command analysis                                                    */
/* ------------------------------------------------------------------ */

const cmdName = (t) =>
  String(t)
    .split(/[\\/]/)
    .pop()
    .toLowerCase()
    .replace(/\.(exe|cmd|bat|ps1|com)$/, '');

/** Names a command word may resolve to: as the shell sees it, and as PowerShell/cmd would (backslash paths). */
const nameVariants = (w) => {
  const out = new Set([cmdName(w.t)]);
  const raw = rawPath(w);
  if (raw) out.add(cmdName(raw));
  return [...out];
};

const PREFIX_SKIP = new Set([
  '!', '{', '}', 'if', 'then', 'else', 'elif', 'fi', 'do', 'done', 'while', 'until',
  'time', 'case', 'esac', 'for', 'select', 'function', 'coproc',
]);
const ASSIGNMENT = /^[A-Za-z_][A-Za-z0-9_]*\+?=/;

function skipFlags(words, valueFlags = new Set()) {
  let i = 0;
  while (i < words.length) {
    const t = words[i].t;
    if (t === '--') {
      i++;
      break;
    }
    if (!t.startsWith('-') || t === '-') break;
    i += valueFlags.has(t) ? 2 : 1;
  }
  return words.slice(i);
}

const set = (...a) => new Set(a);
const PKG_EXEC = set('exec', 'dlx', 'x');

/** Each wrapper returns the wrapped command's words, or null when it is not wrapping anything. */
const WRAPPERS = {
  sudo: (a) => skipFlags(a, set('-u', '-g', '-h', '-p', '-C', '-r', '-t', '-U', '-D', '-T')),
  doas: (a) => skipFlags(a, set('-u', '-C')),
  env: (a) => skipFlags(a, set('-u', '-C', '-S', '--unset', '--chdir', '--split-string')),
  command: (a) => skipFlags(a),
  builtin: (a) => a,
  exec: (a) => skipFlags(a, set('-a')),
  nohup: (a) => skipFlags(a),
  setsid: (a) => skipFlags(a),
  stdbuf: (a) => skipFlags(a),
  nice: (a) => skipFlags(a, set('-n', '--adjustment')),
  ionice: (a) => skipFlags(a, set('-c', '-n', '-p', '-P', '-u')),
  timeout: (a) => skipFlags(a, set('-s', '-k', '--signal', '--kill-after')).slice(1),
  xargs: (a) => skipFlags(a, set('-I', '-n', '-P', '-L', '-s', '-d', '-E', '-a', '-l')),
  npx: (a) => skipFlags(a, set('-p', '--package', '-c', '--call')),
  pnpx: (a) => skipFlags(a, set('-p', '--package')),
  bunx: (a) => skipFlags(a),
};
for (const pm of ['npm', 'pnpm', 'yarn', 'bun']) {
  WRAPPERS[pm] = (a) => {
    const rest = skipFlags(a);
    return rest.length && PKG_EXEC.has(rest[0].t) ? skipFlags(rest.slice(1)) : null;
  };
}

function resolveArgv(words) {
  let w = words.slice();
  for (let guard = 0; guard < 24; guard++) {
    while (w.length && (PREFIX_SKIP.has(w[0].t) || ASSIGNMENT.test(w[0].t))) w.shift();
    if (!w.length) return w;
    const wrap = WRAPPERS[cmdName(w[0].t)];
    if (!wrap) return w;
    const next = wrap(w.slice(1));
    if (next === null) return w;
    w = next;
  }
  return w;
}

function analyzeAll(cmds, depth) {
  for (const cmd of cmds) analyzeCommand(cmd, depth);
}

const SHELLS = set('bash', 'sh', 'zsh', 'dash', 'ksh', 'ash', 'fish', 'csh', 'tcsh');
const RUNNERS = set(
  'npx', 'pnpx', 'bunx', 'npm', 'pnpm', 'yarn', 'bun', 'node', 'nodejs', 'deno',
  'corepack', 'volta', 'cmd', 'powershell', 'pwsh',
);
const INTERPRETERS = set('node', 'nodejs', 'python', 'python3', 'py', 'ruby', 'perl', 'php', 'deno', 'bun', 'lua');

const MUTATORS = set(
  'rm', 'rmdir', 'rd', 'del', 'erase', 'unlink', 'mv', 'move', 'ren', 'rename', 'tee',
  'truncate', 'touch', 'chmod', 'chown', 'chgrp', 'shred', 'dd', 'ed', 'ex', 'ln', 'mklink',
  'new-item', 'ni', 'set-content', 'sc', 'add-content', 'ac', 'out-file', 'clear-content',
  'remove-item', 'ri', 'move-item', 'mi', 'rename-item', 'rni', 'set-item',
);
const COPIERS = set('cp', 'copy', 'rsync', 'scp', 'xcopy', 'robocopy', 'copy-item', 'cpi', 'install');
const READERS = set(
  'cat', 'head', 'tail', 'less', 'more', 'most', 'type', 'bat', 'batcat', 'nl', 'tac',
  'strings', 'xxd', 'od', 'hexdump', 'base64', 'cut', 'sort', 'uniq', 'grep', 'egrep', 'fgrep',
  'rg', 'ag', 'ack', 'awk', 'gawk', 'sed', 'jq', 'yq', 'source', '.', 'get-content', 'gc',
  'select-string', 'sls', 'curl', 'wget', 'tar', 'zip', '7z', 'gzip', 'diff', 'cmp', 'comm',
  'paste', 'fold', 'vi', 'vim', 'nano', 'emacs',
);
const PATTERN_FIRST = set('grep', 'egrep', 'fgrep', 'rg', 'ag', 'ack', 'sed', 'awk', 'gawk', 'jq', 'yq');
const PATTERN_VALUE_FLAGS = set(
  '-m', '-A', '-B', '-C', '-g', '-t', '-T', '-d', '-D', '-j', '-M', '-F', '-v',
  '--glob', '--type', '--max-count', '--include', '--exclude',
);
const GIT_READERS = set('show', 'diff', 'log', 'blame', 'annotate', 'grep', 'cat-file', 'difftool');
const GIT_PATH_MUTATORS = set('rm', 'mv', 'checkout', 'restore');

/** Drops the search pattern / program text so `grep "\.env" src/` is not mistaken for a path. */
function dropPattern(args) {
  const texts = args.map((a) => a.t);
  if (texts.some((t) => t === '-e' || t === '-f' || t.startsWith('--regexp') || t.startsWith('--file'))) {
    return args;
  }
  const out = [];
  let done = false;
  let skipNext = false;
  for (const a of args) {
    if (skipNext) {
      skipNext = false;
      out.push(a);
    } else if (a.t.startsWith('-') && a.t !== '-') {
      if (PATTERN_VALUE_FLAGS.has(a.t)) skipNext = true;
      out.push(a);
    } else if (!done) {
      done = true;
    } else {
      out.push(a);
    }
  }
  return out;
}

function hasInPlace(name, texts) {
  if (name === 'sed' || name === 'perl' || name === 'ruby') {
    return texts.some((t) => t.startsWith('--in-place') || (!t.startsWith('--') && /^-[A-Za-z]*i/.test(t)));
  }
  if (name === 'awk' || name === 'gawk') return texts.some((t) => /^inplace/.test(t));
  return false;
}

/* ---- filesystem wipe ---- */
function checkWipe(name, texts) {
  if (name === 'rm') {
    let rec = false;
    let force = false;
    for (const t of texts) {
      if (t === '--') break;
      if (t.startsWith('--')) {
        if (t === '--recursive') rec = true;
        if (t === '--force') force = true;
      } else if (/^-[A-Za-z]+$/.test(t)) {
        if (/[rR]/.test(t)) rec = true;
        if (t.includes('f')) force = true;
      }
    }
    if (rec && force) block('Filesystem wipe: rm -rf');
  }
  if (name === 'rimraf') block('Filesystem wipe: rimraf');
  if (
    (name === 'rmdir' || name === 'rd' || name === 'del' || name === 'erase') &&
    texts.some((t) => t.toLowerCase() === '/s')
  ) {
    block(`Filesystem wipe: ${name} /s`);
  }
  if (name === 'remove-item' || name === 'ri') {
    const l = texts.map((t) => t.toLowerCase());
    if (l.some((t) => t.startsWith('-r')) && l.some((t) => t.startsWith('-fo'))) {
      block('Filesystem wipe: Remove-Item -Recurse -Force');
    }
  }
}

/* ---- git ---- */
const isMain = (s) => /^(main|master)$/i.test(s);
const isWholeTree = (x) => /^(?:\.\/*|\*|:\/\.?\*?)$/.test(x.replace(/\\/g, '/'));

function currentBranch() {
  try {
    const r = spawnSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], {
      cwd: CWD,
      encoding: 'utf8',
      timeout: 3000,
      windowsHide: true,
    });
    return r.status === 0 ? r.stdout.trim() : '';
  } catch {
    return '';
  }
}

function checkGit(args) {
  const t = args.map((a) => a.t);
  const GLOBAL_VALUE = set('-C', '-c', '--git-dir', '--work-tree', '--namespace', '--exec-path', '--super-prefix', '--config-env');
  let i = 0;
  while (i < t.length && t[i].startsWith('-')) i += GLOBAL_VALUE.has(t[i]) ? 2 : 1;
  const sub = (t[i] ?? '').toLowerCase();
  const restWords = args.slice(i + 1);
  const rest = t.slice(i + 1);
  const shortFlag = (x, ch) => !x.startsWith('--') && new RegExp(`^-[A-Za-z]*${ch}`).test(x);

  if (sub === 'push') {
    const VALUE = set('-o', '--push-option', '--repo', '--receive-pack', '--exec');
    const pos = [];
    for (let k = 0; k < rest.length; k++) {
      const x = rest[k];
      if (x === '--') {
        pos.push(...rest.slice(k + 1));
        break;
      }
      if (x.startsWith('--')) {
        const nm = x.split('=')[0];
        if (nm === '--force' || nm === '--force-with-lease' || nm === '--force-if-includes') {
          block('git push --force (force push)');
        }
        if (nm === '--mirror' || nm === '--all') block(`git push ${nm} (touches main/master)`);
        if (VALUE.has(nm) && !x.includes('=')) k++;
      } else if (x.startsWith('-') && x.length > 1) {
        if (VALUE.has(x)) k++;
        else if (shortFlag(x, 'f')) block('git push -f (force push)');
      } else {
        pos.push(x);
      }
    }
    for (const ref of pos) {
      if (ref.startsWith('+')) block('git push with forced refspec (+)');
      const dst = (ref.includes(':') ? ref.slice(ref.lastIndexOf(':') + 1) : ref).replace(/^refs\/heads\//, '');
      if (isMain(dst)) block(`git push to ${dst} (direct main/master push or delete)`);
    }
    const refspecs = pos.slice(1);
    if (!refspecs.length || refspecs.every((r) => ['head', '@', '.'].includes(r.toLowerCase()))) {
      const br = currentBranch();
      if (isMain(br)) block(`git push while on ${br} (direct main/master push)`);
    }
    return;
  }

  if (sub === 'reset' && rest.includes('--hard')) block('git reset --hard');

  if (sub === 'clean') {
    const dry = rest.some((x) => x === '--dry-run' || shortFlag(x, 'n'));
    const force = rest.some((x) => x === '--force' || shortFlag(x, 'f'));
    if (force && !dry) block('git clean -f (deletes untracked files)');
  }

  if (sub === 'checkout') {
    if (rest.some((x) => x === '--force' || shortFlag(x, 'f'))) block('git checkout -f (discards local changes)');
    const dd = rest.indexOf('--');
    const paths = dd >= 0 ? rest.slice(dd + 1) : rest.filter((x) => !x.startsWith('-'));
    if (paths.some(isWholeTree)) block('git checkout -- . (discards all local changes)');
  }

  if (sub === 'restore') {
    const staged = rest.some((x) => x === '--staged' || shortFlag(x, 'S'));
    const worktree = rest.some((x) => x === '--worktree' || shortFlag(x, 'W'));
    const paths = [];
    for (let k = 0; k < rest.length; k++) {
      const x = rest[k];
      if (x === '--') {
        paths.push(...rest.slice(k + 1));
        break;
      }
      if (x === '-s' || x === '--source' || x === '--pathspec-from-file') k++;
      else if (!x.startsWith('-')) paths.push(x);
    }
    if (!(staged && !worktree) && paths.some(isWholeTree)) block('git restore . (discards all local changes)');
  }

  if (sub === 'branch') {
    const targets = rest.filter((x) => !x.startsWith('-')).map((x) => x.replace(/^[^/]+\//, ''));
    const destructive = rest.some(
      (x) => ['--delete', '--move', '--force'].includes(x) || (!x.startsWith('--') && /^-[A-Za-z]*[dDmMf]/.test(x)),
    );
    if (destructive && targets.some(isMain)) block('git branch delete/move/force of main/master');
  }

  if (GIT_PATH_MUTATORS.has(sub) && restWords.some((w) => hasAny(kindsOf(w), WRITE_PROTECTED))) {
    block(`git ${sub} on a protected file`);
  }
  if (GIT_READERS.has(sub) && restWords.some((w) => hasAny(kindsOf(w), SECRET))) {
    block(`git ${sub} would print a secret file`);
  }
}

/* ---- production deploy ---- */
function checkDeploy(argv) {
  const variants = argv.map(nameVariants);
  const at = variants.findIndex((v, k) => v.includes('wrangler') && (k === 0 || variants[0].some((n) => RUNNERS.has(n))));
  if (at < 0) return;
  const VALUE = set('-c', '--config', '-e', '--env', '--cwd');
  const pos = [];
  const tail = argv.slice(at + 1).map((a) => a.t);
  for (let k = 0; k < tail.length && pos.length < 3; k++) {
    const x = tail[k];
    if (x.startsWith('-')) {
      if (VALUE.has(x)) k++;
    } else {
      pos.push(x.toLowerCase());
    }
  }
  const head = pos.slice(0, 2);
  if (head.includes('deploy') || head.includes('publish')) {
    block('Production deploy (wrangler deploy / wrangler pages deploy)');
  }
  if (pos[0] === 'pages' && pos[1] === 'deployment' && pos[2] === 'create') {
    block('Production deploy (wrangler pages deployment create)');
  }
}

/* ---- protected files: tamper and secret leaks ---- */
function checkFiles(name, args) {
  const texts = args.map((a) => a.t);
  const scanned = PATTERN_FIRST.has(name) ? dropPattern(args) : args;
  const kinds = scanned.map(kindsOf);
  const any = (list) => kinds.some((k) => hasAny(k, list));

  if (MUTATORS.has(name) || hasInPlace(name, texts)) {
    if (any(WRITE_PROTECTED)) block(`Shell command (${name}) modifies a protected file`);
  }

  if (COPIERS.has(name)) {
    if (any(SECRET)) block(`Shell command (${name}) touches a secret file`);
    const targetFlag = texts.some((t) => t === '-t' || t.startsWith('--target-directory'));
    const positional = scanned.map((a, idx) => (a.t.startsWith('-') ? -1 : idx)).filter((idx) => idx >= 0);
    const dest = positional.length ? positional[positional.length - 1] : -1;
    if (targetFlag ? any(NONSECRET_PROTECTED) : dest >= 0 && hasAny(kinds[dest], WRITE_PROTECTED)) {
      block(`Shell command (${name}) overwrites a protected file`);
    }
  }

  if (READERS.has(name) && any(SECRET)) block(`Shell command (${name}) reads a secret file`);
}

/* ---- inline interpreter code (node -e, python -c, heredocs) ---- */
const ENV_REF = /(?:^|[\s'"`/\\=:(\[,])(\.env[\w.*-]*)/gi;
const PROTECTED_REF =
  /\.claude[/\\]+(?:settings(?:\.local)?\.json|hooks)|(?:^|[\s'"`/\\=,(\[])(?:robots\.txt|_redirects|_headers|sitemap[\w.-]*\.xml)(?![\w.-])/i;
const WRITE_WORDS =
  /\b(?:write|append|unlink|rm|rmdir|rename|copy|cp|truncate|chmod|chown|symlink|link|mkdir|outputFile|createWriteStream)\w*|\bopen\s*\([^,)]*,\s*(?:mode\s*=\s*)?['"][rwxab+t]*[wax+]/i;

function checkInline(name, args, cmd) {
  if (!INTERPRETERS.has(name)) return;
  const texts = args.map((a) => a.t);
  const inline =
    cmd.heredocs.length > 0 ||
    texts.includes('-') ||
    texts.some((t) => (!t.startsWith('--') && /^-[A-Za-z]*[ecprE]/.test(t)) || t === '--eval' || t === '--print' || t.startsWith('--eval=')) ||
    (name === 'deno' && texts[0] === 'eval');
  if (!inline) return;
  const text = [...texts, ...cmd.heredocs].join('\n');
  for (const m of text.matchAll(ENV_REF)) {
    if (m[1].toLowerCase() !== '.env.example') block(`Inline ${name} code references a secret .env file`);
  }
  if (PROTECTED_REF.test(text) && WRITE_WORDS.test(text)) {
    block(`Inline ${name} code writes to a protected file`);
  }
}

function analyzeCommand(cmd, depth) {
  if (depth > MAX_DEPTH) block('Shell nesting too deep to inspect');

  for (const r of cmd.redirs) {
    const kinds = kindsOf(r.word);
    if (r.op === 'out' && hasAny(kinds, WRITE_PROTECTED)) {
      block(`Shell redirect writes to a protected file: ${show(r.word.t)}`);
    }
    if (r.op === 'in' && hasAny(kinds, SECRET)) {
      block(`Shell redirect reads a secret file: ${show(r.word.t)}`);
    }
  }

  const argv = resolveArgv(cmd.words);
  if (!argv.length) return;
  for (const name of nameVariants(argv[0])) analyzeResolved(cmd, argv, name, depth);
}

function analyzeResolved(cmd, argv, name, depth) {
  const args = argv.slice(1);
  const texts = args.map((a) => a.t);

  // Re-inspect code handed to another shell.
  if (SHELLS.has(name)) {
    const k = texts.findIndex((t) => /^-[A-Za-z]*c[A-Za-z]*$/.test(t));
    if (k >= 0 && texts[k + 1] !== undefined) reparse(texts[k + 1], depth);
    else for (const h of cmd.heredocs) reparse(h, depth);
  } else if (name === 'eval') {
    reparse(texts.join(' '), depth);
  } else if (name === 'cmd') {
    const k = texts.findIndex((t) => /^\/[ck]$/i.test(t));
    if (k >= 0) reparse(texts.slice(k + 1).join(' '), depth);
  } else if (name === 'powershell' || name === 'pwsh') {
    const k = texts.findIndex((t) => /^-(c|command)$/i.test(t));
    const e = texts.findIndex((t) => /^-(e|ec|encodedcommand)$/i.test(t));
    if (k >= 0) reparse(texts.slice(k + 1).join(' '), depth);
    if (e >= 0 && texts[e + 1]) reparse(Buffer.from(texts[e + 1], 'base64').toString('utf16le'), depth);
  } else if (name === 'npx' || name === 'pnpx') {
    const k = texts.findIndex((t) => t === '-c' || t === '--call');
    if (k >= 0 && texts[k + 1] !== undefined) reparse(texts[k + 1], depth);
  } else if (name === 'find' || name === 'fd') {
    for (let k = 0; k < texts.length; k++) {
      if (/^-(exec|execdir|ok|okdir)$/.test(texts[k]) || (name === 'fd' && /^(-x|-X|--exec|--exec-batch)$/.test(texts[k]))) {
        let end = k + 1;
        while (end < texts.length && texts[end] !== ';' && texts[end] !== '+') end++;
        analyzeCommand({ words: args.slice(k + 1, end), redirs: [], heredocs: [] }, depth + 1);
        k = end;
      }
    }
  }

  checkWipe(name, texts);
  if (name === 'git') checkGit(args);
  checkDeploy(argv);
  checkFiles(name, args);
  checkInline(name, args, cmd);
}

/* ------------------------------------------------------------------ */
/* Tool dispatch                                                       */
/* ------------------------------------------------------------------ */

let CWD = process.cwd();

function inspect(payload) {
  const tool = payload.tool_name;
  const input = payload.tool_input;
  if (typeof tool !== 'string') block('Malformed hook input');
  if (typeof payload.cwd === 'string' && payload.cwd) CWD = payload.cwd;

  if (tool === 'Bash' || tool === 'Monitor') {
    if (input === null || typeof input !== 'object') block('Malformed hook input');
    const command = input?.command;
    if (typeof command !== 'string') block('Malformed hook input');
    analyzeAll(parseCommands(command, 0), 0);
    return;
  }

  if (tool === 'Read' || tool === 'Edit' || tool === 'Write' || tool === 'MultiEdit') {
    if (input === null || typeof input !== 'object') block('Malformed hook input');
    const target = input?.file_path ?? input?.path;
    if (target === undefined) return;
    if (typeof target !== 'string') block('Malformed hook input');
    const kind = classify(target);
    const shown = show(normPath(target));
    if (tool === 'Read') {
      if (kind === 'env' || kind === 'key') block(`Read of secret file: ${shown}`);
    } else if (kind && WRITE_PROTECTED.includes(kind)) {
      block(`${tool} of protected file: ${shown}`);
    }
  }
}

async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  return Buffer.concat(chunks).toString('utf8').replace(/^\uFEFF/, '');
}

async function main() {
  const raw = await readStdin();
  if (raw.trim() === '') process.exit(0);

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    fail('Malformed hook input');
  }
  if (payload === null || typeof payload !== 'object' || Array.isArray(payload)) fail('Malformed hook input');

  try {
    inspect(payload);
  } catch (err) {
    fail(err instanceof Block ? err.message : `Guard error, failing closed (${err?.message ?? err})`);
  }
  process.exit(0);
}

main().catch((err) => fail(`Guard error, failing closed (${err?.message ?? err})`));

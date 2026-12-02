// Responsive WebP sets for the Home hero (mobile Core Web Vitals).
//
// Single source of truth: index.astro calls getHeroMedia() once and hands the SAME objects to
//   - Layout.astro  -> <link rel="preload" as="image" imagesrcset imagesizes>  (LCP image only)
//   - Hero.jsx      -> <img srcset sizes>
// so the preload and the <img> carry byte-identical srcset/sizes strings. A mismatch would make the
// browser fetch the hero twice, so never hand-write these strings in two places.
//
// Output files are emitted by astro:assets as content-hashed /_astro/*.webp (immutable cache, see public/_headers).
// The full-size originals stay in public/images/ because JSON-LD (Product.image) and other pages point at them.
import { getImage } from 'astro:assets';
import printer from '../assets/hero-printer-billing-machine.webp';
import dashboard from '../assets/screen-dashboard.webp';
import newOrder from '../assets/screen-new-order.webp';

async function buildSet(source, { widths, quality, sizes, defaultWidth }) {
  const variants = await Promise.all(
    widths.map(async (width) => {
      const image = await getImage({ src: source, width, format: 'webp', quality });
      return { width, url: image.src };
    })
  );
  const fallback = variants.find((v) => v.width === defaultWidth) ?? variants[0];
  return {
    src: fallback.url,
    srcSet: variants.map((v) => `${v.url} ${v.width}w`).join(', '),
    sizes,
    // Intrinsic size of the master file. Every variant keeps this aspect ratio (resized by width only).
    width: source.width,
    height: source.height,
  };
}

let cached;

export function getHeroMedia() {
  cached ??= (async () => {
    const [printerSet, dashboardSet, newOrderSet] = await Promise.all([
      // .zh-mach-img renders 148-303 CSS px wide. Measured with Playwright at 320-1920px (every 4px):
      //   below 600px: 0.52 x (viewport - 76px) | 600-899px: capped at 272.5px | 900-1059px: 0.2888 x viewport - 40.3px
      //   1060-1179px: 0.3062 x viewport - 58.8px | from 1180px: capped at 302.6px. Each value is rounded up by under 1px.
      buildSet(printer, {
        widths: [240, 360, 540, 760],
        quality: 78,
        defaultWidth: 360,
        sizes: '(min-width: 1180px) 303px, (min-width: 1060px) calc(30.65vw - 58.5px), (min-width: 900px) calc(28.9vw - 40px), (min-width: 600px) 273px, calc(52vw - 39.5px)',
      }),
      // .zh-phoneh img is 0.554 x the printer width below 900px and 0.5125 x from 900px (82-155 CSS px), same breakpoints as above.
      buildSet(dashboard, {
        widths: [180, 340, 540, 720],
        quality: 76,
        defaultWidth: 180,
        sizes: '(min-width: 1180px) 156px, (min-width: 1060px) calc(15.7vw - 30px), (min-width: 900px) calc(14.8vw - 20.5px), (min-width: 600px) 151px, calc(28.8vw - 22px)',
      }),
      // .zh-device--phone .zh-pf: min(232px, 60vw) minus 8px frame padding = 224 CSS px from 387px up.
      buildSet(newOrder, {
        widths: [320, 400, 480, 585],
        quality: 78,
        defaultWidth: 480,
        sizes: '(max-width: 386px) calc(60vw - 8px), 224px',
      }),
    ]);
    return { printer: printerSet, dashboard: dashboardSet, newOrder: newOrderSet };
  })();
  return cached;
}

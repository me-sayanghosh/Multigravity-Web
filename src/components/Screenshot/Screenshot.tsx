import type { Screenshot as ScreenshotData } from '@/assets/screenshots';

export type ScreenshotProps = {
  shot: ScreenshotData;
  /** Rendered width hint for the browser, e.g. "(min-width: 1024px) 60vw, 100vw". */
  sizes?: string;
  /** Load immediately (above the fold) instead of lazily. */
  priority?: boolean;
  /** Empty alt text, for images inside a link or card that already names them. */
  decorative?: boolean;
  className?: string;
};

/** Responsive app screenshot: AVIF, then WebP, at two widths. */
export function Screenshot({
  shot,
  sizes = '(min-width: 1280px) 1200px, 100vw',
  priority = false,
  decorative = false,
  className,
}: ScreenshotProps) {
  return (
    <picture>
      <source type="image/avif" srcSet={shot.avif} sizes={sizes} />
      <source type="image/webp" srcSet={shot.webp} sizes={sizes} />
      <img
        src={shot.src}
        alt={decorative ? '' : shot.alt}
        width={shot.width}
        height={shot.height}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        decoding="async"
        className={className}
      />
    </picture>
  );
}

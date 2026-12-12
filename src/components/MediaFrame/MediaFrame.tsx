import type { CSSProperties, ReactNode } from 'react';
import styles from './MediaFrame.module.css';

export type MediaFrameProps = {
  /** Width / height, e.g. "16 / 10". The media is cropped to fill it. */
  aspectRatio?: string;
  /** Optional caption shown under the frame. */
  caption?: ReactNode;
  /** Background behind transparent or loading media. */
  tone?: 'surface' | 'inverse';
  className?: string;
  /** An <img>, <picture>, <video> or any element to frame. */
  children: ReactNode;
};

/** Rounded, outlined frame for screenshots and video. */
export function MediaFrame({
  aspectRatio = '16 / 10',
  caption,
  tone = 'surface',
  className,
  children,
}: MediaFrameProps) {
  return (
    <figure className={[styles.figure, className].filter(Boolean).join(' ')}>
      <div
        className={[styles.frame, styles[tone]].join(' ')}
        style={{ '--media-aspect': aspectRatio } as CSSProperties}
      >
        {children}
      </div>
      {caption != null && <figcaption className={styles.caption}>{caption}</figcaption>}
    </figure>
  );
}

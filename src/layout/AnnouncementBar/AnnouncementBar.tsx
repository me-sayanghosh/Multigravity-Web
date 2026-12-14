import { useState } from 'react';
import { Link } from 'react-router';
import { Badge } from '@/components/Badge';
import { Icon } from '@/components/Icon';
import { announcement as defaultAnnouncement, type Announcement } from '@/config/announcement';
import styles from './AnnouncementBar.module.css';

const storageKey = (id: string) => `mg:announcement-dismissed:${id}`;

function isDismissed(id: string): boolean {
  try {
    return localStorage.getItem(storageKey(id)) === '1';
  } catch {
    return false; // Storage can be blocked (private mode, strict settings).
  }
}

function rememberDismissed(id: string): void {
  try {
    localStorage.setItem(storageKey(id), '1');
  } catch {
    // Not persisted; the bar is still hidden for this visit.
  }
}

/** One-line announcement with a "New" badge, a link, and a dismiss button that is remembered. */
export function AnnouncementBar({
  announcement = defaultAnnouncement,
  variant = 'bar',
}: {
  announcement?: Announcement | null;
  variant?: 'bar' | 'pill';
}) {
  const [dismissed, setDismissed] = useState(() =>
    announcement ? isDismissed(announcement.id) : true,
  );

  if (!announcement || dismissed) return null;

  const dismiss = () => {
    rememberDismissed(announcement.id);
    setDismissed(true);
  };

  if (variant === 'pill') {
    return (
      <aside className={`${styles.pillAside} no-print`} aria-label="Announcement">
        <div className={styles.pill}>
          <Link to={announcement.href} className={styles.pillLink}>
            <Badge>{announcement.badge}</Badge>
            <span className={styles.text}>{announcement.text}</span>
            <span className={styles.cta}>
              {announcement.linkLabel}
              <Icon name="arrow-right" size={14} />
            </span>
          </Link>
          <button type="button" className={styles.pillDismiss} onClick={dismiss}>
            <Icon name="close" size={14} />
            <span className="visually-hidden">Dismiss announcement</span>
          </button>
        </div>
      </aside>
    );
  }

  return (
    <aside className={`${styles.bar} no-print`} aria-label="Announcement">
      <div className={`container ${styles.inner}`}>
        <Link to={announcement.href} className={styles.message}>
          <Badge>{announcement.badge}</Badge>
          <span className={styles.text}>{announcement.text}</span>
          <span className={styles.cta}>
            {announcement.linkLabel}
            <Icon name="arrow-right" size={14} />
          </span>
        </Link>
        <button type="button" className={styles.dismiss} onClick={dismiss}>
          <Icon name="close" size={16} />
          <span className="visually-hidden">Dismiss announcement</span>
        </button>
      </div>
    </aside>
  );
}

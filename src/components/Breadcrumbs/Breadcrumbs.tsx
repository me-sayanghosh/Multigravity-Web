import { Fragment } from 'react';
import { Link } from 'react-router';
import { Icon } from '@/components/Icon';
import styles from './Breadcrumbs.module.css';

export type Crumb = { label: string; href?: string };

/** "Use cases › Team lead". The last crumb is the current page and is not a link. */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className={styles.breadcrumbs}>
      <ol>
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <Fragment key={item.label}>
              <li>
                {last || !item.href ? (
                  <span aria-current={last ? 'page' : undefined}>{item.label}</span>
                ) : (
                  <Link to={item.href}>{item.label}</Link>
                )}
              </li>
              {!last && (
                <li aria-hidden="true" className={styles.separator}>
                  <Icon name="chevron-right" size={14} />
                </li>
              )}
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}

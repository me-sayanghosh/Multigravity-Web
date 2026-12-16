import { architectureSteps } from './architectureSteps';
import styles from './ArchitectureDiagram.module.css';

const accounts = ['Account 1', 'Account 2', 'Account 3'];

/**
 * The desktop app and its per-account profiles talking to Google.
 * Drawn in SVG with theme colours; scrolls sideways on narrow screens.
 */
export function ArchitectureDiagram() {
  return (
    <figure className={styles.figure}>
      {/* Scrolls sideways on narrow screens, so it must be focusable (WCAG 2.1.1). */}
      <div
        className={styles.scroller}
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        role="group"
        aria-label="Architecture diagram (scrolls sideways on narrow screens)"
      >
        <svg
          viewBox="0 0 960 420"
          className={styles.svg}
          role="img"
          aria-labelledby="architecture-title"
          aria-describedby="architecture-desc"
        >
          <title id="architecture-title">MultiGravity architecture</title>
          <desc id="architecture-desc">{architectureSteps.join(' ')}</desc>
          <defs>
            <marker
              id="arrow"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M0 0 L10 5 L0 10 z" className={styles.arrowHead} />
            </marker>
          </defs>

          {/* Your computer */}
          <rect x="20" y="20" width="420" height="380" rx="24" className={styles.zone} />
          <text x="44" y="52" className={styles.zoneLabel}>
            Your computer
          </text>
          <rect x="44" y="72" width="372" height="72" rx="16" className={styles.primary} />
          <text x="230" y="104" className={styles.primaryTitle} textAnchor="middle">
            MultiGravity desktop
          </text>
          <text x="230" y="126" className={styles.primaryNote} textAnchor="middle">
            native desktop app
          </text>
          {accounts.map((name, i) => {
            const x = 44 + i * 128;
            return (
              <g key={name}>
                <line x1={x + 58} y1="144" x2={x + 58} y2="196" className={styles.link} />
                <rect x={x} y="196" width="116" height="84" rx="14" className={styles.node} />
                <text x={x + 58} y="230" className={styles.nodeTitle} textAnchor="middle">
                  {name}
                </text>
                <text x={x + 58} y="252" className={styles.nodeNote} textAnchor="middle">
                  agy · 0700 profile
                </text>
              </g>
            );
          })}
          <text x="44" y="318" className={styles.note}>
            Separate branch per task
          </text>
          <text x="44" y="338" className={styles.note}>
            No shared tokens or passwords
          </text>

          {/* Google */}
          <rect x="540" y="178" width="400" height="72" rx="16" className={styles.node} />
          <text x="740" y="210" className={styles.nodeTitle} textAnchor="middle">
            Google Antigravity
          </text>
          <text x="740" y="232" className={styles.nodeNote} textAnchor="middle">
            each account signs in with Google’s own OAuth
          </text>
          <path d="M 416 238 H 470 V 214 H 534" className={styles.link} markerEnd="url(#arrow)" />
        </svg>
      </div>
      <figcaption className={styles.caption}>
        <ol>
          {architectureSteps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </figcaption>
    </figure>
  );
}

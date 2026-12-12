import { architectureSteps } from './architectureSteps';
import styles from './ArchitectureDiagram.module.css';

const accounts = ['Account 1', 'Account 2', 'Account 3'];

/**
 * Desktop ↔ relay ↔ phone, plus the per-account profiles talking to Google.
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
            sandboxed Electron app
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
          <rect x="540" y="20" width="400" height="72" rx="16" className={styles.node} />
          <text x="740" y="52" className={styles.nodeTitle} textAnchor="middle">
            Google Antigravity
          </text>
          <text x="740" y="74" className={styles.nodeNote} textAnchor="middle">
            each account signs in with Google’s own OAuth
          </text>
          <path d="M 416 238 H 470 V 56 H 534" className={styles.link} markerEnd="url(#arrow)" />

          {/* Relay and phone */}
          <rect x="540" y="176" width="170" height="104" rx="16" className={styles.node} />
          <text x="625" y="214" className={styles.nodeTitle} textAnchor="middle">
            Relay
          </text>
          <text x="625" y="236" className={styles.nodeNote} textAnchor="middle">
            sees ciphertext only
          </text>
          <text x="625" y="256" className={styles.nodeNote} textAnchor="middle">
            your own, or hosted
          </text>

          <rect x="790" y="140" width="150" height="240" rx="28" className={styles.phone} />
          <text x="865" y="214" className={styles.nodeTitle} textAnchor="middle">
            Phone
          </text>
          <text x="865" y="236" className={styles.nodeNote} textAnchor="middle">
            web app
          </text>
          <text x="865" y="256" className={styles.nodeNote} textAnchor="middle">
            PIN or passkey
          </text>

          <line
            x1="440"
            y1="214"
            x2="534"
            y2="214"
            className={styles.secure}
            markerEnd="url(#arrow)"
          />
          <line
            x1="710"
            y1="214"
            x2="784"
            y2="214"
            className={styles.secure}
            markerEnd="url(#arrow)"
          />
          <text x="625" y="306" className={styles.secureLabel} textAnchor="middle">
            WSS out · AES-256-GCM end to end
          </text>

          <path
            d="M 440 370 H 784"
            className={styles.direct}
            markerStart="url(#arrow)"
            markerEnd="url(#arrow)"
          />
          <text x="612" y="358" className={styles.note} textAnchor="middle">
            or direct over Tailscale / private network
          </text>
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

import type { CSSProperties } from 'react';
import {
  paletteTokens,
  semanticTokens,
  shapeTokens,
  spacingTokens,
  typeSteps,
} from '@/styles/tokenManifest';
import { Logo } from '@/components/Logo';
import styles from './TokensPage.module.css';

/** Dev-only page that previews every design token. Route: /_tokens */
export function TokensPage() {
  return (
    <main className={`container ${styles.page}`}>
      <header className="stack">
        <p className="t-sm t-muted">Dev only</p>
        <h1 className="t-5xl">Design tokens</h1>
      </header>

      <section className={styles.block} aria-labelledby="brand">
        <h2 id="brand">Brand</h2>
        <div className="cluster" style={{ '--cluster-gap': 'var(--space-2xl)' } as CSSProperties}>
          <Logo size={40} />
          <Logo size={24} />
          <Logo variant="mark" size={40} />
          <span data-theme="inverse" className={styles.logoOnDark}>
            <Logo size={24} />
          </span>
        </div>
      </section>

      <section className={styles.block} aria-labelledby="palette">
        <h2 id="palette">Palette</h2>
        <SwatchGrid tokens={paletteTokens} />
      </section>

      <section className={styles.block} aria-labelledby="semantic">
        <h2 id="semantic">Semantic</h2>
        <SwatchGrid tokens={semanticTokens} />
      </section>

      <section className={styles.block} aria-labelledby="type">
        <h2 id="type">Type scale</h2>
        <div className="stack" style={{ '--stack-gap': 'var(--space-lg)' } as CSSProperties}>
          {typeSteps.map((step) => (
            <div key={step} className={styles.typeRow}>
              <code className="t-xs t-muted">{step}</code>
              <p className={`t-${step}`}>Parallel agents, one command center</p>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.block} aria-labelledby="spacing">
        <h2 id="spacing">Spacing</h2>
        <div className="stack">
          {spacingTokens.map((token) => (
            <div key={token} className={styles.spaceRow}>
              <code className="t-xs t-muted">{token}</code>
              <span className={styles.spaceBar} style={{ width: `var(${token})` }} />
            </div>
          ))}
        </div>
      </section>

      <section className={styles.block} aria-labelledby="shape">
        <h2 id="shape">Corners</h2>
        <div className="cluster" style={{ '--cluster-gap': 'var(--space-lg)' } as CSSProperties}>
          {shapeTokens.map((token) => (
            <div key={token} className="stack">
              <span className={styles.shape} style={{ borderRadius: `var(${token})` }} />
              <code className="t-xs t-muted">{token.replace('--shape-corner-', '')}</code>
            </div>
          ))}
        </div>
      </section>

      <section data-theme="inverse" className={styles.inverse} aria-labelledby="inverse">
        <h2 id="inverse">Inverse theme</h2>
        <p className="t-muted">Any element with data-theme=&quot;inverse&quot; renders dark.</p>
        <SwatchGrid tokens={semanticTokens.slice(0, 8)} />
      </section>
    </main>
  );
}

function SwatchGrid({ tokens }: { tokens: string[] }) {
  return (
    <ul role="list" className={styles.swatches}>
      {tokens.map((token) => (
        <li key={token} className={styles.swatch}>
          <span className={styles.chip} style={{ background: `var(${token})` }} />
          <code className="t-xs">{token}</code>
        </li>
      ))}
    </ul>
  );
}

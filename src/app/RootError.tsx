/**
 * Last resort: shown if the whole app, shell included, fails. It uses plain
 * elements and inline styles on purpose, so it cannot fail for the same
 * reason (a broken stylesheet, theme or layout component).
 */
export function RootError() {
  return (
    <div
      role="alert"
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeContent: 'center',
        gap: '16px',
        padding: '24px',
        textAlign: 'center',
        fontFamily: 'system-ui, sans-serif',
        color: '#212226',
      }}
    >
      <h1 style={{ margin: 0, fontSize: '28px' }}>MultiGravity couldn’t start.</h1>
      <p style={{ margin: 0, color: '#45474d' }}>
        Something went wrong on our side. Reloading usually fixes it.
      </p>
      <p style={{ margin: 0 }}>
        <button
          type="button"
          onClick={() => window.location.reload()}
          style={{
            padding: '10px 20px',
            font: 'inherit',
            color: '#fff',
            background: '#1f5fd6',
            border: 0,
            borderRadius: '999px',
            cursor: 'pointer',
          }}
        >
          Reload the page
        </button>
      </p>
    </div>
  );
}

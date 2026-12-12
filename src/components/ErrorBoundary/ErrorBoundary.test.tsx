import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ErrorBoundary } from './ErrorBoundary';

let shouldThrow = true;
function Bomb() {
  if (shouldThrow) throw new Error('boom');
  return <p>fine</p>;
}

afterEach(() => {
  shouldThrow = true;
  vi.restoreAllMocks();
});

describe('ErrorBoundary', () => {
  it('shows the fallback with the error and reports it once', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const onError = vi.fn();
    render(
      <ErrorBoundary fallback={(error) => <p>Failed: {error.message}</p>} onError={onError}>
        <Bomb />
      </ErrorBoundary>,
    );
    expect(screen.getByText('Failed: boom')).toBeInTheDocument();
    expect(onError).toHaveBeenCalledOnce();
  });

  it('renders its children when nothing throws', () => {
    shouldThrow = false;
    render(
      <ErrorBoundary fallback={() => <p>nope</p>}>
        <Bomb />
      </ErrorBoundary>,
    );
    expect(screen.getByText('fine')).toBeInTheDocument();
  });

  it('retries when the fallback calls reset', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    render(
      <ErrorBoundary
        fallback={(_error, reset) => (
          <button
            type="button"
            onClick={() => {
              shouldThrow = false;
              reset();
            }}
          >
            Retry
          </button>
        )}
      >
        <Bomb />
      </ErrorBoundary>,
    );
    await userEvent.setup().click(screen.getByRole('button', { name: 'Retry' }));
    expect(screen.getByText('fine')).toBeInTheDocument();
  });

  it('wraps a non-Error throw', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    function Throws(): never {
      throw 'plain string';
    }
    render(
      <ErrorBoundary fallback={(error) => <p>{error.message}</p>}>
        <Throws />
      </ErrorBoundary>,
    );
    expect(screen.getByText('plain string')).toBeInTheDocument();
  });
});

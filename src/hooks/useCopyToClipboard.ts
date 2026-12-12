import { useCallback, useEffect, useRef, useState } from 'react';

/** Copy with the older execCommand API, for browsers or contexts without navigator.clipboard. */
function legacyCopy(text: string): boolean {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    textarea.remove();
  }
}

/**
 * Copies text to the clipboard and reports a short-lived "copied" state.
 *
 *   const { copied, copy } = useCopyToClipboard();
 *   <button onClick={() => copy(command)}>{copied ? 'Copied' : 'Copy'}</button>
 *
 * `copied` resets to false after `resetAfterMs` (default 2 s).
 */
export function useCopyToClipboard(resetAfterMs = 2000) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = useCallback(
    async (text: string): Promise<boolean> => {
      let ok = false;
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(text);
          ok = true;
        } else {
          ok = legacyCopy(text);
        }
      } catch {
        ok = legacyCopy(text);
      }

      setCopied(ok);
      clearTimeout(timer.current);
      if (ok) timer.current = setTimeout(() => setCopied(false), resetAfterMs);
      return ok;
    },
    [resetAfterMs],
  );

  return { copied, copy };
}

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CodeBlock } from './CodeBlock';

afterEach(() => {
  vi.unstubAllGlobals();
});

const command = 'sudo apt install ./multi-gravity_1.1.0_amd64.deb';

describe('CodeBlock', () => {
  it('shows the code, the title and a prompt that is not part of the code text', () => {
    render(<CodeBlock code={command} title="Debian / Ubuntu" prompt />);
    expect(screen.getByText('Debian / Ubuntu')).toBeInTheDocument();
    expect(screen.getByText('$', { exact: false }).closest('[aria-hidden]')).toBeTruthy();
    expect(document.querySelector('code')).toHaveTextContent(command);
  });

  it('copies the exact code (without the prompt) and announces it', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });

    render(<CodeBlock code={command} prompt copyLabel="install command" />);
    await user.click(screen.getByRole('button', { name: 'Copy install command' }));

    expect(writeText).toHaveBeenCalledWith(command);
    expect(screen.getByRole('button', { name: 'Copied' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Copied to clipboard');
  });

  it('keeps multi-line code intact', () => {
    const code = 'line one\nline two';
    render(<CodeBlock code={code} />);
    expect(document.querySelector('code')?.textContent).toBe(code);
  });
});

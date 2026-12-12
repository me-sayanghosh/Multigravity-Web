import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Checkbox } from './Checkbox';
import { TextField } from './TextField';

describe('TextField', () => {
  it('is labelled and described by its hint', () => {
    render(<TextField label="Email" type="email" hint="We never share it." />);
    const input = screen.getByRole('textbox', { name: 'Email' });
    expect(input).toHaveAccessibleDescription('We never share it.');
    expect(input).not.toHaveAttribute('aria-invalid');
  });

  it('shows an error instead of the hint and marks the field invalid', () => {
    render(<TextField label="Email" hint="Hint" error="Enter a valid email." />);
    const input = screen.getByRole('textbox', { name: 'Email' });
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Enter a valid email.');
    expect(screen.queryByText('Hint')).not.toBeInTheDocument();
  });
});

describe('Checkbox', () => {
  it('toggles when its label is clicked', async () => {
    const user = userEvent.setup();
    render(<Checkbox label="Product updates" />);
    const box = screen.getByRole('checkbox', { name: 'Product updates' });
    expect(box).not.toBeChecked();
    await user.click(screen.getByText('Product updates'));
    expect(box).toBeChecked();
  });
});

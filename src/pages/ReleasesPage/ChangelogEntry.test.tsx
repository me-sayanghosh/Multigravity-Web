import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ChangelogEntry } from './ChangelogEntry';

const entry = {
  version: '9.9.9',
  highlights: 'A big one.',
  added: ['New thing', 'Another thing'],
  changed: [],
  fixed: ['A bug'],
};

describe('ChangelogEntry', () => {
  it('renders the highlight and only the groups with items', () => {
    render(<ChangelogEntry entry={entry} />);
    expect(screen.getByText('A big one.')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Added' })).toHaveTextContent(
      'New thingAnother thing',
    );
    expect(screen.getByRole('region', { name: 'Fixed' })).toHaveTextContent('A bug');
    expect(screen.queryByRole('region', { name: 'Changed' })).toBeNull();
  });
});

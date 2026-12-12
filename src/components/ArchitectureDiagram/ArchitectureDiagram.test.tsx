import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ArchitectureDiagram } from './ArchitectureDiagram';
import { architectureSteps } from './architectureSteps';

describe('ArchitectureDiagram', () => {
  it('is an image named and described in words', () => {
    render(<ArchitectureDiagram />);
    const img = screen.getByRole('img', { name: /MultiGravity architecture/ });
    expect(img).toHaveAccessibleDescription(architectureSteps.join(' '));
  });

  it('repeats the data flow as a visible list', () => {
    render(<ArchitectureDiagram />);
    expect(screen.getAllByRole('listitem')).toHaveLength(architectureSteps.length);
  });
});

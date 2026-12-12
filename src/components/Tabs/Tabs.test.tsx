import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Tab, TabList, TabPanel, Tabs } from './Tabs';

function OsTabs(props: { onValueChange?: (v: string) => void; disableWindows?: boolean }) {
  return (
    <Tabs defaultValue="mac" onValueChange={props.onValueChange}>
      <TabList label="Operating system">
        <Tab value="mac">macOS</Tab>
        <Tab value="windows" disabled={props.disableWindows}>
          Windows
        </Tab>
        <Tab value="linux">Linux</Tab>
      </TabList>
      <TabPanel value="mac">Mac downloads</TabPanel>
      <TabPanel value="windows">Windows downloads</TabPanel>
      <TabPanel value="linux">Linux downloads</TabPanel>
    </Tabs>
  );
}

describe('Tabs', () => {
  it('wires tabs and panels together with ARIA', () => {
    render(<OsTabs />);
    expect(screen.getByRole('tablist', { name: 'Operating system' })).toBeInTheDocument();
    const mac = screen.getByRole('tab', { name: 'macOS' });
    expect(mac).toHaveAttribute('aria-selected', 'true');
    const panel = screen.getByRole('tabpanel', { name: 'macOS' });
    expect(panel).toHaveTextContent('Mac downloads');
    expect(mac).toHaveAttribute('aria-controls', panel.id);
  });

  it('shows only the selected panel', () => {
    render(<OsTabs />);
    expect(screen.getByText('Mac downloads')).toBeVisible();
    expect(screen.getByText('Linux downloads')).not.toBeVisible();
  });

  it('uses a roving tabindex', () => {
    render(<OsTabs />);
    expect(screen.getByRole('tab', { name: 'macOS' })).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('tab', { name: 'Linux' })).toHaveAttribute('tabindex', '-1');
  });

  it('selects a tab on click', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<OsTabs onValueChange={onValueChange} />);
    await user.click(screen.getByRole('tab', { name: 'Linux' }));
    expect(screen.getByRole('tab', { name: 'Linux' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Linux downloads')).toBeVisible();
    expect(onValueChange).toHaveBeenCalledWith('linux');
  });
});

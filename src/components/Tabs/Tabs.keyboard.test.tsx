import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Tab, TabList, TabPanel, Tabs } from './Tabs';

function OsTabs({ disableWindows = false }: { disableWindows?: boolean }) {
  return (
    <Tabs defaultValue="mac">
      <TabList label="Operating system">
        <Tab value="mac">macOS</Tab>
        <Tab value="windows" disabled={disableWindows}>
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

const tab = (name: string) => screen.getByRole('tab', { name });

describe('Tabs keyboard navigation', () => {
  it('Tab key moves focus to the selected tab, then into the panel', async () => {
    const user = userEvent.setup();
    render(<OsTabs />);
    await user.tab();
    expect(tab('macOS')).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('tabpanel')).toHaveFocus();
  });

  it('ArrowRight and ArrowLeft move focus and selection, wrapping at the ends', async () => {
    const user = userEvent.setup();
    render(<OsTabs />);
    await user.tab();

    await user.keyboard('{ArrowRight}');
    expect(tab('Windows')).toHaveFocus();
    expect(tab('Windows')).toHaveAttribute('aria-selected', 'true');

    await user.keyboard('{ArrowRight}{ArrowRight}');
    expect(tab('macOS')).toHaveFocus();

    await user.keyboard('{ArrowLeft}');
    expect(tab('Linux')).toHaveFocus();
    expect(screen.getByText('Linux downloads')).toBeVisible();
  });

  it('Home and End jump to the first and last tab', async () => {
    const user = userEvent.setup();
    render(<OsTabs />);
    await user.tab();
    await user.keyboard('{End}');
    expect(tab('Linux')).toHaveFocus();
    await user.keyboard('{Home}');
    expect(tab('macOS')).toHaveFocus();
  });

  it('skips disabled tabs', async () => {
    const user = userEvent.setup();
    render(<OsTabs disableWindows />);
    await user.tab();
    await user.keyboard('{ArrowRight}');
    expect(tab('Linux')).toHaveFocus();
  });
});

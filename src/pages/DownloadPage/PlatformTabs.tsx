import type { ReactNode } from 'react';
import { osIcons } from '@/components/DownloadCta';
import { Icon } from '@/components/Icon';
import { Tab, TabList, TabPanel, Tabs } from '@/components/Tabs';
import { osLabels, type OS } from '@/config/downloads';
import { isOS, platforms, useSelectedOS } from './useSelectedOS';
import styles from './PlatformTabs.module.css';

export type PlatformTabsProps = {
  /** Panel content for each OS. */
  renderPanel: (os: OS) => ReactNode;
};

/** macOS / Windows / Linux tabs, kept in sync with the URL hash. */
export function PlatformTabs({ renderPanel }: PlatformTabsProps) {
  const [selected, select] = useSelectedOS();

  return (
    <Tabs value={selected} onValueChange={(value) => isOS(value) && select(value)}>
      <TabList label="Operating system" className={`${styles.list} no-print`}>
        {platforms.map((os) => (
          <Tab key={os} value={os} icon={<Icon name={osIcons[os]} />}>
            {osLabels[os]}
          </Tab>
        ))}
      </TabList>
      {platforms.map((os) => (
        <TabPanel key={os} value={os} className={styles.panel}>
          {renderPanel(os)}
        </TabPanel>
      ))}
    </Tabs>
  );
}

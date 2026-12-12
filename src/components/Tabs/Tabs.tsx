import {
  createContext,
  useCallback,
  useContext,
  useId,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import styles from './Tabs.module.css';

type TabsContextValue = {
  baseId: string;
  value: string;
  select: (value: string) => void;
};

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabsContext(component: string): TabsContextValue {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error(`<${component}> must be used inside <Tabs>`);
  return ctx;
}

/** Turns a tab value into a string that is safe inside an id attribute. */
function idPart(value: string): string {
  return value.replace(/[^a-zA-Z0-9_-]/g, '_');
}

const tabId = (baseId: string, value: string) => `${baseId}-tab-${idPart(value)}`;
const panelId = (baseId: string, value: string) => `${baseId}-panel-${idPart(value)}`;

export type TabsProps = {
  /** Selected tab when uncontrolled. */
  defaultValue?: string;
  /** Selected tab when controlled. */
  value?: string;
  onValueChange?: (value: string) => void;
  className?: string;
  children: ReactNode;
};

/**
 * Accessible tabs (WAI-ARIA tabs pattern, automatic activation).
 *
 *   <Tabs defaultValue="mac">
 *     <TabList label="Operating system">
 *       <Tab value="mac">macOS</Tab> …
 *     </TabList>
 *     <TabPanel value="mac">…</TabPanel> …
 *   </Tabs>
 *
 * Keyboard: ←/→ move between tabs (and wrap), Home/End jump to the ends.
 */
export function Tabs({ defaultValue = '', value, onValueChange, className, children }: TabsProps) {
  const baseId = `tabs-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const [internal, setInternal] = useState(defaultValue);
  const selected = value ?? internal;

  const select = useCallback(
    (next: string) => {
      if (value === undefined) setInternal(next);
      onValueChange?.(next);
    },
    [value, onValueChange],
  );

  return (
    <TabsContext.Provider value={{ baseId, value: selected, select }}>
      <div className={className}>{children}</div>
    </TabsContext.Provider>
  );
}

export type TabListProps = {
  /** Accessible name for the group of tabs. */
  label: string;
  className?: string;
  children: ReactNode;
};

export function TabList({ label, className, children }: TabListProps) {
  const ctx = useTabsContext('TabList');
  const listRef = useRef<HTMLDivElement>(null);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const list = listRef.current;
    if (!list) return;
    const tabs = Array.from(
      list.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)'),
    );
    const current = tabs.findIndex((tab) => tab === document.activeElement);
    if (current === -1) return;

    let next: number;
    switch (event.key) {
      case 'ArrowRight':
        next = (current + 1) % tabs.length;
        break;
      case 'ArrowLeft':
        next = (current - 1 + tabs.length) % tabs.length;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = tabs.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    const target = tabs[next];
    if (!target) return;
    target.focus();
    const nextValue = target.dataset.value;
    if (nextValue !== undefined) ctx.select(nextValue);
  };

  return (
    // In the ARIA tabs pattern the tabs take focus, not the tablist, and the
    // list handles their arrow keys, so this rule does not apply here.
    // eslint-disable-next-line jsx-a11y/interactive-supports-focus
    <div
      ref={listRef}
      role="tablist"
      aria-label={label}
      aria-orientation="horizontal"
      className={[styles.list, className].filter(Boolean).join(' ')}
      onKeyDown={onKeyDown}
    >
      {children}
    </div>
  );
}

export type TabProps = {
  value: string;
  /** Optional icon before the label (decorative). */
  icon?: ReactNode;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
};

export function Tab({ value, icon, disabled, className, children }: TabProps) {
  const ctx = useTabsContext('Tab');
  const selected = ctx.value === value;

  return (
    <button
      type="button"
      role="tab"
      id={tabId(ctx.baseId, value)}
      aria-selected={selected}
      aria-controls={panelId(ctx.baseId, value)}
      tabIndex={selected ? 0 : -1}
      disabled={disabled}
      data-value={value}
      className={[styles.tab, className].filter(Boolean).join(' ')}
      onClick={() => ctx.select(value)}
    >
      {icon != null && (
        <span className={styles.icon} aria-hidden="true">
          {icon}
        </span>
      )}
      {children}
    </button>
  );
}

export type TabPanelProps = HTMLAttributes<HTMLDivElement> & {
  value: string;
  children: ReactNode;
};

/** Panels stay in the DOM (hidden when inactive) so their content is indexable. */
export function TabPanel({ value, className, children, ...rest }: TabPanelProps) {
  const ctx = useTabsContext('TabPanel');
  const selected = ctx.value === value;

  return (
    <div
      role="tabpanel"
      id={panelId(ctx.baseId, value)}
      aria-labelledby={tabId(ctx.baseId, value)}
      hidden={!selected}
      tabIndex={0}
      className={[styles.panel, className].filter(Boolean).join(' ')}
      {...rest}
    >
      {children}
    </div>
  );
}

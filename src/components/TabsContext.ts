import { createContext } from 'react';
import type { TabKey, TabsProps } from '../types.js';

export const TabsContext = createContext<{
  id: string;
  orientation: NonNullable<TabsProps['orientation']>;
  selectedKey: TabKey | undefined;
  fallbackKey: TabKey | undefined;
  disabledTabClassName?: string;
  selectedTabClassName?: string;
  selectedTabPanelClassName?: string;
  forceRenderTabPanel?: boolean;
} | null>(null);

export function isTabKey(key: unknown): key is TabKey {
  return (
    (typeof key === 'string' && key.length > 0) ||
    (typeof key === 'number' && Number.isFinite(key))
  );
}

export function getItemIdentity(groupId: string | undefined, itemKey: TabKey) {
  if (!isTabKey(itemKey)) {
    throw new Error(
      'Tab and TabPanel require a nonempty string or finite numeric itemKey.',
    );
  }

  const token = JSON.stringify(itemKey);
  if (groupId === undefined) {
    return { token, tabId: undefined, panelId: undefined };
  }

  const suffix = `${groupId}-${encodeURIComponent(token)}`;
  return {
    token,
    tabId: `tab${suffix}`,
    panelId: `panel${suffix}`,
  };
}

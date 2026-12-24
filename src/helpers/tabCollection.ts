import { isTabKey } from '../components/TabsContext.js';
import type { TabEvent, TabKey } from '../types.js';

export interface TabEntry {
  key: TabKey;
  node: HTMLLIElement;
  disabled: boolean;
}

function readKey(token: string) {
  try {
    const key: unknown = JSON.parse(token);
    return isTabKey(key) ? key : undefined;
  } catch {
    return undefined;
  }
}

function groupByToken<T extends Element>(nodes: T[], attribute: string) {
  const groups = new Map<string, T[]>();
  for (const node of nodes) {
    const token = node.getAttribute(attribute);
    if (token === null) continue;
    const group = groups.get(token);
    if (group) group.push(node);
    else groups.set(token, [node]);
  }
  return groups;
}

export function getTabCollection(root: HTMLDivElement) {
  const owns = (node: Element) => node.closest('[data-rttabs]') === root;
  const lists = Array.from(root.querySelectorAll('[data-rttablist]')).filter(
    owns,
  );
  const tabs = Array.from(
    root.querySelectorAll<HTMLLIElement>('li[data-rttab]'),
  ).filter(owns);
  const panels = Array.from(root.querySelectorAll('[data-rttabpanel]')).filter(
    owns,
  );
  return {
    lists,
    tabs,
    tabsByToken: groupByToken(tabs, 'data-rttab'),
    panelsByToken: groupByToken(panels, 'data-rttabpanel'),
  };
}

type TabCollection = ReturnType<typeof getTabCollection>;

export function getTabEntries({
  lists,
  tabsByToken,
  panelsByToken,
}: TabCollection) {
  if (lists.length !== 1) return [];
  const [list] = lists;
  const entries: TabEntry[] = [];

  for (const [token, nodes] of tabsByToken) {
    if (nodes.length !== 1 || panelsByToken.get(token)?.length !== 1) continue;

    const node = nodes[0];
    const key = readKey(token);
    if (key === undefined || node.closest('[data-rttablist]') !== list)
      continue;

    entries.push({
      key,
      node,
      disabled: node.getAttribute('aria-disabled') === 'true',
    });
  }

  return entries;
}

export function getTabProblems({
  lists,
  tabs,
  tabsByToken,
  panelsByToken,
}: TabCollection) {
  const problems = new Set<string>();
  if (lists.length > 1) {
    problems.add('Only one TabList is allowed in a Tabs group.');
  }
  if (
    tabs.some((tab) => {
      const list = tab.closest('[data-rttablist]');
      return !list || !lists.includes(list);
    })
  ) {
    problems.add('Every Tab must be inside its group’s TabList.');
  }

  for (const [token, nodes] of tabsByToken) {
    if (nodes.length > 1) problems.add(`Duplicate Tab key ${token}.`);
    if (!panelsByToken.has(token))
      problems.add(`Tab key ${token} has no matching TabPanel.`);
  }
  for (const [token, nodes] of panelsByToken) {
    if (nodes.length > 1) problems.add(`Duplicate TabPanel key ${token}.`);
    if (!tabsByToken.has(token))
      problems.add(`TabPanel key ${token} has no matching Tab.`);
  }
  return problems;
}

export function getTabEventTarget(event: TabEvent) {
  const root = event.currentTarget;
  const node = event.target as Node;
  const element = node.nodeType === 1 ? (node as Element) : node.parentElement;
  const tab = element?.closest('[data-rttab]');
  if (event.type === 'keydown' && node !== tab) return;
  if (tab?.closest('[data-rttabs]') !== root) return;

  const entries = getTabEntries(getTabCollection(root));
  const entry = entries.find(({ node }) => node === tab);
  if (entry) return { entry, entries };
}

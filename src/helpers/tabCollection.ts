import { isTabKey } from '../components/TabsContext.js';
import type { TabEvent, TabKey } from '../types.js';

export interface TabEntry {
  key: TabKey;
  node: HTMLElement;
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

const tabSelector = 'button[data-rttab]';
const collectionSelector = `[data-rttablist], ${tabSelector}, [data-rttabpanel]`;

function containsTabElement(node: Node) {
  if (node.nodeType !== 1) return false;
  const element = node as Element;
  return (
    element.matches(collectionSelector) ||
    !!element.querySelector(collectionSelector)
  );
}

export function affectsTabCollection(record: MutationRecord) {
  if (record.type === 'attributes') {
    return (
      record.attributeName !== 'aria-disabled' ||
      (record.target as Element).matches(tabSelector)
    );
  }
  return (
    Array.from(record.addedNodes).some(containsTabElement) ||
    Array.from(record.removedNodes).some(containsTabElement)
  );
}

export function getTabCollection(root: HTMLDivElement) {
  const lists: Element[] = [];
  const tabs: HTMLElement[] = [];
  const panels: Element[] = [];
  root.querySelectorAll<HTMLElement>(collectionSelector).forEach((node) => {
    if (node.closest('[data-rttabs]') !== root) return;
    if (node.hasAttribute('data-rttablist')) lists.push(node);
    if (node.matches(tabSelector)) tabs.push(node);
    if (node.hasAttribute('data-rttabpanel')) panels.push(node);
  });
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

export function getOwnedTab(root: HTMLDivElement, target: EventTarget | null) {
  const element = target as Element | null;
  return element?.nodeType === 1 &&
    element.matches(tabSelector) &&
    element.closest('[data-rttabs]') === root
    ? element
    : null;
}

export function getTabEventTarget(event: TabEvent) {
  const root = event.currentTarget;
  const node = event.target as Node;
  const element = node.nodeType === 1 ? (node as Element) : node.parentElement;
  const tab = element?.closest(tabSelector);
  if (event.type === 'keydown' && node !== tab) return;
  if (tab?.closest('[data-rttabs]') !== root) return;

  const entries = getTabEntries(getTabCollection(root));
  const entry = entries.find(({ node }) => node === tab);
  if (entry) return { entry, entries };
}

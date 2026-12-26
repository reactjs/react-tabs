import cx from 'clsx';
import {
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from 'react';
import {
  affectsTabCollection,
  getTabCollection,
  getTabEntries,
  getTabEventTarget,
  getTabProblems,
  type TabEntry,
} from '../helpers/tabCollection.js';
import type { TabEvent, TabKey, TabsProps } from '../types.js';
import { isTabKey, TabsContext } from './TabsContext.js';

interface MissingSelection {
  key: TabKey;
  firstEnabled: TabKey | undefined;
}

interface Recovery {
  key: TabKey;
  previousKey: TabKey;
}

interface PendingFocus {
  key: TabKey;
  options: FocusOptions | undefined;
}

function canKeepFocus(root: HTMLDivElement, tab: Element) {
  return root.contains(tab) && tab.hasAttribute('tabindex');
}

const Tabs = (props: TabsProps) => {
  const {
    children,
    className,
    defaultFocus = false,
    defaultKey,
    disabledTabClassName,
    focusTabOnClick = true,
    forceRenderTabPanel,
    onClick,
    onKeyDown,
    onSelect,
    orientation = 'horizontal',
    ref,
    selectedKey: controlledKey,
    selectedTabClassName,
    selectedTabPanelClassName,
    ...attributes
  } = props;

  const controlled = controlledKey !== undefined;
  const [isControlled] = useState(controlled);
  const initialKey = controlledKey ?? defaultKey;
  if (!isTabKey(initialKey) || (controlled && defaultKey !== undefined)) {
    throw new Error(
      'Tabs requires either selectedKey or defaultKey with a nonempty string or finite numeric key.',
    );
  }
  if (orientation !== 'horizontal' && orientation !== 'vertical') {
    throw new Error('Tabs orientation must be horizontal or vertical.');
  }
  if (onSelect !== undefined && typeof onSelect !== 'function') {
    throw new Error('Tabs onSelect must be a function.');
  }
  if (controlled && typeof onSelect !== 'function') {
    throw new Error('Tabs requires onSelect when selectedKey is provided.');
  }
  if (isControlled !== controlled) {
    throw new Error(
      'Tabs cannot switch between controlled and uncontrolled mode.',
    );
  }

  const [localKey, setLocalKey] = useState(initialKey);
  const [focusedDisabledKey, setFocusedDisabledKey] = useState<TabKey>();
  const [missing, setMissing] = useState<MissingSelection>();
  // Recovery and focus reuse the entries collected by the refresh effect below.
  const entriesRef = useRef<TabEntry[]>([]);
  const pendingFocusRef = useRef<PendingFocus | undefined>(undefined);
  const previousSelectionRef = useRef<TabKey | undefined>(undefined);
  const initialFocusPendingRef = useRef(defaultFocus);
  const lastFocusedTabRef = useRef<Element | null>(null);
  const pendingRecoveryRef = useRef<Recovery | undefined>(undefined);
  const reportedProblemsRef = useRef<Set<string> | undefined>(undefined);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const id = useId();
  useImperativeHandle(ref, () => rootRef.current!, []);

  const requestedKey = controlledKey ?? localKey;
  const unavailable = missing?.key === requestedKey;
  const selectedKey = unavailable ? undefined : requestedKey;
  const tabStopKey = focusedDisabledKey ?? selectedKey ?? missing?.firstEnabled;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const document = root.ownerDocument;
    const view = document.defaultView;

    function trackFocus(event: FocusEvent) {
      const target = event.target as Element | null;
      const previous = lastFocusedTabRef.current;
      lastFocusedTabRef.current =
        target?.nodeType === 1 &&
        target.matches('li[data-rttab]') &&
        target.closest('[data-rttabs]') === root
          ? target
          : null;
      // Move the single Tab stop with focus, then restore it on exit.
      if (lastFocusedTabRef.current?.getAttribute('aria-disabled') === 'true') {
        setFocusedDisabledKey(
          entriesRef.current.find(({ node }) => node === target)?.key,
        );
      } else if (previous) {
        setFocusedDisabledKey(undefined);
      }
      initialFocusPendingRef.current = false;
      pendingFocusRef.current = undefined;
    }

    const trackBlur = (event: FocusEvent) => {
      const tab = lastFocusedTabRef.current;
      if (!tab || event.target !== tab) return;
      // Some browsers blur before detaching a focused node.
      // Losing tabIndex can also blur the tab before the selection effect runs.
      queueMicrotask(() => {
        if (
          lastFocusedTabRef.current === tab &&
          canKeepFocus(root, tab) &&
          document.activeElement !== tab
        ) {
          lastFocusedTabRef.current = null;
          setFocusedDisabledKey(undefined);
        }
      });
    };

    // Moving to the parent page doesn't fire focusin inside the frame.
    view?.addEventListener('blur', trackFocus);
    document.addEventListener('focusin', trackFocus, true);
    document.addEventListener('focusout', trackBlur, true);
    return () => {
      view?.removeEventListener('blur', trackFocus);
      document.removeEventListener('focusin', trackFocus, true);
      document.removeEventListener('focusout', trackBlur, true);
    };
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const refresh = () => {
      const collection = getTabCollection(root);
      const entries = getTabEntries(collection);
      entriesRef.current = entries;
      const focused = lastFocusedTabRef.current;
      // A focused disabled tab can disappear without changing selection.
      if (focused && !root.contains(focused)) {
        setFocusedDisabledKey(undefined);
        entries.find(({ key }) => key === requestedKey)?.node.focus();
      }
      if (process.env.NODE_ENV !== 'production') {
        const problems = getTabProblems(collection);
        for (const problem of problems) {
          if (reportedProblemsRef.current?.has(problem)) continue;
          // eslint-disable-next-line no-console
          console.error(problem);
        }
        reportedProblemsRef.current = problems;
      }
      if (entries.some(({ key }) => key === requestedKey)) {
        if (missing) setMissing(undefined);
        return;
      }
      const firstEnabled = entries.find(({ disabled }) => !disabled)?.key;
      if (!isControlled && firstEnabled !== undefined) {
        pendingRecoveryRef.current = {
          key: firstEnabled,
          previousKey: pendingRecoveryRef.current?.previousKey ?? requestedKey,
        };
        setLocalKey(firstEnabled);
        return;
      }
      if (
        missing?.key !== requestedKey ||
        missing.firstEnabled !== firstEnabled
      ) {
        setMissing({ key: requestedKey, firstEnabled });
      }
    };

    const Observer = root.ownerDocument.defaultView?.MutationObserver;
    const observer =
      Observer &&
      new Observer((records) => {
        if (records.some(affectsTabCollection)) refresh();
      });
    observer?.observe(root, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: [
        'aria-disabled',
        'data-rttab',
        'data-rttabpanel',
        'data-rttablist',
      ],
    });
    refresh();
    return () => observer?.disconnect();
  }, [children, isControlled, missing, requestedKey]);

  useEffect(() => {
    const recovery = pendingRecoveryRef.current;
    if (
      recovery &&
      recovery.key === selectedKey &&
      entriesRef.current.some(({ key }) => key === selectedKey)
    ) {
      pendingRecoveryRef.current = undefined;
      onSelect?.(recovery.key, recovery.previousKey, undefined);
    }
  }, [onSelect, selectedKey]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const initialFocus = initialFocusPendingRef.current;
    const selectionChanged = previousSelectionRef.current !== selectedKey;
    previousSelectionRef.current = selectedKey;
    if (!initialFocus && !selectionChanged) return;

    // Controlled selection can commit several renders after the click.
    const pending = pendingFocusRef.current;
    pendingFocusRef.current = undefined;
    if (selectedKey === undefined) return;

    const entries = entriesRef.current;
    const selected = entries.find(({ key }) => key === selectedKey);
    if (!selected) return;
    if (initialFocus || pending?.key === selectedKey) {
      initialFocusPendingRef.current = false;
      selected.node.focus(initialFocus ? undefined : pending?.options);
    } else {
      // Reading activeElement may fail in a detached or cross-origin frame.
      let hadTabFocus: boolean;
      try {
        const document = root.ownerDocument;
        const active = document.activeElement;
        const lastFocusedTab = lastFocusedTabRef.current;
        hadTabFocus =
          entries.some(({ node }) => node === active) ||
          (lastFocusedTab !== null &&
            !canKeepFocus(root, lastFocusedTab) &&
            (active === document.body || active === null));
      } catch {
        return;
      }
      if (hadTabFocus) selected.node.focus();
    }
  }, [selectedKey]);

  function select({ key, node }: TabEntry, event: TabEvent) {
    // Clicks from keyboards and assistive technology can have a zero click count.
    const options =
      event.type === 'click' && event.detail > 0
        ? { focusVisible: false }
        : undefined;
    pendingFocusRef.current =
      event.type === 'keydown' || focusTabOnClick
        ? { key, options }
        : undefined;
    if (onSelect?.(key, requestedKey, event) === false) {
      pendingFocusRef.current = undefined;
      return;
    }
    // Reactivating the selected tab won't trigger the selection effect.
    if (key === selectedKey && pendingFocusRef.current?.key === key) {
      pendingFocusRef.current = undefined;
      node.focus(options);
    }
    if (!isControlled) {
      pendingRecoveryRef.current = undefined;
      setLocalKey(key);
    }
  }

  function handleClick(event: MouseEvent<HTMLDivElement>) {
    onClick?.(event);
    if (event.defaultPrevented) return;

    const target = getTabEventTarget(event);
    if (target && !target.entry.disabled) select(target.entry, event);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;

    const { key } = event;
    const activate = key === 'Enter' || key === ' ';
    const jump = key === 'Home' || key === 'End';
    const horizontal = orientation === 'horizontal';
    const arrow = horizontal
      ? key === 'ArrowLeft' || key === 'ArrowRight'
      : key === 'ArrowUp' || key === 'ArrowDown';
    if (!activate && !jump && !arrow) return;

    const target = getTabEventTarget(event);
    if (!target) return;
    const { entry, entries } = target;

    event.preventDefault();
    if (activate) {
      if (!entry.disabled) select(entry, event);
      return;
    }

    let next: TabEntry;
    if (jump) {
      next = entries[key === 'Home' ? 0 : entries.length - 1];
    } else {
      const movesForward = key === 'ArrowRight' || key === 'ArrowDown';
      const root = event.currentTarget;
      const rtl =
        horizontal &&
        (root.ownerDocument.defaultView?.getComputedStyle(root).direction ??
          root.dir) === 'rtl';
      const step = movesForward !== rtl ? 1 : -1;
      const index = entries.indexOf(entry);
      next = entries[(index + step + entries.length) % entries.length];
    }
    if (next.disabled) next.node.focus();
    else select(next, event);
  }

  return (
    <div
      {...attributes}
      className={cx(className ?? 'react-tabs')}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      ref={rootRef}
      data-rttabs
    >
      <TabsContext
        value={{
          id,
          orientation,
          selectedKey,
          tabStopKey,
          disabledTabClassName,
          selectedTabClassName,
          selectedTabPanelClassName,
          forceRenderTabPanel,
        }}
      >
        {children}
      </TabsContext>
    </div>
  );
};

export default Tabs;

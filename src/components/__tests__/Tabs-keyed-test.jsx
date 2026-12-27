import { Window } from 'happy-dom';
import { Profiler, startTransition, StrictMode, useState } from 'react';
import { afterEach, expect, test, vi } from 'vitest';
import {
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';
import { Tab, TabList, TabPanel, Tabs } from '../../index';

afterEach(cleanup);

function group(keys, props = { defaultKey: 'active' }) {
  return (
    <Tabs {...props}>
      <TabList>
        {keys.map((key) => (
          <Tab itemKey={key} key={key}>
            {key}
          </Tab>
        ))}
      </TabList>
      {keys.map((key) => (
        <TabPanel itemKey={key} key={key}>
          {key} content
        </TabPanel>
      ))}
    </Tabs>
  );
}

test('distinguishes numeric and string keys during selection and ARIA linking', async () => {
  const onSelect = vi.fn();
  render(
    <Tabs defaultKey={1} onSelect={onSelect}>
      <TabList>
        <Tab itemKey={1}>Numeric</Tab>
        <Tab itemKey="1">String</Tab>
      </TabList>
      <TabPanel itemKey="1">String panel</TabPanel>
      <TabPanel itemKey={1}>Numeric panel</TabPanel>
    </Tabs>,
  );

  const numeric = screen.getByRole('tab', { name: 'Numeric' });
  const string = screen.getByRole('tab', { name: 'String' });
  expect(numeric.id).not.toBe(string.id);
  expect(numeric).toHaveAttribute('aria-selected', 'true');

  await userEvent.click(string);

  expect(onSelect).toHaveBeenCalledWith(
    '1',
    1,
    expect.objectContaining({ type: 'click' }),
  );
  expect(string).toHaveAttribute(
    'aria-controls',
    screen.getByRole('tabpanel', { name: 'String' }).id,
  );
  expect(screen.getByText('String panel')).toBeVisible();
  expect(screen.queryByText('Numeric panel')).not.toBeInTheDocument();
});

test('preserves the selected item when another tab is inserted or removed before it', () => {
  const onSelect = vi.fn();
  const props = { defaultKey: 'active', onSelect };
  const { rerender } = render(group(['before', 'active', 'after'], props));
  const active = screen.getByRole('tab', { name: 'active', selected: true });
  const panel = screen.getByRole('tabpanel', { name: 'active' });

  rerender(group(['active', 'after'], props));
  rerender(group(['inserted', 'active', 'after'], props));

  expect(screen.getByRole('tab', { name: 'active', selected: true })).toBe(
    active,
  );
  expect(screen.getByRole('tabpanel', { name: 'active' })).toBe(panel);
  expect(onSelect).not.toHaveBeenCalled();
});

test('does not commit again when an earlier unselected tab becomes disabled', () => {
  const onRender = vi.fn();
  const renderTabs = (disabled) => (
    <Profiler id="tabs" onRender={onRender}>
      <Tabs defaultKey="active">
        <TabList>
          <Tab itemKey="before" disabled={disabled}>
            Before
          </Tab>
          <Tab itemKey="active">Active</Tab>
        </TabList>
        <TabPanel itemKey="before" />
        <TabPanel itemKey="active" />
      </Tabs>
    </Profiler>
  );

  const { rerender } = render(renderTabs(false));
  onRender.mockClear();
  rerender(renderTabs(true));

  expect(onRender).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('tab', { selected: true })).toHaveTextContent(
    'Active',
  );
});

test('mounts and selects a paired tab in one commit each', async () => {
  const onRender = vi.fn();
  render(
    <Profiler id="tabs" onRender={onRender}>
      {group(['active', 'next'])}
    </Profiler>,
  );
  expect(onRender).toHaveBeenCalledOnce();
  onRender.mockClear();

  await userEvent.click(screen.getByRole('tab', { name: 'next' }));

  expect(screen.getByRole('tab', { selected: true })).toHaveFocus();
  expect(onRender).toHaveBeenCalledOnce();
});

test('does not rescan the group when panel content changes', async () => {
  function Content() {
    const [expanded, setExpanded] = useState(false);
    return (
      <>
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          Toggle
        </button>
        <input aria-disabled={!expanded} />
        {expanded && <p>Details</p>}
      </>
    );
  }
  const { container } = render(
    <Tabs defaultKey="active">
      <TabList>
        <Tab itemKey="active">Active</Tab>
      </TabList>
      <TabPanel itemKey="active">
        <Content />
      </TabPanel>
    </Tabs>,
  );
  const query = vi.spyOn(container.firstElementChild, 'querySelectorAll');
  const toggle = screen.getByRole('button');

  await userEvent.click(toggle);
  expect(screen.getByText('Details')).toBeVisible();
  await userEvent.click(toggle);

  expect(query).not.toHaveBeenCalled();
});

test('recovers when a child inserts a wrapper containing a tab and panel', async () => {
  function Items() {
    const [loaded, setLoaded] = useState(false);
    if (!loaded) {
      return (
        <button type="button" onClick={() => setLoaded(true)}>
          Load tabs
        </button>
      );
    }
    return (
      <section>
        <TabList>
          <Tab itemKey="first">First</Tab>
        </TabList>
        <TabPanel itemKey="first">First content</TabPanel>
      </section>
    );
  }
  const onSelect = vi.fn();
  render(
    <Tabs defaultKey="missing" onSelect={onSelect}>
      <Items />
    </Tabs>,
  );

  await userEvent.click(screen.getByRole('button'));

  expect(await screen.findByRole('tab', { selected: true })).toHaveTextContent(
    'First',
  );
  expect(onSelect).toHaveBeenCalledExactlyOnceWith(
    'first',
    'missing',
    undefined,
  );
});

test('recovers from removal inside a wrapper and notifies once after the replacement is applied', async () => {
  function Items() {
    const [showActive, setShowActive] = useState(true);
    return (
      <>
        <button type="button" onClick={() => setShowActive(false)}>
          Remove active tab
        </button>
        <TabList>
          <Tab itemKey="disabled" disabled>
            Disabled
          </Tab>
          {showActive && <Tab itemKey="active">Active</Tab>}
          <Tab itemKey="replacement">Replacement</Tab>
        </TabList>
        <TabPanel itemKey="replacement">Replacement content</TabPanel>
        {showActive && <TabPanel itemKey="active">Active content</TabPanel>}
        <TabPanel itemKey="disabled" />
      </>
    );
  }
  const onSelect = vi.fn(() => {
    expect(screen.getByRole('tab', { selected: true })).toHaveTextContent(
      'Replacement',
    );
    return false;
  });
  render(
    <StrictMode>
      <Tabs defaultKey="active" onSelect={onSelect}>
        <Items />
      </Tabs>
    </StrictMode>,
  );

  await userEvent.click(
    screen.getByRole('button', { name: 'Remove active tab' }),
  );

  await waitFor(() =>
    expect(onSelect).toHaveBeenCalledWith('replacement', 'active', undefined),
  );
  expect(onSelect).toHaveBeenCalledTimes(1);
  expect(screen.getByText('Replacement content')).toBeVisible();
  expect(screen.getByRole('button')).toHaveFocus();
});

test('waits for an enabled replacement after removal leaves only disabled tabs', async () => {
  const onSelect = vi.fn();
  function renderTabs(active, disabled) {
    return (
      <Tabs defaultKey="active" onSelect={onSelect}>
        <TabList>
          {active && <Tab itemKey="active">Active</Tab>}
          <Tab itemKey={0} disabled={disabled}>
            Replacement
          </Tab>
        </TabList>
        {active && <TabPanel itemKey="active">Active content</TabPanel>}
        <TabPanel itemKey={0}>Replacement content</TabPanel>
      </Tabs>
    );
  }
  const { rerender } = render(renderTabs(true, true));
  screen.getByRole('tab', { name: 'Active' }).focus();

  rerender(renderTabs(false, true));
  expect(screen.queryByRole('tab', { selected: true })).not.toBeInTheDocument();
  expect(onSelect).not.toHaveBeenCalled();

  rerender(renderTabs(false, false));
  await waitFor(() =>
    expect(onSelect).toHaveBeenCalledWith(0, 'active', undefined),
  );
  expect(onSelect).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('tab', { name: 'Replacement' })).toHaveFocus();
});

test('restores keyboard focus to the selected replacement after removal', () => {
  const { rerender } = render(group(['active', 'first', 'second']));
  screen.getByRole('tab', { name: 'active' }).focus();

  rerender(group(['first', 'second']));

  expect(
    screen.getByRole('tab', { name: 'first', selected: true }),
  ).toHaveFocus();
});

test('does not move focus to a replacement if the tab lost focus before removal', async () => {
  const { rerender } = render(group(['active', 'first']));
  const active = screen.getByRole('tab', { selected: true });
  active.focus();
  active.blur();
  await Promise.resolve();

  rerender(group(['first']));

  expect(
    screen.getByRole('tab', { name: 'first', selected: true }),
  ).not.toHaveFocus();
});

test('applies defaultFocus to the replacement when the default key is missing', () => {
  render(
    group(['first', 'second'], { defaultKey: 'missing', defaultFocus: true }),
  );

  expect(
    screen.getByRole('tab', { name: 'first', selected: true }),
  ).toHaveFocus();
});

test('leaves focus outside when tabs appear after the user has moved on', () => {
  const props = { defaultKey: 'first', defaultFocus: true };
  const renderTabs = (keys) => (
    <>
      <input aria-label="Outside" />
      {group(keys, props)}
    </>
  );
  const { rerender } = render(renderTabs([]));
  const outside = screen.getByRole('textbox', { name: 'Outside' });
  outside.focus();

  rerender(renderTabs(['first']));

  expect(
    screen.getByRole('tab', { name: 'first', selected: true }),
  ).toBeVisible();
  expect(outside).toHaveFocus();
});

test('focuses the clicked tab when controlled selection commits in a transition', async () => {
  function ControlledTabs() {
    const [selectedKey, setSelectedKey] = useState('first');
    return group(['first', 'second'], {
      selectedKey,
      onSelect: (key) => startTransition(() => setSelectedKey(key)),
    });
  }
  render(<ControlledTabs />);

  const second = screen.getByRole('tab', { name: 'second' });
  await userEvent.click(second);

  expect(second).toHaveAttribute('aria-selected', 'true');
  expect(second).toHaveFocus();
});

test('leaves focus outside if the user moves on before controlled selection commits', async () => {
  const onSelect = vi.fn();
  const renderTabs = (selectedKey) => (
    <>
      <input aria-label="Outside" />
      {group(['first', 'second'], { selectedKey, onSelect })}
    </>
  );
  const { rerender } = render(renderTabs('first'));
  await userEvent.click(screen.getByRole('tab', { name: 'second' }));
  const outside = screen.getByRole('textbox');
  outside.focus();
  rerender(renderTabs('second'));

  expect(outside).toHaveFocus();
});

test('discards a pending focus request when a different controlled key is selected', async () => {
  const onSelect = vi.fn();
  const renderTabs = (selectedKey) =>
    group(['first', 'second', 'third'], { selectedKey, onSelect });
  const { rerender } = render(renderTabs('first'));
  const second = screen.getByRole('tab', { name: 'second' });
  await userEvent.click(second);
  rerender(renderTabs('third'));
  rerender(renderTabs('second'));

  expect(second).not.toHaveFocus();
});

test('a canceled click does not focus a later programmatic selection', async () => {
  const renderTabs = (selectedKey) =>
    group(['first', 'second'], { selectedKey, onSelect: () => false });
  const { rerender } = render(renderTabs('first'));
  const second = screen.getByRole('tab', { name: 'second' });
  await userEvent.click(second);
  rerender(renderTabs('second'));

  expect(second).not.toHaveFocus();
});

test('keeps a controlled group unselected when its key disappears but leaves a keyboard entry point', async () => {
  const onSelect = vi.fn();
  const props = { selectedKey: 'active', onSelect };
  const { rerender } = render(group(['active', 'first', 'second'], props));
  rerender(group(['first', 'second'], props));

  expect(screen.queryByRole('tab', { selected: true })).not.toBeInTheDocument();
  expect(screen.queryByText('first content')).not.toBeInTheDocument();
  expect(onSelect).not.toHaveBeenCalled();

  await userEvent.tab();
  expect(screen.getByRole('tab', { name: 'first' })).toHaveFocus();
  await userEvent.keyboard('[ArrowRight]');

  expect(onSelect).toHaveBeenCalledWith(
    'second',
    'active',
    expect.objectContaining({ type: 'keydown' }),
  );
  expect(screen.queryByRole('tab', { selected: true })).not.toBeInTheDocument();

  rerender(group(['first', 'second'], { ...props, selectedKey: 'second' }));
  expect(
    screen.getByRole('tab', { name: 'second', selected: true }),
  ).toHaveFocus();
});

test('restores focus to the enabled entry point when a focused disabled tab disappears while the controlled key is missing', async () => {
  const onSelect = vi.fn();
  const tabs = (showDisabled) => (
    <Tabs selectedKey="missing" onSelect={onSelect}>
      <TabList>
        <Tab itemKey="first">First</Tab>
        {showDisabled && (
          <Tab itemKey="disabled" disabled>
            Disabled
          </Tab>
        )}
        <Tab itemKey="last">Last</Tab>
      </TabList>
      <TabPanel itemKey="first" />
      {showDisabled && <TabPanel itemKey="disabled" />}
      <TabPanel itemKey="last" />
    </Tabs>
  );

  const { rerender } = render(tabs(true));
  await userEvent.tab();
  const first = screen.getByRole('tab', { name: 'First' });
  expect(first).toHaveFocus();
  await userEvent.keyboard('[ArrowRight]');
  expect(screen.getByRole('tab', { name: 'Disabled' })).toHaveFocus();

  rerender(tabs(false));

  expect(first).toHaveFocus();
  expect(first).toHaveAttribute('tabindex', '0');
  expect(screen.queryByRole('tab', { selected: true })).not.toBeInTheDocument();
  expect(onSelect).not.toHaveBeenCalled();
});

test('scopes identical keys and ARIA IDs to their nearest group', () => {
  render(
    <Tabs defaultKey="shared">
      <TabList>
        <Tab itemKey="shared">Outer</Tab>
      </TabList>
      <TabPanel itemKey="shared">
        <section aria-label="Inner group">
          <Tabs defaultKey="shared">
            <TabList>
              <Tab itemKey="shared">Inner</Tab>
            </TabList>
            <TabPanel itemKey="shared">Inner content</TabPanel>
          </Tabs>
        </section>
      </TabPanel>
    </Tabs>,
  );

  const inner = within(screen.getByRole('region', { name: 'Inner group' }));
  const outerTab = screen.getByRole('tab', { name: 'Outer' });
  const innerTab = inner.getByRole('tab', { name: 'Inner' });
  expect(outerTab.id).not.toBe(innerTab.id);
  expect(innerTab).toHaveAttribute(
    'aria-controls',
    inner.getByRole('tabpanel').id,
  );
});

test('moves focus and the single tab stop on controlled selection', () => {
  const props = { selectedKey: 'first', onSelect: vi.fn() };
  const { rerender } = render(group(['first', 'second'], props));
  const first = screen.getByRole('tab', { name: 'first' });
  first.focus();

  rerender(group(['first', 'second'], { ...props, selectedKey: 'second' }));

  expect(first).toHaveAttribute('tabindex', '-1');
  expect(screen.getByRole('tab', { name: 'second' })).toHaveAttribute(
    'tabindex',
    '0',
  );

  expect(
    screen.getByRole('tab', { name: 'second', selected: true }),
  ).toHaveFocus();
});

test('uses the root document and cancels pending focus when its window blurs', ({
  onTestFinished,
}) => {
  const frame = new Window();
  onTestFinished(() => frame.happyDOM.close());
  const doc = frame.document;
  const container = doc.body.appendChild(doc.createElement('div'));
  const onSelect = vi.fn();
  const renderTabs = (selectedKey) =>
    group(['first', 'second'], { selectedKey, onSelect });
  const { rerender } = render(renderTabs('first'), { container });
  const [first, second] = container.querySelectorAll('[role="tab"]');
  first.focus();
  rerender(renderTabs('second'));
  expect(doc.activeElement).toBe(second);

  first.click();
  expect(onSelect).toHaveBeenCalledOnce();
  second.blur();
  frame.dispatchEvent(new frame.FocusEvent('blur'));
  rerender(renderTabs('first'));
  expect(doc.activeElement).toBe(doc.body);
});

test('updates controlled selection when focus inspection fails', () => {
  const props = { selectedKey: 'first', onSelect: vi.fn() };
  const { rerender } = render(group(['first', 'second'], props));
  const first = screen.getByRole('tab', { name: 'first' });
  first.focus();
  const active = vi
    .spyOn(first.ownerDocument, 'activeElement', 'get')
    .mockImplementation(() => {
      throw new Error('Frame is no longer accessible');
    });
  try {
    rerender(group(['first', 'second'], { ...props, selectedKey: 'second' }));
    expect(active).toHaveBeenCalled();
  } finally {
    active.mockRestore();
  }
  expect(screen.getByRole('tab', { selected: true })).toHaveTextContent(
    'second',
  );
  expect(first).toHaveFocus();
});

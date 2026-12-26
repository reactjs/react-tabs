import { afterEach, describe, expect, test, vi } from 'vitest';
import React from 'react';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';
import Tab from '../Tab';
import TabList from '../TabList';
import TabPanel from '../TabPanel';
import Tabs from '../Tabs';
import {
  TabListWrapper,
  TabWrapper,
  TabPanelWrapper,
} from './helpers/higherOrder';

vi.mock('react', async (importOriginal) => {
  const originalModule = await importOriginal('react');

  return {
    ...originalModule,
    useId: () => ':r0:',
  };
});

function expectToMatchSnapshot(component) {
  expect(render(component).container.firstChild).toMatchSnapshot();
}

function createTabs(props = {}) {
  return (
    <Tabs
      {...(props.selectedKey === undefined ? { defaultKey: 0 } : {})}
      {...props}
    >
      <TabList>
        <Tab itemKey={0} data-testid="tab1">
          Tab1
        </Tab>
        <Tab itemKey={1} data-testid="tab2">
          Tab2
        </Tab>
        <Tab itemKey={2} data-testid="tab3">
          <span>Tab3</span>
        </Tab>
        <Tab itemKey={3} data-testid="tab4" disabled>
          Tab4
        </Tab>
      </TabList>
      <TabPanel itemKey={0} data-testid="panel1">
        Hello Tab1
      </TabPanel>
      <TabPanel itemKey={1} data-testid="panel2">
        Hello Tab2
      </TabPanel>
      <TabPanel itemKey={2} data-testid="panel3">
        Hello Tab3
      </TabPanel>
      <TabPanel itemKey={3} data-testid="panel4">
        Hello Tab4
      </TabPanel>
    </Tabs>
  );
}

function assertTabSelected(tabNo, node = screen) {
  const tab = node.getByTestId(`tab${tabNo}`);
  const panel = node.getByTestId(`panel${tabNo}`);

  expect(tab).toHaveAttribute('aria-selected', 'true');
  expect(panel).toHaveTextContent(`Hello Tab${tabNo}`);
}

afterEach(cleanup);

describe('<Tabs />', () => {
  describe('props', () => {
    test('should have sane defaults', () => {
      expectToMatchSnapshot(createTabs());
    });

    test('should honor positive defaultKey prop', () => {
      expectToMatchSnapshot(createTabs({ defaultKey: 1 }));
    });

    test('should select the first enabled tab when the default key is missing', () => {
      render(createTabs({ defaultKey: -1 }));
      assertTabSelected(1);
    });

    test('should call onSelect with the React event when selection changes', async () => {
      const onSelect = vi.fn();
      render(createTabs({ onSelect }));

      await userEvent.click(screen.getByTestId('tab2'));

      expect(onSelect).toHaveBeenLastCalledWith(
        1,
        0,
        expect.objectContaining({
          type: 'click',
          nativeEvent: expect.objectContaining({ type: 'click' }),
        }),
      );

      await userEvent.keyboard('[ArrowRight]');

      expect(onSelect).toHaveBeenLastCalledWith(
        2,
        1,
        expect.objectContaining({
          key: 'ArrowRight',
          nativeEvent: expect.objectContaining({ type: 'keydown' }),
        }),
      );
    });

    test('should accept className', () => {
      expectToMatchSnapshot(createTabs({ className: 'foobar' }));
    });

    test.each([undefined, null])(
      'keeps the default classes when className is %s',
      (className) => {
        const { container } = render(
          <Tabs defaultKey="profile" className={className}>
            <TabList className={className}>
              <Tab itemKey="profile" className={className}>
                Profile
              </Tab>
            </TabList>
            <TabPanel itemKey="profile" className={className} />
          </Tabs>,
        );

        expect(container.firstChild).toHaveClass('react-tabs');
        expect(screen.getByRole('tablist')).toHaveClass('react-tabs__tab-list');
        expect(screen.getByRole('tab')).toHaveClass(
          'react-tabs__tab react-tabs__tab--selected',
        );
        expect(screen.getByRole('tabpanel')).toHaveClass(
          'react-tabs__tab-panel react-tabs__tab-panel--selected',
        );
      },
    );

    test.each([
      ['', ''],
      [['react-tabs', 'account'], 'react-tabs account'],
      [
        { 'react-tabs': true, account: true, compact: false },
        'react-tabs account',
      ],
    ])('respects an explicit className of %j', (className, expected) => {
      const { container } = render(createTabs({ className }));
      expect(container.firstChild.className).toBe(expected);
    });

    test.each([
      ['onClick', () => fireEvent.click(screen.getByTestId('tab2'))],
      [
        'onKeyDown',
        () =>
          fireEvent.keyDown(screen.getByTestId('tab1'), { key: 'ArrowRight' }),
      ],
    ])(
      'calls %s before selecting and respects preventDefault',
      (prop, dispatch) => {
        const handler = vi.fn().mockImplementationOnce((event) => {
          event.preventDefault();
        });
        const onSelect = vi.fn();
        render(createTabs({ [prop]: handler, onSelect }));

        dispatch();

        expect(handler).toHaveBeenCalledOnce();
        expect(onSelect).not.toHaveBeenCalled();
        assertTabSelected(1);

        handler.mockClear();
        dispatch();

        expect(handler).toHaveBeenCalledOnce();
        expect(handler).toHaveBeenCalledBefore(onSelect);
        expect(onSelect).toHaveBeenCalledWith(1, 0, handler.mock.calls[0][0]);
        assertTabSelected(2);
      },
    );

    test('exposes each DOM element through its ref and clears it on unmount', () => {
      const root = React.createRef();
      const list = React.createRef();
      const tab = React.createRef();
      const panel = React.createRef();
      const { container, unmount } = render(
        <Tabs defaultKey={0} ref={root}>
          <TabList ref={list}>
            <Tab itemKey={0} ref={tab}>
              Overview
            </Tab>
          </TabList>
          <TabPanel itemKey={0} ref={panel}>
            Content
          </TabPanel>
        </Tabs>,
      );

      expect(root.current).toBe(container.firstElementChild);
      expect(list.current).toBe(screen.getByRole('tablist'));
      expect(list.current.tagName).toBe('DIV');
      expect(tab.current.tagName).toBe('BUTTON');
      expect(tab.current).toBe(screen.getByRole('tab'));
      expect(panel.current).toBe(screen.getByRole('tabpanel'));

      unmount();

      for (const ref of [root, list, tab, panel]) {
        expect(ref.current).toBeNull();
      }
    });

    test('keeps the root ref stable across selections and cleans up replaced callbacks', () => {
      const release = vi.fn();
      const ref = vi.fn(() => release);
      const nextRef = vi.fn();
      const { container, rerender, unmount } = render(createTabs({ ref }));
      const root = container.firstElementChild;

      fireEvent.click(screen.getByTestId('tab2'));
      assertTabSelected(2);
      expect(ref).toHaveBeenCalledExactlyOnceWith(root);
      expect(release).not.toHaveBeenCalled();

      rerender(createTabs({ ref: nextRef }));
      expect(release).toHaveBeenCalledOnce();
      expect(ref).toHaveBeenCalledOnce();
      expect(nextRef).toHaveBeenCalledExactlyOnceWith(root);

      unmount();
      expect(nextRef).toHaveBeenLastCalledWith(null);
    });
  });

  describe('interaction', () => {
    test('skips collection queries for panel events and unused tab keys', () => {
      const onClick = vi.fn();
      const onKeyDown = vi.fn();
      const { container } = render(createTabs({ onClick, onKeyDown }));
      const query = vi.spyOn(container.firstElementChild, 'querySelectorAll');
      const panel = screen.getByTestId('panel1');
      const tab = screen.getByTestId('tab1');
      const label = screen.getByText('Tab3');

      fireEvent.click(panel);
      fireEvent.keyDown(panel, { key: 'ArrowRight' });
      fireEvent.keyDown(tab, { key: 'a' });
      fireEvent.keyDown(tab, { key: 'ArrowDown' });
      expect(fireEvent.keyDown(label, { key: 'ArrowRight' })).toBe(true);

      expect(query).not.toHaveBeenCalled();
      expect(onClick).toHaveBeenCalledOnce();
      expect(onKeyDown).toHaveBeenCalledTimes(4);
      assertTabSelected(1);
    });

    describe('mouse', () => {
      test('should update selectedKey when clicked', async () => {
        render(createTabs());
        await userEvent.click(screen.getByTestId('tab2'));

        assertTabSelected(2);
      });

      test('should update selectedKey when tab child is clicked', async () => {
        render(createTabs());
        await userEvent.click(screen.getByText('Tab3'));

        assertTabSelected(3);
      });

      test('should not change selectedKey when clicking a disabled tab', async () => {
        render(createTabs({ defaultKey: 0 }));
        await userEvent.click(screen.getByTestId('tab4'));

        assertTabSelected(1);
      });
    });

    describe('keyboard', () => {
      test('only collects tabs for the native clicks from Enter and Space', async () => {
        const onClick = vi.fn();
        const { container } = render(
          createTabs({ defaultFocus: true, onClick }),
        );
        const query = vi.spyOn(container.firstElementChild, 'querySelectorAll');

        await userEvent.keyboard('[Enter][Space]');
        expect(onClick).toHaveBeenCalledTimes(2);
        expect(query).toHaveBeenCalledTimes(2);

        await userEvent.keyboard('[ArrowLeft]');
        expect(screen.getByTestId('tab4')).toHaveFocus();
        query.mockClear();
        onClick.mockClear();

        await userEvent.keyboard('[Enter][Space]');
        expect(onClick).not.toHaveBeenCalled();
        expect(query).not.toHaveBeenCalled();
      });

      test.each(['Enter', 'Space'])(
        'activates once through a native click on %s without submitting a form',
        async (key) => {
          const onSelect = vi.fn();
          const onClick = vi.fn();
          const onSubmit = vi.fn((event) => event.preventDefault());
          render(
            <form onSubmit={onSubmit}>
              <Tabs defaultKey="first" onSelect={onSelect}>
                <TabList>
                  <Tab itemKey="first">First</Tab>
                  <Tab itemKey="second" onClick={onClick}>
                    Second
                  </Tab>
                </TabList>
                <TabPanel itemKey="first" />
                <TabPanel itemKey="second" />
              </Tabs>
            </form>,
          );
          const second = screen.getByRole('tab', { name: 'Second' });
          expect(second).toHaveAttribute('type', 'button');
          expect(second).toHaveAttribute('tabindex', '-1');
          second.focus();
          await userEvent.keyboard(`[${key}]`);

          expect(onClick).toHaveBeenCalledOnce();
          expect(onSelect).toHaveBeenCalledExactlyOnceWith(
            'second',
            'first',
            expect.objectContaining({ type: 'click' }),
          );
          expect(second).toHaveFocus();
          expect(onSubmit).not.toHaveBeenCalled();
        },
      );

      test('can cancel native activation before selection', async () => {
        const onSelect = vi.fn();
        const onClick = vi.fn((event) => event.preventDefault());
        render(createTabs({ onSelect, onClick }));
        screen.getByTestId('tab2').focus();
        await userEvent.keyboard('[Enter][Space]');

        expect(onClick).toHaveBeenCalledTimes(2);
        expect(onSelect).not.toHaveBeenCalled();
        assertTabSelected(1);
      });

      test('should change focus on tab and tabindex set', async () => {
        render(
          <Tabs defaultKey={0}>
            <TabList>
              <Tab itemKey={0} data-testid="tab1" tabIndex={0}>
                Tab1
              </Tab>
              <Tab itemKey={1} data-testid="tab2" tabIndex={0}>
                Tab2
              </Tab>
              <Tab itemKey={2} data-testid="tab3" tabIndex={0}>
                Tab3
              </Tab>
            </TabList>
            <TabPanel itemKey={0} data-testid="panel1">
              Hello Tab1
            </TabPanel>
            <TabPanel itemKey={1} data-testid="panel2">
              Hello Tab2
            </TabPanel>
            <TabPanel itemKey={2} data-testid="panel3">
              Hello Tab3
            </TabPanel>
          </Tabs>,
        );
        const element = screen.getByTestId('tab1');
        await userEvent.click(element);

        assertTabSelected(1);

        await userEvent.keyboard('[Tab]');
        await userEvent.keyboard('[Enter]');

        assertTabSelected(2);

        await userEvent.keyboard('[Tab]');
        await userEvent.keyboard('[Space]');

        assertTabSelected(3);
      });

      test('should update selectedKey when arrow right key pressed', async () => {
        render(createTabs());
        const element = screen.getByTestId('tab1');
        await userEvent.click(element);
        await userEvent.type(element, '[ArrowRight]');

        assertTabSelected(2);
      });

      test('uses the logical key when it differs from the physical key', () => {
        render(createTabs());
        fireEvent.keyDown(screen.getByTestId('tab1'), {
          key: 'ArrowRight',
          code: 'KeyL',
        });

        assertTabSelected(2);
      });

      test.each([
        ['ArrowRight', 3, 1],
        ['ArrowLeft', 1, 3],
      ])(
        'wraps with %s through a disabled tab without activating it',
        async (key, from, to) => {
          const onSelect = vi.fn();
          render(
            createTabs({ defaultKey: from - 1, defaultFocus: true, onSelect }),
          );
          const disabled = screen.getByTestId('tab4');
          await userEvent.keyboard(`[${key}]`);
          expect(disabled).toHaveFocus();
          expect(disabled).toHaveAttribute('aria-disabled', 'true');
          expect(disabled).toHaveAttribute('aria-selected', 'false');
          expect(disabled).toHaveAttribute('tabindex', '0');
          expect(screen.getByRole('tab', { selected: true })).toHaveAttribute(
            'tabindex',
            '-1',
          );
          await userEvent.keyboard('[Enter][Space]');
          assertTabSelected(from);
          expect(onSelect).not.toHaveBeenCalled();

          await userEvent.keyboard(`[${key}]`);
          assertTabSelected(to);
          expect(screen.getByRole('tab', { selected: true })).toHaveFocus();
          expect(onSelect).toHaveBeenCalledExactlyOnceWith(
            to - 1,
            from - 1,
            expect.anything(),
          );
        },
      );

      test('should move to first tab on home key', async () => {
        render(createTabs());
        const element = screen.getByTestId('tab3');
        await userEvent.click(element);
        await userEvent.type(element, '[Home]');

        assertTabSelected(1);
      });

      test('End focuses the last tab even when disabled', async () => {
        render(createTabs({ defaultFocus: true }));
        await userEvent.keyboard('[End]');
        expect(screen.getByTestId('tab4')).toHaveFocus();
        assertTabSelected(1);
      });

      test.each(['Home', 'End'])(
        'should keep selection on %s when every tab is disabled',
        async (key) => {
          const onSelect = vi.fn();
          render(
            <Tabs defaultKey={0} defaultFocus onSelect={onSelect}>
              <TabList>
                <Tab itemKey={0} data-testid="tab1" disabled>
                  Tab1
                </Tab>
                <Tab itemKey={1} disabled>
                  Tab2
                </Tab>
              </TabList>
              <TabPanel itemKey={0} data-testid="panel1">
                Hello Tab1
              </TabPanel>
              <TabPanel itemKey={1}>Hello Tab2</TabPanel>
            </Tabs>,
          );

          expect(screen.getByTestId('tab1')).toHaveFocus();
          await userEvent.keyboard(`[${key}]`);
          expect(
            screen.getAllByRole('tab')[key === 'Home' ? 0 : 1],
          ).toHaveFocus();
          expect(onSelect).not.toHaveBeenCalled();
          assertTabSelected(1);
        },
      );

      test.each([
        ['the HTML dir prop', { dir: 'rtl' }, undefined],
        ['an inherited dir attribute', {}, 'rtl'],
        ['inherited CSS direction', {}, undefined, { direction: 'rtl' }],
      ])(
        'reverses horizontal navigation with RTL from %s',
        (_, props, dir, style) => {
          render(
            <div dir={dir} style={style}>
              {/* Happy DOM does not apply HTML direction attributes to computed style. */}
              <style>{'[dir="rtl"] { direction: rtl; }'}</style>
              {createTabs(props)}
            </div>,
          );

          fireEvent.keyDown(screen.getByTestId('tab1'), { key: 'ArrowLeft' });
          assertTabSelected(2);

          fireEvent.keyDown(screen.getByTestId('tab2'), { key: 'ArrowRight' });
          assertTabSelected(1);
        },
      );

      test('leaves a disabled tab in either direction and re-enters on selection', async () => {
        render(
          <>
            <button type="button">Before</button>
            <Tabs defaultKey="active" defaultFocus>
              <TabList>
                <Tab itemKey="first" disabled>
                  First
                </Tab>
                <Tab itemKey="active">Active</Tab>
                <Tab itemKey="last" disabled>
                  Last
                </Tab>
              </TabList>
              <TabPanel itemKey="first" />
              <TabPanel itemKey="active" tabIndex={0}>
                Active panel
              </TabPanel>
              <TabPanel itemKey="last" />
            </Tabs>
          </>,
        );
        const selected = screen.getByRole('tab', { selected: true });
        await userEvent.keyboard('[End]');
        await userEvent.tab({ shift: true });
        expect(screen.getByText('Before')).toHaveFocus();
        await userEvent.tab();
        expect(selected).toHaveFocus();
        await userEvent.keyboard('[Home]');
        await userEvent.tab();
        expect(screen.getByRole('tabpanel')).toHaveFocus();
        await userEvent.tab({ shift: true });
        expect(selected).toHaveFocus();
      });

      test('returns to the selected tab when the focused disabled tab disappears', async () => {
        const onSelect = vi.fn();
        const tabs = (visible) => (
          <Tabs selectedKey="active" onSelect={onSelect} defaultFocus>
            <TabList>
              <Tab itemKey="active">Active</Tab>
              {visible && (
                <Tab itemKey="disabled" disabled>
                  Disabled
                </Tab>
              )}
            </TabList>
            <TabPanel itemKey="active" />
            {visible && <TabPanel itemKey="disabled" />}
          </Tabs>
        );
        const { rerender } = render(tabs(true));
        await userEvent.keyboard('[ArrowRight]');
        expect(screen.getByText('Disabled')).toHaveFocus();
        rerender(tabs(false));
        expect(screen.getByText('Active')).toHaveFocus();
        expect(screen.getByText('Active')).toHaveAttribute('tabindex', '0');
        expect(onSelect).not.toHaveBeenCalled();
      });

      test('keeps focus on a disabled tab until controlled selection commits', async () => {
        const onSelect = vi.fn();
        const props = { selectedKey: 0, onSelect, defaultFocus: true };
        const { rerender } = render(createTabs(props));
        await userEvent.keyboard('[ArrowLeft][ArrowLeft]');
        expect(screen.getByTestId('tab4')).toHaveFocus();
        assertTabSelected(1);
        expect(onSelect).toHaveBeenCalledExactlyOnceWith(
          2,
          0,
          expect.anything(),
        );
        rerender(createTabs({ ...props, selectedKey: 2 }));
        expect(screen.getByTestId('tab3')).toHaveFocus();
        expect(screen.getByTestId('tab3')).toHaveAttribute('tabindex', '0');
        assertTabSelected(3);
      });
    });
  });

  describe('performance', () => {
    test('should only render the selected tab panel', async () => {
      render(createTabs());
      const tabPanels = screen.getAllByRole('tabpanel', { hidden: true });

      expect(tabPanels[0]).toHaveTextContent('Hello Tab1');
      expect(tabPanels[1]).toHaveTextContent('');
      expect(tabPanels[2]).toHaveTextContent('');
      expect(tabPanels[3]).toHaveTextContent('');

      await userEvent.click(screen.getByTestId('tab2'));

      expect(tabPanels[0]).toHaveTextContent('');
      expect(tabPanels[1]).toHaveTextContent('Hello Tab2');
      expect(tabPanels[2]).toHaveTextContent('');
      expect(tabPanels[3]).toHaveTextContent('');

      await userEvent.click(screen.getByTestId('tab3'));

      expect(tabPanels[0]).toHaveTextContent('');
      expect(tabPanels[1]).toHaveTextContent('');
      expect(tabPanels[2]).toHaveTextContent('Hello Tab3');
      expect(tabPanels[3]).toHaveTextContent('');
    });

    test('should render all tabs if forceRenderTabPanel is true', () => {
      expectToMatchSnapshot(createTabs({ forceRenderTabPanel: true }));
    });
  });

  describe('validation', () => {
    test('should allow random order for elements', () => {
      expectToMatchSnapshot(
        <Tabs defaultKey={0} forceRenderTabPanel>
          <TabPanel itemKey={0}>Hello Foo</TabPanel>
          <TabList>
            <Tab itemKey={0}>Foo</Tab>
            <Tab itemKey={1}>Bar</Tab>
          </TabList>
          <TabPanel itemKey={1}>Hello Bar</TabPanel>
        </Tabs>,
      );
    });

    test('should not throw a warning when wrong element is found', () => {
      expectToMatchSnapshot(
        <Tabs defaultKey={0}>
          <TabList>
            <Tab itemKey={0} />
            <div />
          </TabList>
          <TabPanel itemKey={0} />
        </Tabs>,
      );
    });

    test('should be okay with rendering without any children', () => {
      expectToMatchSnapshot(<Tabs defaultKey={0} />);
    });

    test('should be okay with rendering just TabList', () => {
      expectToMatchSnapshot(
        <Tabs defaultKey={0}>
          <TabList />
        </Tabs>,
      );
    });

    test('should gracefully render null', () => {
      expectToMatchSnapshot(
        <Tabs defaultKey={0}>
          <TabList>
            <Tab itemKey={0}>Tab A</Tab>
            {/* eslint-disable-next-line no-constant-binary-expression*/}
            {false && <Tab itemKey={1}>Tab B</Tab>}
          </TabList>
          <TabPanel itemKey={0}>Content A</TabPanel>
          {/* eslint-disable-next-line no-constant-binary-expression*/}
          {false && <TabPanel itemKey={1}>Content B</TabPanel>}
        </Tabs>,
      );
    });

    test('should support nested tabs', async () => {
      render(
        <Tabs defaultKey={0} data-testid="first">
          <TabList>
            <Tab itemKey={0} data-testid="tab1" />
            <Tab itemKey={1} />
          </TabList>
          <TabPanel itemKey={0} data-testid="panel1">
            Hello Tab1
            <Tabs defaultKey={0} data-testid="second">
              <TabList>
                <Tab itemKey={0} />
                <Tab itemKey={1} data-testid="tab2" />
              </TabList>
              <TabPanel itemKey={0} />
              <TabPanel itemKey={1} data-testid="panel2">
                Hello Tab2
              </TabPanel>
            </Tabs>
          </TabPanel>
          <TabPanel itemKey={1} />
        </Tabs>,
      );

      await userEvent.click(
        within(screen.getByTestId('second')).getByTestId('tab2'),
      );

      assertTabSelected(1);
      assertTabSelected(2, within(screen.getByTestId('second')));
    });

    test('should preserve the selected key and pairing when tabs reorder independently', async () => {
      function renderTabs(labels) {
        return (
          <Tabs defaultKey="Overview">
            <TabList>
              {labels.map((label) => (
                <Tab itemKey={label} key={label}>
                  {label}
                </Tab>
              ))}
            </TabList>
            <TabPanel itemKey="Overview">Overview content</TabPanel>
            <TabPanel itemKey="Details">Details content</TabPanel>
          </Tabs>
        );
      }

      const { rerender } = render(renderTabs(['Overview', 'Details']));
      const details = screen.getByRole('tab', { name: 'Details' });
      await userEvent.click(details);
      const detailsId = details.id;

      rerender(renderTabs(['Details', 'Overview']));

      const panel = screen.getByRole('tabpanel', { name: 'Details' });
      expect(screen.getByRole('tab', { name: 'Details' })).toBe(details);
      expect(details).toHaveAttribute('id', detailsId);
      expect(details).toHaveAttribute('aria-selected', 'true');
      expect(details).toHaveAttribute('aria-controls', panel.id);
      expect(panel).toHaveTextContent('Details content');
    });

    test('should give wrapped tabs and panels their state without forwarding hidden props', async () => {
      function WrappedTab({ children, itemKey }) {
        return (
          <Tab itemKey={itemKey} selectedClassName="local-tab">
            {children}
          </Tab>
        );
      }

      function WrappedPanel({ children, itemKey }) {
        return (
          <TabPanel itemKey={itemKey} selectedClassName="local-panel">
            {children}
          </TabPanel>
        );
      }

      render(
        <Tabs
          defaultKey={0}
          selectedTabClassName="active-tab"
          selectedTabPanelClassName="active-panel"
          forceRenderTabPanel
        >
          <TabList>
            <WrappedTab itemKey={0}>Overview</WrappedTab>
            <WrappedTab itemKey={1}>Details</WrappedTab>
          </TabList>
          <WrappedPanel itemKey={0}>Overview content</WrappedPanel>
          <WrappedPanel itemKey={1}>Details content</WrappedPanel>
        </Tabs>,
      );

      const details = screen.getByRole('tab', { name: 'Details' });
      const panel = screen.getByText('Details content');
      expect(panel).not.toBeVisible();
      expect(panel).not.toHaveClass('active-panel');

      await userEvent.click(details);

      expect(details).toHaveFocus();
      expect(details).toHaveClass('active-tab');
      expect(details).toHaveAttribute('aria-controls', panel.id);
      expect(panel).toBeVisible();
      expect(panel).toHaveClass('active-panel');
      expect(panel).not.toHaveClass('local-panel');
    });

    test('should allow other DOM nodes', () => {
      expectToMatchSnapshot(
        <Tabs defaultKey={0}>
          <div id="tabs-nav-wrapper">
            <button type="button">Left</button>
            <div className="tabs-container">
              <TabList>
                <Tab itemKey={0} />
                <Tab itemKey={1} />
              </TabList>
            </div>
            <button type="button">Right</button>
          </div>
          <div className="tab-panels">
            <TabPanel itemKey={0} />
            <TabPanel itemKey={1} />
          </div>
        </Tabs>,
      );
    });
  });

  test('should pass through custom properties', () => {
    expectToMatchSnapshot(
      <Tabs defaultKey={0} data-tooltip="Tooltip contents" />,
    );
  });

  test('should not add known props to dom', () => {
    expectToMatchSnapshot(<Tabs defaultKey={3} />);
  });

  test('should cancel if event handler returns false', async () => {
    render(createTabs({ onSelect: () => false }));

    assertTabSelected(1);

    await userEvent.click(screen.getByTestId('tab2'));
    assertTabSelected(1);

    await userEvent.click(screen.getByTestId('tab3'));
    assertTabSelected(1);
  });

  test('should trigger onSelect handler when clicking', async () => {
    let wasClicked = false;
    render(
      createTabs({
        onSelect: () => {
          wasClicked = true;
        },
      }),
    );

    assertTabSelected(1);

    await userEvent.click(screen.getByTestId('tab2'));
    assertTabSelected(2);
    expect(wasClicked).toBe(true);
  });

  test('should trigger onSelect handler when clicking on open tab', async () => {
    let wasClicked = false;
    render(
      createTabs({
        onSelect: () => {
          wasClicked = true;
        },
      }),
    );

    assertTabSelected(1);

    await userEvent.click(screen.getByTestId('tab1'));
    assertTabSelected(1);
    expect(wasClicked).toBe(true);
  });

  test('should switch tabs if setState is called within onSelect', async () => {
    class Wrap extends React.Component {
      state = {};

      handleSelect = () => this.setState({ foo: 'bar' });

      render() {
        const { foo } = this.state;
        return createTabs({
          onSelect: this.handleSelect,
          className: foo,
        });
      }
    }

    render(<Wrap />);

    await userEvent.click(screen.getByTestId('tab2'));
    assertTabSelected(2);

    await userEvent.click(screen.getByTestId('tab3'));
    assertTabSelected(3);
  });

  test('should allow for higher order components', () => {
    expectToMatchSnapshot(
      <Tabs defaultKey={0}>
        <TabListWrapper>
          <TabWrapper itemKey={0}>Foo</TabWrapper>
          <TabWrapper itemKey={1}>Bar</TabWrapper>
        </TabListWrapper>
        <TabPanelWrapper itemKey={0}>Foo</TabPanelWrapper>
        <TabPanelWrapper itemKey={1}>Bar</TabPanelWrapper>
      </Tabs>,
    );
  });

  test('should allow string children', () => {
    expectToMatchSnapshot(
      <Tabs defaultKey={0}>
        Foo
        <TabList>
          Foo
          <Tab itemKey={0}>Foo</Tab>
          Foo
          <Tab itemKey={1}>Bar</Tab>
          Foo
        </TabList>
        <TabPanel itemKey={0}>Bar</TabPanel>
        <TabPanel itemKey={1}>Foo</TabPanel>
        Foo
      </Tabs>,
    );
  });

  test('should focus the initially selected uncontrolled tab', () => {
    render(createTabs({ defaultFocus: true, defaultKey: 1 }));

    expect(screen.getByTestId('tab2')).toHaveFocus();
  });

  test('should focus the initially selected controlled tab only on mount', () => {
    const onSelect = vi.fn();
    const renderTabs = (selectedKey, defaultFocus) => (
      <>
        <input aria-label="Outside" />
        {createTabs({ defaultFocus, selectedKey, onSelect })}
      </>
    );
    const { rerender } = render(renderTabs(1, true));
    expect(screen.getByTestId('tab2')).toHaveFocus();

    const outside = screen.getByRole('textbox', { name: 'Outside' });
    outside.focus();
    rerender(renderTabs(0, true));
    assertTabSelected(1);
    expect(outside).toHaveFocus();

    rerender(renderTabs(0, false));
    rerender(renderTabs(0, true));
    expect(outside).toHaveFocus();
  });

  test.each(['ltr', 'rtl'])(
    'vertical navigation follows DOM order in %s including disabled tabs',
    async (direction) => {
      render(createTabs({ orientation: 'vertical', style: { direction } }));
      await userEvent.tab();
      await userEvent.keyboard('[ArrowDown]');
      assertTabSelected(2);
      expect(screen.getByTestId('tab2')).toHaveFocus();

      await userEvent.keyboard('[Home][ArrowUp]');
      assertTabSelected(1);
      expect(screen.getByTestId('tab4')).toHaveFocus();
      await userEvent.keyboard('[ArrowUp]');
      assertTabSelected(3);
      expect(screen.getByTestId('tab3')).toHaveFocus();

      await userEvent.keyboard('[ArrowDown]');
      assertTabSelected(3);
      expect(screen.getByTestId('tab4')).toHaveFocus();
      await userEvent.keyboard('[ArrowDown]');
      assertTabSelected(1);
    },
  );

  test('suppresses the focus ring only for pointer clicks', async () => {
    render(createTabs());
    const first = screen.getByTestId('tab1');
    const second = screen.getByTestId('tab2');
    const focusFirst = vi.spyOn(first, 'focus');
    const focusSecond = vi.spyOn(second, 'focus');

    await userEvent.click(second);
    expect(second).toHaveFocus();
    expect(focusSecond).toHaveBeenLastCalledWith({ focusVisible: false });

    await userEvent.keyboard('[ArrowLeft]');
    expect(first).toHaveFocus();
    expect(focusFirst).not.toHaveBeenCalledWith({ focusVisible: false });

    focusSecond.mockClear();
    fireEvent.click(second, { detail: 0 });
    expect(second).toHaveFocus();
    expect(focusSecond).not.toHaveBeenCalledWith({ focusVisible: false });
  });

  test('should not focus tabs if focusTabOnClick is false', async () => {
    render(
      <>
        <input aria-label="Outside" />
        {createTabs({ focusTabOnClick: false })}
      </>,
    );
    const outside = screen.getByRole('textbox');
    outside.focus();
    const firstTab = screen.getByTestId('tab1');
    const secondTab = screen.getByTestId('tab2');

    expect(firstTab).not.toHaveFocus();
    expect(secondTab).not.toHaveFocus();
    assertTabSelected(1);

    await userEvent.click(secondTab);
    expect(firstTab).not.toHaveFocus();
    expect(secondTab).not.toHaveFocus();
    expect(outside).toHaveFocus();
    assertTabSelected(2);
  });

  test('should not focus tab again on rerender', async () => {
    const { rerender } = render(
      <>
        <input data-testid="input1" />
        {createTabs()}
      </>,
    );
    const firstTab = screen.getByTestId('tab1');
    const inputField = screen.getByTestId('input1');

    expect(firstTab).not.toHaveFocus();
    expect(inputField).not.toHaveFocus();

    await userEvent.click(firstTab);

    expect(firstTab).toHaveFocus();
    expect(inputField).not.toHaveFocus();

    await userEvent.click(inputField);

    expect(firstTab).not.toHaveFocus();
    expect(inputField).toHaveFocus();

    rerender(
      <>
        <input data-testid="input1" />
        {createTabs()}
      </>,
    );

    expect(firstTab).not.toHaveFocus();
    expect(inputField).toHaveFocus();
  });

  test('should retain tab focus when controlled tabs are inside a fragment', () => {
    const renderTabs = (selectedKey) => (
      <Tabs selectedKey={selectedKey} onSelect={() => {}}>
        <TabList>
          <>
            <Tab itemKey={0}>First</Tab>
            <Tab itemKey={1}>Second</Tab>
          </>
        </TabList>
        <TabPanel itemKey={0}>First panel</TabPanel>
        <TabPanel itemKey={1}>Second panel</TabPanel>
      </Tabs>
    );
    const { rerender } = render(renderTabs(0));
    screen.getByRole('tab', { name: 'First' }).focus();

    rerender(renderTabs(1));

    expect(screen.getByRole('tab', { name: 'Second' })).toHaveFocus();
  });

  test('should preserve outside focus when controlled tabs are inside a fragment', () => {
    const renderTabs = (selectedKey) => (
      <>
        <input aria-label="Outside" />
        <Tabs selectedKey={selectedKey} onSelect={() => {}}>
          <TabList>
            <>
              <Tab itemKey={0}>First</Tab>
              <Tab itemKey={1}>Second</Tab>
            </>
          </TabList>
          <TabPanel itemKey={0}>First panel</TabPanel>
          <TabPanel itemKey={1}>Second panel</TabPanel>
        </Tabs>
      </>
    );
    const { rerender } = render(renderTabs(0));
    const input = screen.getByRole('textbox', { name: 'Outside' });
    input.focus();

    rerender(renderTabs(1));

    expect(input).toHaveFocus();
  });

  test('keeps keyboard navigation and aria-orientation in sync when orientation changes', () => {
    const onSelect = vi.fn();
    const { container, rerender } = render(createTabs({ onSelect }));
    const list = screen.getByRole('tablist');
    const firstTab = screen.getByTestId('tab1');
    firstTab.focus();

    expect(list).toHaveAttribute('aria-orientation', 'horizontal');
    expect(fireEvent.keyDown(firstTab, { key: 'ArrowUp' })).toBe(true);
    expect(fireEvent.keyDown(firstTab, { key: 'ArrowDown' })).toBe(true);
    expect(onSelect).not.toHaveBeenCalled();
    expect(firstTab).toHaveFocus();

    rerender(createTabs({ onSelect, orientation: 'vertical' }));
    expect(container.firstElementChild).not.toHaveAttribute('orientation');
    expect(list).toHaveAttribute('aria-orientation', 'vertical');
    expect(fireEvent.keyDown(firstTab, { key: 'ArrowLeft' })).toBe(true);
    expect(fireEvent.keyDown(firstTab, { key: 'ArrowRight' })).toBe(true);
    expect(onSelect).not.toHaveBeenCalled();
    expect(firstTab).toHaveFocus();

    expect(fireEvent.keyDown(firstTab, { key: 'ArrowDown' })).toBe(false);
    assertTabSelected(2);
    rerender(createTabs({ onSelect, orientation: 'horizontal' }));
    expect(list).toHaveAttribute('aria-orientation', 'horizontal');
    expect(
      fireEvent.keyDown(screen.getByTestId('tab2'), { key: 'ArrowLeft' }),
    ).toBe(false);
    assertTabSelected(1);
  });

  test('should render first tab once tabs are available', () => {
    const { rerender } = render(<Tabs defaultKey={0}></Tabs>);

    rerender(
      <Tabs defaultKey={0}>
        <TabList>
          <Tab itemKey={0} data-testid="tab1">
            Tab1
          </Tab>
          <Tab itemKey={1} data-testid="tab2">
            Tab2
          </Tab>
        </TabList>
        <TabPanel itemKey={0} data-testid="panel1">
          Hello Tab1
        </TabPanel>
        <TabPanel itemKey={1} data-testid="panel2">
          Hello Tab2
        </TabPanel>
      </Tabs>,
    );

    assertTabSelected(1);
  });
});

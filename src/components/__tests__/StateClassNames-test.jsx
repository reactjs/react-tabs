import { afterEach, describe, expect, test } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import Tab from '../Tab';
import TabList from '../TabList';
import TabPanel from '../TabPanel';
import Tabs from '../Tabs';

const emptyGroupClasses = {
  selectedTabClassName: '',
  disabledTabClassName: '',
  selectedTabPanelClassName: '',
};

const groupClasses = {
  selectedTabClassName: 'group-selected',
  disabledTabClassName: 'group-disabled',
  selectedTabPanelClassName: 'group-panel',
};

const localClasses = {
  selected: 'local-selected',
  disabled: 'local-disabled',
  panel: 'local-panel',
};

const renderClasses = (groupProps, classes = {}) => {
  render(
    <Tabs defaultKey="selected" {...groupProps}>
      <TabList>
        <Tab itemKey="selected" selectedClassName={classes.selected}>
          Selected
        </Tab>
        <Tab itemKey="disabled" disabled disabledClassName={classes.disabled}>
          Disabled
        </Tab>
      </TabList>
      <TabPanel itemKey="selected" selectedClassName={classes.panel}>
        Selected content
      </TabPanel>
      <TabPanel itemKey="disabled">Disabled content</TabPanel>
    </Tabs>,
  );

  const selectedTab = screen.getByRole('tab', { name: 'Selected' });
  const disabledTab = screen.getByRole('tab', { name: 'Disabled' });
  const panel = screen.getByRole('tabpanel', { name: 'Selected' });

  expect(selectedTab).toHaveAttribute('aria-selected', 'true');
  expect(disabledTab).toHaveAttribute('aria-disabled', 'true');
  expect(panel).toBeVisible();

  return [selectedTab.className, disabledTab.className, panel.className];
};

afterEach(cleanup);

describe('state class overrides', () => {
  const baseClasses = [
    'react-tabs__tab',
    'react-tabs__tab',
    'react-tabs__tab-panel',
  ];

  test('empty group state classes remove the default state classes', () => {
    expect(renderClasses(emptyGroupClasses)).toEqual(baseClasses);
  });

  test('empty group state classes override local state classes', () => {
    expect(renderClasses(emptyGroupClasses, localClasses)).toEqual(baseClasses);
  });

  test('omitted group state classes keep the defaults', () => {
    expect(renderClasses({})).toEqual([
      'react-tabs__tab react-tabs__tab--selected',
      'react-tabs__tab react-tabs__tab--disabled',
      'react-tabs__tab-panel react-tabs__tab-panel--selected',
    ]);
  });

  test('omitted group state classes keep local state classes', () => {
    expect(renderClasses({}, localClasses)).toEqual([
      'react-tabs__tab local-selected',
      'react-tabs__tab local-disabled',
      'react-tabs__tab-panel local-panel',
    ]);
  });

  test('nonempty group state classes override local state classes', () => {
    expect(renderClasses(groupClasses, localClasses)).toEqual([
      'react-tabs__tab group-selected',
      'react-tabs__tab group-disabled',
      'react-tabs__tab-panel group-panel',
    ]);
  });

  test('empty local state classes remove the default state classes', () => {
    expect(
      renderClasses({}, { selected: '', disabled: '', panel: '' }),
    ).toEqual(baseClasses);
  });
});

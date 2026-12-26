import cx from 'clsx';
import { use } from 'react';
import type { TabListProps } from '../types.js';
import { TabsContext } from './TabsContext.js';

const TabList = ({
  children,
  className = 'react-tabs__tab-list',
  ...attributes
}: TabListProps) => {
  const group = use(TabsContext);
  return (
    <ul
      {...attributes}
      className={cx(className)}
      role="tablist"
      aria-orientation={group?.orientation ?? attributes['aria-orientation']}
      data-rttablist
    >
      {children}
    </ul>
  );
};

export default TabList;

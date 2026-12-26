import cx from 'clsx';
import { use } from 'react';
import type { TabListProps } from '../types.js';
import { TabsContext } from './TabsContext.js';

const TabList = ({ children, className, ...attributes }: TabListProps) => {
  const group = use(TabsContext);
  return (
    <div
      {...attributes}
      className={cx(className ?? 'react-tabs__tab-list')}
      role="tablist"
      aria-orientation={group?.orientation ?? attributes['aria-orientation']}
      data-rttablist
    >
      {children}
    </div>
  );
};

export default TabList;

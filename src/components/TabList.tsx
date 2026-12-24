import cx from 'clsx';
import type { TabListProps } from '../types.js';

const TabList = ({
  children,
  className = 'react-tabs__tab-list',
  ...attributes
}: TabListProps) => {
  return (
    <ul {...attributes} className={cx(className)} role="tablist" data-rttablist>
      {children}
    </ul>
  );
};

export default TabList;

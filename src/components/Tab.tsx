import { useContext } from 'react';
import type { TabProps } from '../types.js';
import { getItemIdentity, TabsContext } from './TabsContext.js';
import cx from 'clsx';

const DEFAULT_CLASS = 'react-tabs__tab';
const defaultProps = {
  className: DEFAULT_CLASS,
  disabledClassName: `${DEFAULT_CLASS}--disabled`,
  selectedClassName: `${DEFAULT_CLASS}--selected`,
};

const Tab = (props: TabProps) => {
  const group = useContext(TabsContext);
  const {
    children,
    className,
    disabled,
    disabledClassName,
    id: ownId,
    itemKey,
    selectedClassName,
    tabIndex,
    ...attributes
  } = {
    ...defaultProps,
    ...props,
  };
  const { tabId, panelId, token } = getItemIdentity(group?.id, itemKey);
  const selected = group?.selectedKey === itemKey;
  const tabbable = selected || group?.fallbackKey === itemKey;

  return (
    <li
      {...attributes}
      className={cx(className, {
        [group?.selectedTabClassName || selectedClassName]: selected,
        [group?.disabledTabClassName || disabledClassName]: disabled,
      })}
      role="tab"
      id={tabId ?? ownId}
      aria-selected={selected ? 'true' : 'false'}
      aria-disabled={disabled ? 'true' : 'false'}
      aria-controls={panelId}
      tabIndex={tabIndex ?? (tabbable ? 0 : undefined)}
      data-rttab={token}
    >
      {children}
    </li>
  );
};

export default Tab;

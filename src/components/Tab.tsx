import { use } from 'react';
import type { TabProps } from '../types.js';
import { getItemIdentity, TabsContext } from './TabsContext.js';
import cx from 'clsx';

const DEFAULT_CLASS = 'react-tabs__tab';

const Tab = ({
  children,
  className,
  disabled,
  disabledClassName = `${DEFAULT_CLASS}--disabled`,
  id: ownId,
  itemKey,
  selectedClassName = `${DEFAULT_CLASS}--selected`,
  tabIndex,
  ...attributes
}: TabProps) => {
  const group = use(TabsContext);
  const { tabId, panelId, token } = getItemIdentity(group?.id, itemKey);
  const selected = group?.selectedKey === itemKey;
  const tabbable = group?.tabStopKey === itemKey;

  return (
    <li
      {...attributes}
      className={cx(className ?? DEFAULT_CLASS, {
        [group?.selectedTabClassName || selectedClassName]: selected,
        [group?.disabledTabClassName || disabledClassName]: disabled,
      })}
      role="tab"
      id={tabId ?? ownId}
      aria-selected={selected ? 'true' : 'false'}
      aria-disabled={disabled ? 'true' : 'false'}
      aria-controls={panelId}
      tabIndex={
        tabIndex ?? (tabbable ? 0 : disabled || selected ? -1 : undefined)
      }
      data-rttab={token}
    >
      {children}
    </li>
  );
};

export default Tab;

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
  onMouseDown,
  selectedClassName = `${DEFAULT_CLASS}--selected`,
  tabIndex,
  ...attributes
}: TabProps) => {
  const group = use(TabsContext);
  const { tabId, panelId, token } = getItemIdentity(group?.id, itemKey);
  const selected = group?.selectedKey === itemKey;
  const tabbable = group?.tabStopKey === itemKey;

  return (
    <button
      {...attributes}
      type="button"
      className={cx(className ?? DEFAULT_CLASS, {
        [group?.selectedTabClassName || selectedClassName]: selected,
        [group?.disabledTabClassName || disabledClassName]: disabled,
      })}
      role="tab"
      id={tabId ?? ownId}
      aria-selected={selected ? 'true' : 'false'}
      aria-disabled={disabled ? 'true' : 'false'}
      aria-controls={panelId}
      tabIndex={tabIndex ?? (tabbable ? 0 : -1)}
      onMouseDown={(event) => {
        onMouseDown?.(event);
        // Let Tabs move focus after the click's selection is accepted.
        if (event.button === 0 && !disabled) event.preventDefault();
      }}
      data-rttab={token}
    >
      {children}
    </button>
  );
};

export default Tab;

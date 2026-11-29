import cx from 'clsx';
import { useContext } from 'react';
import type { TabPanelProps } from '../types.js';
import { getItemIdentity, TabsContext } from './TabsContext.js';

const DEFAULT_CLASS = 'react-tabs__tab-panel';

const TabPanel = ({
  children,
  className = DEFAULT_CLASS,
  forceRender,
  hidden,
  id: ownId,
  itemKey,
  selectedClassName = `${DEFAULT_CLASS}--selected`,
  ...attributes
}: TabPanelProps) => {
  const group = useContext(TabsContext);
  const { tabId, panelId, token } = getItemIdentity(group?.id, itemKey);
  const selected = group?.selectedKey === itemKey;

  return (
    <div
      {...attributes}
      className={cx(className, {
        [group?.selectedTabPanelClassName || selectedClassName]: selected,
      })}
      role="tabpanel"
      hidden={!selected || hidden}
      id={panelId ?? ownId}
      aria-labelledby={tabId}
      data-rttabpanel={token}
    >
      {group?.forceRenderTabPanel || forceRender || selected ? children : null}
    </div>
  );
};

export default TabPanel;

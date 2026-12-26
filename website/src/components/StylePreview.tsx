import { useState } from 'react';
import { Tab, TabList, TabPanel, Tabs } from 'react-tabs';
import ScrollableTabList from '../examples/ScrollableTabList.tsx';
import './style-preview.css';

const orientations = ['horizontal', 'vertical'] as const;

const sections = [
  ['Overview', '4 projects in this workspace'],
  ['Activity', '12 commits in the last 7 days'],
  ['Members', '8 members across 3 teams'],
  ['Billing', 'Only workspace owners can manage billing'],
];

const extendedSections = [
  ...sections,
  ['Permissions', 'Choose who can invite new members'],
  ['Integrations', 'Connect your team’s tools'],
  ['Notifications', 'Choose which updates to receive'],
  ['Security', 'Review recent sign-ins'],
];

export default function StylePreview({
  unstyled = false,
}: {
  unstyled?: boolean;
}) {
  const [orientation, setOrientation] = useState<(typeof orientations)[number]>(
    unstyled ? 'vertical' : 'horizontal',
  );
  const [rtl, setRtl] = useState(false);
  const [scroll, setScroll] = useState(false);
  const scrolling = scroll && orientation === 'horizontal';
  const List = scrolling ? ScrollableTabList : TabList;
  const items = scrolling ? extendedSections : sections;

  return (
    <div className="demo style-preview not-content" data-pagefind-ignore>
      {!unstyled && (
        <div className="preview-controls">
          <div role="group" aria-label="Orientation">
            {orientations.map((value) => (
              <button
                type="button"
                key={value}
                aria-pressed={orientation === value}
                onClick={() => setOrientation(value)}
              >
                {value}
              </button>
            ))}
          </div>
          <label>
            <input
              type="checkbox"
              disabled={orientation === 'vertical'}
              checked={scrolling}
              onChange={(event) => setScroll(event.target.checked)}
            />
            Scroll
          </label>
          <label>
            <input
              type="checkbox"
              checked={rtl}
              onChange={(event) => setRtl(event.target.checked)}
            />
            RTL
          </label>
        </div>
      )}
      <Tabs
        defaultKey="Activity"
        orientation={orientation}
        dir={rtl ? 'rtl' : 'ltr'}
      >
        <List aria-label="Workspace">
          {items.map(([name]) => (
            <Tab key={name} itemKey={name} disabled={name === 'Billing'}>
              {name}
            </Tab>
          ))}
        </List>
        {items.map(([name, text]) => (
          <TabPanel key={name} itemKey={name} tabIndex={0}>
            <span dir="auto">{text}</span>
          </TabPanel>
        ))}
      </Tabs>
    </div>
  );
}

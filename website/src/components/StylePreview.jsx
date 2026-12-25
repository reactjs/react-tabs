import { useState } from 'react';
import { Tab, TabList, TabPanel, Tabs } from 'react-tabs';
import './style-preview.css';

const sections = [
  ['Overview', '4 projects in this workspace'],
  ['Activity', '12 commits in the last 7 days'],
  ['Members', '8 members across 3 teams'],
  ['Billing', 'Only workspace owners can manage billing'],
];

export default function StylePreview({ unstyled = false }) {
  const [orientation, setOrientation] = useState(
    unstyled ? 'vertical' : 'horizontal',
  );
  const [rtl, setRtl] = useState(false);

  return (
    <div className="demo style-preview not-content" data-pagefind-ignore>
      {!unstyled && (
        <div className="preview-controls">
          <div role="group" aria-label="Orientation">
            {['horizontal', 'vertical'].map((value) => (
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
        <TabList aria-label="Workspace">
          {sections.map(([name]) => (
            <Tab key={name} itemKey={name} disabled={name === 'Billing'}>
              {name}
            </Tab>
          ))}
        </TabList>
        {sections.map(([name, text]) => (
          <TabPanel key={name} itemKey={name} tabIndex={0}>
            <span dir="auto">{text}</span>
          </TabPanel>
        ))}
      </Tabs>
    </div>
  );
}

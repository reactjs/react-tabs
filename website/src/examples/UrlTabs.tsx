import { useEffect, useState } from 'react';
import { Tab, TabList, TabPanel, Tabs, type TabKey } from 'react-tabs';
import 'react-tabs/style/segmented.css';

const sections = [
  {
    key: 'overview',
    label: 'Overview',
    text: 'Three tasks are ready for review.',
  },
  {
    key: 'activity',
    label: 'Activity',
    text: 'Alex closed the last bug report.',
  },
  { key: 'settings', label: 'Settings', text: 'Weekly email updates are on.' },
];

export default function UrlTabs() {
  const [selectedKey, setSelectedKey] = useState<TabKey>();

  useEffect(() => {
    function readUrl() {
      const tab = new URLSearchParams(window.location.search).get('tab');
      const section = sections.find(({ key }) => key === tab);
      setSelectedKey(section?.key ?? sections[0].key);
    }

    readUrl();
    window.addEventListener('popstate', readUrl);
    return () => window.removeEventListener('popstate', readUrl);
  }, []);

  function select(key: TabKey) {
    if (key === selectedKey) return;
    const url = new URL(window.location.href);
    url.searchParams.set('tab', String(key));
    window.history.pushState(null, '', url);
    setSelectedKey(key);
  }

  if (selectedKey === undefined) {
    // Reserve space for the segmented list and one line of panel text.
    return (
      <div role="status" style={{ minBlockSize: 'calc(2.5rem + 2lh)' }}>
        Loading tabs…
      </div>
    );
  }

  return (
    <Tabs selectedKey={selectedKey} onSelect={select}>
      <TabList aria-label="Project">
        {sections.map(({ key, label }) => (
          <Tab key={key} itemKey={key}>
            {label}
          </Tab>
        ))}
      </TabList>
      {sections.map(({ key, text }) => (
        <TabPanel key={key} itemKey={key} tabIndex={0}>
          {text}
        </TabPanel>
      ))}
    </Tabs>
  );
}

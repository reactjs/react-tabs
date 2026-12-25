import { Tab, TabList, TabPanel, Tabs } from 'react-tabs';

const managers = { npm: 'npm', pnpm: 'pnpm', yarn: 'Yarn', bun: 'Bun' };

export default function InstallTabs(commands) {
  return (
    <div className="not-content">
      <Tabs defaultKey="npm" forceRenderTabPanel>
        <TabList aria-label="Package manager">
          {Object.entries(managers).map(([id, name]) => (
            <Tab key={id} itemKey={id}>
              {name}
            </Tab>
          ))}
        </TabList>
        {Object.keys(managers).map((id) => (
          <TabPanel key={id} itemKey={id} tabIndex={0}>
            {commands[id]}
          </TabPanel>
        ))}
      </Tabs>
    </div>
  );
}

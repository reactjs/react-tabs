import type { ReactNode } from 'react';
import { Tab, TabList, TabPanel, Tabs } from 'react-tabs';

const managers = [
  ['npm', 'npm'],
  ['pnpm', 'pnpm'],
  ['yarn', 'Yarn'],
  ['bun', 'Bun'],
] as const;

type Commands = Record<(typeof managers)[number][0], ReactNode>;

export default function InstallTabs(commands: Commands) {
  return (
    <div className="not-content">
      <Tabs defaultKey="npm" forceRenderTabPanel>
        <TabList aria-label="Package manager">
          {managers.map(([id, name]) => (
            <Tab key={id} itemKey={id}>
              {name}
            </Tab>
          ))}
        </TabList>
        {managers.map(([id]) => (
          <TabPanel key={id} itemKey={id} tabIndex={0}>
            {commands[id]}
          </TabPanel>
        ))}
      </Tabs>
    </div>
  );
}

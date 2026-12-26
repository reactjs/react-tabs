---
title: Panel state and nesting
description: Load a panel on demand, preserve form state and put a second tab group inside a panel.
---

A hidden panel keeps its outer `div` and its link to the tab. By default, switching away removes the children. Returning mounts fresh children, so local state starts over.

## Preserve a draft

Choose how long the children need to live.

| Goal                                | Setting                                                                 | Children mount            |
| ----------------------------------- | ----------------------------------------------------------------------- | ------------------------- |
| Reset content on every visit        | Default                                                                 | Each time the panel opens |
| Keep one draft while switching tabs | [forceRender](../../api/tab-panel/#forcerender) on its panel            | When the group mounts     |
| Keep all panels alive               | [forceRenderTabPanel](../../api/tabs/#forcerendertabpanel) on the group | When the group mounts     |

A mounted hidden component can keep running effects. For expensive work, pass it the active key from [controlled state](../selection/#control-the-active-panel) so it can pause when hidden.

## Wait for the first user selection

If opening a report starts a network request, you can show the tabs immediately and wait for the user to choose a report. Keep a matching `TabPanel` for every tab. Neither `defaultKey` nor `selectedKey` accepts `null`.

Sales starts selected and shows a prompt. Activating Sales again or choosing Costs mounts the first report. In this example, your `Report` component starts the request when it mounts.

```jsx
import { useState } from 'react';
import { Tab, TabList, TabPanel, Tabs } from 'react-tabs';
import Report from './Report.jsx';

export default function Reports() {
  const [started, setStarted] = useState(false);

  return (
    <Tabs defaultKey="sales" onSelect={() => setStarted(true)}>
      <TabList aria-label="Reports">
        <Tab itemKey="sales">Sales</Tab>
        <Tab itemKey="costs">Costs</Tab>
      </TabList>
      <TabPanel itemKey="sales" tabIndex={0}>
        {started ? (
          <Report name="sales" />
        ) : (
          <p>Choose Sales or Costs to run a report.</p>
        )}
      </TabPanel>
      <TabPanel itemKey="costs" tabIndex={0}>
        <Report name="costs" />
      </TabPanel>
    </Tabs>
  );
}
```

Try pressing Enter on Sales or moving to Costs with the arrow keys. Both call [`onSelect`](../selection/#understand-the-callback). Costs needs no extra condition because its children stay unmounted until selected. Switching away and back remounts a report, so cache its data if you want to avoid repeat requests.

## Load content on demand

Keep the panel mounted and put the loading boundary inside it. Here `./History.jsx` exports your history view as its default export. React requests that module the first time someone opens History. The draft stays mounted throughout.

```jsx
import { lazy, Suspense } from 'react';
import { Tab, TabList, TabPanel, Tabs } from 'react-tabs';

const History = lazy(() => import('./History.jsx'));

export default function Editor() {
  return (
    <Tabs defaultKey="draft">
      <TabList aria-label="Document">
        <Tab itemKey="draft">Draft</Tab>
        <Tab itemKey="history">History</Tab>
      </TabList>
      <TabPanel itemKey="draft" forceRender tabIndex={0}>
        <textarea aria-label="Draft" />
      </TabPanel>
      <TabPanel itemKey="history" tabIndex={0}>
        <Suspense fallback={<p>Loading revisions…</p>}>
          <History />
        </Suspense>
      </TabPanel>
    </Tabs>
  );
}
```

## Nest a second group

Place a complete `Tabs` group inside an outer `TabPanel`. Each group owns its selection and keyboard events. You can reuse keys across groups. Give each list a distinct accessible name.

```jsx
<TabPanel itemKey="project" forceRender>
  <Tabs defaultKey="files">
    <TabList aria-label="Project details">
      <Tab itemKey="files">Files</Tab>
      <Tab itemKey="people">People</Tab>
    </TabList>
    <TabPanel itemKey="files" tabIndex={0}>
      Project files
    </TabPanel>
    <TabPanel itemKey="people" tabIndex={0}>
      Project members
    </TabPanel>
  </Tabs>
</TabPanel>
```

The outer panel's `forceRender` preserves the inner selection. Remove it to reset the inner group to Files on each visit. Try both behaviors in the [nested tabs example](../../examples/nested/).

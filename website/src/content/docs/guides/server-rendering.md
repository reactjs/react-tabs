---
title: Server rendering
description: Render a selected panel in the first HTML response and hydrate it with the same keys.
---

The server chooses the initial panel from `defaultKey` or `selectedKey`. Send the same keys and initial selection to the browser. People can read the selected panel before JavaScript loads.

## Render a known selection

This component can render on the server. It takes a serializable value from the calling page and needs no event handler.

```tsx
import { Tab, TabList, TabPanel, Tabs } from 'react-tabs';

type Props = { initial: 'overview' | 'activity' };

export default function Project({ initial }: Props) {
  return (
    <Tabs defaultKey={initial}>
      <TabList aria-label="Project">
        <Tab itemKey="overview">Overview</Tab>
        <Tab itemKey="activity">Activity</Tab>
      </TabList>
      <TabPanel itemKey="overview" tabIndex={0}>
        Project overview
      </TabPanel>
      <TabPanel itemKey="activity" tabIndex={0}>
        Recent changes
      </TabPanel>
    </Tabs>
  );
}
```

Use stable IDs from your data. A random key or a value read from browser storage during the initial render can leave the server and client with different selections.

## Hydrate the same tree

- Render the same group structure on both sides so the generated tab and panel IDs agree.
- Check that the selected pair exists in the initial data. [Automatic recovery](../dynamic-tabs/#when-a-key-disappears) needs the mounted DOM.
- To restore a browser preference later, start with a shared key and update [controlled state](../selection/#control-the-active-panel) after hydration. Changing `defaultKey` later has no effect.

On a static site, reading `window.location` during the first browser render can select a different tab from the one in the HTML. See [Tabs in the URL](../../examples/url/) for a working example that reads the query parameter after hydration.

## React Server Components

The package entry point has a `'use client'` directive. A Server Component can import the tab components and supply serializable props. Put state, refs and callbacks such as `onSelect` in a Client Component. In an islands framework, hydrate the entire group together so all four components share the same React context.

## Package format

v7 ships native ES modules and TypeScript declarations. Import the components and their types from `react-tabs`. See the [ESM migration notes](../../migration/#switch-to-the-esm-package-entry-point) for CommonJS applications.

---
title: Controlling selection
description: Choose a selection model and decide whether to accept a requested tab change.
---

Use `defaultKey` when the tab group can manage its own selection. Use `selectedKey` when another part of your app needs to read or change it.

| You want to…                                    | Use                                                        |
| ----------------------------------------------- | ---------------------------------------------------------- |
| Open a particular panel on first render         | [defaultKey](../../api/tabs/#defaultkey)                   |
| Track clicks or ask before leaving a panel      | `defaultKey` with [onSelect](../../api/tabs/#onselect)     |
| Select a tab from a button, URL or shared state | [selectedKey](../../api/tabs/#selectedkey) with `onSelect` |

## Start uncontrolled

The first render selects the pair named by `defaultKey`. Later changes to that prop have no effect. In this example, returning `false` from the handler keeps the user on the draft when they decline to leave.

```jsx
import { Tab, TabList, TabPanel, Tabs } from 'react-tabs';

export default function Message() {
  return (
    <Tabs
      defaultKey="draft"
      onSelect={(next, previous) => {
        if (previous === 'draft' && next !== previous) {
          return window.confirm('Discard this draft?');
        }
      }}
    >
      <TabList aria-label="Messages">
        <Tab itemKey="draft">Draft</Tab>
        <Tab itemKey="sent">Sent</Tab>
      </TabList>
      <TabPanel itemKey="draft" tabIndex={0}>
        <textarea aria-label="Message" />
      </TabPanel>
      <TabPanel itemKey="sent" tabIndex={0}>
        No sent messages
      </TabPanel>
    </Tabs>
  );
}
```

Leaving Draft unmounts the textarea. To keep the text instead, add [forceRender](../../api/tab-panel/#forcerender) to the panel and remove the confirmation.

## Control the active panel

Here, a button and the tab list both update the same React state. Only a change to `selectedKey` changes the displayed panel.

```tsx
import { useState } from 'react';
import { Tab, TabList, TabPanel, Tabs, type TabKey } from 'react-tabs';

export default function Order() {
  const [step, setStep] = useState<TabKey>('items');

  return (
    <Tabs selectedKey={step} onSelect={setStep}>
      <TabList aria-label="Order">
        <Tab itemKey="items">Items</Tab>
        <Tab itemKey="shipping">Shipping</Tab>
      </TabList>
      <TabPanel itemKey="items" tabIndex={0}>
        Two books
      </TabPanel>
      <TabPanel itemKey="shipping" tabIndex={0}>
        Standard delivery
      </TabPanel>
      <button onClick={() => setStep('shipping')}>Show shipping</button>
    </Tabs>
  );
}
```

To reject a request, leave the state unchanged. To support an asynchronous check, wait for the result in your own handler before setting state. Keep the same selection model for the lifetime of the group.

To share a link to a panel and keep it open on refresh, [store the selected key in the URL](../../examples/url/). The example also handles Back and Forward.

## Understand the callback

- On a click or key press, `onSelect(next, previous, event)` runs before the change. Activating the current tab can send the same key twice.
- Changing `selectedKey` yourself does not trigger `onSelect`.
- If an uncontrolled group [recovers from a missing key](../dynamic-tabs/#when-a-key-disappears), the callback runs after recovery. The event is `undefined` and the return value has no effect.

Use `TabsOnSelect` to type the whole callback. Check for an event before reading `event.nativeEvent`.

## Choose a value without tab panels

Use tabs when each choice opens its own panel. In v7, clicks and keyboard navigation skip tabs without a matching `TabPanel`, even in controlled mode. If the panel exists but its contents are expensive, [wait for the first user selection](../panels/#wait-for-the-first-user-selection).

If each choice changes a setting on the same component, use a radio group. Here the reader chooses a page while your `DocumentView` component stays mounted.

```jsx
import { useId, useState } from 'react';
import DocumentView from './DocumentView.jsx';

export default function Reader() {
  const group = useId();
  const [page, setPage] = useState(1);

  return (
    <>
      <fieldset>
        <legend>Document page</legend>
        {[1, 2, 3].map((number) => (
          <label key={number}>
            <input
              type="radio"
              name={group}
              value={number}
              checked={page === number}
              onChange={() => setPage(number)}
            />
            Page {number}
          </label>
        ))}
      </fieldset>
      <DocumentView page={page} />
    </>
  );
}
```

Press Tab to reach the selected page, then use the arrow keys to change pages. The shared `name` groups the radio buttons. `useId` keeps each reader independent if you render more than one.

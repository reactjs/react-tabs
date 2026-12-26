---
title: Custom components and refs
description: Wrap a tab without losing its selection behavior and get a ref to the rendered element.
---

Render the built-in component inside your wrapper. It reads the nearest group's context, so it can still pair with the right panel. Forward the props you accept, including `itemKey`, `children` and `ref`.

## Add a badge to a tab

Use the exported props to keep the wrapper's contract in sync with the library. In React 19 the ref travels with the other props.

```tsx
import { useRef } from 'react';
import { Tab, TabList, TabPanel, Tabs, type TabProps } from 'react-tabs';

type CountTabProps = TabProps & { count: number };

function CountTab({ count, children, ...props }: CountTabProps) {
  return (
    <Tab {...props}>
      {children} ({count})
    </Tab>
  );
}

export default function Inbox() {
  const list = useRef<HTMLDivElement>(null);

  return (
    <>
      <button
        onClick={() => list.current?.scrollIntoView({ block: 'nearest' })}
      >
        Show folders
      </button>
      <Tabs defaultKey="unread">
        <TabList aria-label="Folders" ref={list}>
          <CountTab itemKey="unread" count={3}>
            Unread
          </CountTab>
          <CountTab itemKey="sent" count={5}>
            Sent
          </CountTab>
        </TabList>
        <TabPanel itemKey="unread" tabIndex={0}>
          Three new messages
        </TabPanel>
        <TabPanel itemKey="sent" tabIndex={0}>
          Five sent messages
        </TabPanel>
      </Tabs>
    </>
  );
}
```

Destructure wrapper-only props such as `count` so they stay off the DOM element. If you add classes, keep the [default class](../../api/tab/#classname) when using an example stylesheet.

## Choose a ref target

| Component                        | Props type      | Ref target          |
| -------------------------------- | --------------- | ------------------- |
| [Tabs](../../api/tabs/)          | `TabsProps`     | `HTMLDivElement`    |
| [TabList](../../api/tab-list/)   | `TabListProps`  | `HTMLDivElement`    |
| [Tab](../../api/tab/)            | `TabProps`      | `HTMLButtonElement` |
| [TabPanel](../../api/tab-panel/) | `TabPanelProps` | `HTMLDivElement`    |

All types come from `react-tabs`. Use an intersection such as `type CardProps = TabsProps & { compact?: boolean }` to preserve the two selection modes when wrapping `Tabs`.

## Keep the group together

Keep the list, tabs and panels inside the group's rendered DOM. If you portal tabs into an iframe, portal the entire group. The library uses the root element's document for focus and direction.

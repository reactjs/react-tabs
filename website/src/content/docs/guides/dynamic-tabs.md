---
title: Adding and removing tabs
description: Keep the same panel selected through reordering and choose a fallback when a tab closes.
---

Give each item a stable ID. Use it as both React's `key`, which preserves the element across renders, and `itemKey`, which pairs the tab with its panel. Keep its type consistent. The number `1` and the string `'1'` identify different pairs.

## Render both sides from one list

This example lets the reader close the active document. The next document takes its place. Closing the last document in the row selects its left neighbor.

```jsx
import { useState } from 'react';
import { Tab, TabList, TabPanel, Tabs } from 'react-tabs';

export default function Documents() {
  const [files, setFiles] = useState(['Notes', 'Ideas', 'Tasks']);
  const [active, setActive] = useState('Notes');

  if (!files.length) return <p>All documents closed.</p>;

  function close() {
    const index = files.indexOf(active);
    const remaining = files.filter((file) => file !== active);
    setFiles(remaining);
    setActive(remaining[index] ?? remaining[index - 1]);
  }

  return (
    <>
      <button onClick={close}>Close {active}</button>
      <Tabs selectedKey={active} onSelect={setActive}>
        <TabList aria-label="Open documents">
          {files.map((file) => (
            <Tab key={file} itemKey={file}>
              {file}
            </Tab>
          ))}
        </TabList>
        {files.map((file) => (
          <TabPanel key={file} itemKey={file} tabIndex={0}>
            Editing {file}
          </TabPanel>
        ))}
      </Tabs>
    </>
  );
}
```

Here the file names are unique and fixed. For renameable files use a separate ID. Keep the close button outside the tab so it has its own keyboard stop.

Try the [document editor](../../examples/documents/) to close individual tabs with × or Delete and reorder them by dragging or using the move buttons.

## When a key disappears

**Uncontrolled groups** select the first enabled pair in tab order if the initial or selected key has no match. If no enabled pair exists, the group waits for one. Adding the missing pair later leaves an already recovered selection alone.

**Controlled groups** leave the panels hidden while the requested key is missing. The first enabled pair stays reachable by keyboard. Update the list and the selected key together to control the fallback.

Disabling a tab keeps the pair in the group. It can stay selected. To move the user elsewhere, choose a different key yourself.

## Keep a group valid

Render exactly one list, one tab per key and a matching panel for each. If the content is still loading, [put the loading state inside the panel](../panels/). Development builds report incomplete or duplicate pairs in the console.

Try an alternative policy in the [editable team example](../../examples/avengers/).

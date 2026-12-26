---
title: Tabs
description: Choose the selected tab, respond to user input and set keyboard behavior for a tab group.
---

`<Tabs>` manages one [TabList](../tab-list/) and its [Tab](../tab/) and [TabPanel](../tab-panel/) pairs. It renders a `div` and forwards additional HTML attributes to it. Import `TabsProps` from `react-tabs` for its TypeScript props.

## children

Render the list and panels inside the same group. Each tab needs exactly one panel with the same `itemKey`. Their order can differ. The library skips incomplete and duplicate pairs during navigation.

You can [delay loading panel content](../../guides/panels/#wait-for-the-first-user-selection) until someone activates a tab. For a control that changes a value in a single view, see [choosing a value without tab panels](../../guides/selection/#choose-a-value-without-tab-panels).

## Selection

Choose either uncontrolled or controlled selection for the lifetime of the group. Both props take a `TabKey`, a nonempty string or a finite number. The keys `1` and `'1'` identify different tabs. Supplying both props or switching modes throws an error.

### defaultKey

**Required for uncontrolled tabs.** Set this to the `itemKey` to select on mount. Later changes to `defaultKey` have no effect. If the selected pair disappears, the group selects the first enabled tab with a matching panel.

### selectedKey

**Required for controlled tabs.** Supply the current key and an `onSelect` handler. If no pair matches, the group shows no panel and makes the first enabled pair reachable by Tab. Your app chooses the next key.

```tsx
import { useState } from 'react';
import { Tab, TabList, TabPanel, Tabs, type TabKey } from 'react-tabs';

function Settings() {
  const [key, setKey] = useState<TabKey>('profile');

  return (
    <Tabs selectedKey={key} onSelect={setKey}>
      <TabList aria-label="Settings">
        <Tab itemKey="profile">Profile</Tab>
        <Tab itemKey="email">Email</Tab>
      </TabList>
      <TabPanel itemKey="profile" tabIndex={0}>
        Profile settings
      </TabPanel>
      <TabPanel itemKey="email" tabIndex={0}>
        Email settings
      </TabPanel>
    </Tabs>
  );
}
```

### onSelect

```ts
(nextKey: TabKey, previousKey: TabKey, event: TabEvent | undefined) => boolean | void
```

Required in controlled mode and optional otherwise. The handler runs before a click or keyboard selection, including when a user activates the current tab. `TabEvent` is a React mouse or keyboard event on the group. Return `false` to cancel an uncontrolled selection. In controlled mode, keep your current state to reject the change.

Automatic recovery in uncontrolled mode calls the handler **after** applying the replacement, passes `undefined` for the event and ignores the return value. The exported `TabsOnSelect` type covers both cases.

## Keyboard and focus

### orientation

Defaults to `"horizontal"`. Left and Right move between tabs. Use `orientation="vertical"` for Up and Down. Both modes wrap at either end and support Home and End. Navigation focuses [disabled tabs](../tab/#disabled) without selecting them.

The group sets `aria-orientation` on its list. Match your CSS layout to that value. All six [example stylesheets](../../styling/#choose-an-example) do this automatically.

### dir

The group uses its computed text direction. Set `dir="rtl"` on `Tabs` or inherit it from an ancestor to reverse horizontal arrow navigation. Vertical navigation stays the same.

### defaultFocus

Boolean, defaults to `false`. Set it to `true` to focus the initially selected tab when it becomes available. Moving focus elsewhere first cancels the request.

### focusTabOnClick

Boolean, defaults to `true` so users can continue with arrow keys after a click. Setting it to `false` skips the explicit focus request. The group still follows selection when focus is already on a tab.

### onClick

Your React click handler runs before the built-in handler. Enter and Space on an enabled tab also generate a click, so `onSelect` receives a click event for these keys. Call `event.preventDefault()` in `onClick` to skip selection for that click.

### onKeyDown

Your React keyboard handler runs first. Call `event.preventDefault()` to skip built-in navigation for that key. The group only handles keys from its own tabs.

### ref

Pass a React 19 ref to access the root `HTMLDivElement`. The group uses its own document for focus and direction, including when rendered inside an iframe.

## Rendering and styles

### forceRenderTabPanel

Boolean, defaults to `false`. The panels stay mounted but only the selected panel renders its contents. Set this to `true` to preserve state inside all inactive panels. They still have the HTML `hidden` attribute. For one panel, use [forceRender](../tab-panel/#forcerender).

### className

Defaults to `"react-tabs"`. All four components keep their own default base class when you omit `className` or pass `undefined` or `null`. Pass `className=""` to remove the base class.

A string, a string array or a map of class names to booleans replaces the base class. Include the default class to extend it, as in `className={['react-tabs', 'account']}`. See [Replace or extend class names](../../styling/#replace-or-extend-class-names) for examples.

### selectedTabClassName

String. Overrides [selectedClassName on each tab](../tab/#selectedclassname), which defaults to `"react-tabs__tab--selected"`.

### disabledTabClassName

String. Overrides [disabledClassName on each tab](../tab/#disabledclassname), which defaults to `"react-tabs__tab--disabled"`.

### selectedTabPanelClassName

String. Overrides [selectedClassName on each panel](../tab-panel/#selectedclassname), which defaults to `"react-tabs__tab-panel--selected"`.

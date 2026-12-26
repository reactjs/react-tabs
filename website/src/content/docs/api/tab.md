---
title: Tab
description: Connect a tab to its panel, disable user activation and customize its classes.
---

`<Tab>` renders an `li` with `role="tab"` inside [TabList](../tab-list/). It forwards additional HTML attributes to the list item. Its exported props type is `TabProps`.

```jsx
<TabList aria-label="Workspace">
  <Tab itemKey="projects">Projects</Tab>
  <Tab itemKey="members">Members</Tab>
  <Tab itemKey="billing" disabled>
    Billing
  </Tab>
</TabList>
```

## itemKey

**Required.** Use a unique `TabKey` within the group. This can be a nonempty string or a finite number. Give exactly one [TabPanel](../tab-panel/#itemkey) the same value and type, even for a disabled tab.

The group generates `id` and `aria-controls` from the pair's identity. It also sets `aria-selected` and `aria-disabled`. Use `itemKey` to identify a tab in your app. When mapping a list, pass React's `key` as well.

## children

Use a short label that names the panel. Include a text alternative for an icon-only tab. A click on a child such as a label or image activates its tab.

## disabled

Boolean, defaults to `false`. Arrows, Home and End can focus a [disabled tab](../../examples/disabled/) without selecting it or calling `onSelect`. Clicks, Enter and Space leave selection unchanged. Disabling a selected tab keeps its panel visible. A key supplied through `defaultKey` or `selectedKey` can also select a disabled tab.

## tabIndex

Number. The selected tab normally gets `0`. If a requested key is missing, the first enabled pair gets `0` after the group checks the DOM. Unselected disabled tabs get `-1` so they can receive focus. When focus moves to one of them, it gets `0` and the selected tab gets `-1`. Leaving the list restores the original Tab stop.

Leave this unset for the usual single stop in the Tab sequence. An explicit `tabIndex={-1}` removes a tab from that sequence but still allows programmatic focus.

## className

Defaults to `"react-tabs__tab"`. Accepts [strings, arrays or maps](../tabs/#classname). State classes are added separately.

## selectedClassName

String, defaults to `"react-tabs__tab--selected"`. Applied while selected. [selectedTabClassName](../tabs/#selectedtabclassname) on the group takes precedence.

## disabledClassName

String, defaults to `"react-tabs__tab--disabled"`. Applied while disabled. [disabledTabClassName](../tabs/#disabledtabclassname) on the group takes precedence.

## ref

A React 19 ref receives the `HTMLLIElement`. Calling `focus()` on a focusable tab moves focus. To change the selected panel from your app, use [selectedKey](../tabs/#selectedkey).

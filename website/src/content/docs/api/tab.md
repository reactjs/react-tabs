---
title: Tab
description: Connect a tab to its panel, disable user activation and customize its classes.
---

`<Tab>` renders a `<button type="button" role="tab">` inside [TabList](../tab-list/). Its fixed type prevents form submission. It forwards additional HTML attributes to the button. Its exported props type is `TabProps`.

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

Use a short label that names the panel. Include a text alternative for an icon-only tab. A click on a child such as a span or image activates its tab. Keep links and other controls outside the button. See [adding and removing tabs](../../guides/dynamic-tabs/) for a separate close button.

## disabled

Boolean, defaults to `false`. The button uses `aria-disabled` so arrows, Home and End can focus a [disabled tab](../../examples/disabled/) without selecting it or calling `onSelect`. Clicks, Enter and Space leave selection unchanged. Disabling a selected tab keeps its panel visible. A key supplied through `defaultKey` or `selectedKey` can also select a disabled tab.

## tabIndex

Number. The selected tab normally gets `0` and all other tabs get `-1`. If a requested key is missing, the first enabled pair gets `0` after the group checks the DOM. When focus moves to a disabled tab, it gets `0` and the selected tab gets `-1`. Leaving the list restores the original Tab stop.

Leave this unset for the usual single stop in the Tab sequence. An explicit `tabIndex={-1}` removes a tab from that sequence but still allows programmatic focus.

## className

Defaults to `"react-tabs__tab"`. Accepts [strings, arrays or maps](../tabs/#classname). State classes are added separately.

## selectedClassName

String, defaults to `"react-tabs__tab--selected"`. Applied while selected. [selectedTabClassName](../tabs/#selectedtabclassname) on the group takes precedence.

## disabledClassName

String, defaults to `"react-tabs__tab--disabled"`. Applied while disabled. [disabledTabClassName](../tabs/#disabledtabclassname) on the group takes precedence.

## ref

A React 19 ref receives the `HTMLButtonElement`. Calling `focus()` on a focusable tab moves focus. To change the selected panel from your app, use [selectedKey](../tabs/#selectedkey).

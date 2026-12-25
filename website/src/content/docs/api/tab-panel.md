---
title: TabPanel
description: Pair content with a tab, control when it renders and make text panels reachable by keyboard.
---

`<TabPanel>` renders a `div` with `role="tabpanel"`. It forwards additional HTML attributes to the panel. Its exported props type is `TabPanelProps`.

```jsx
<TabPanel itemKey="draft" forceRender>
  <textarea aria-label="Draft" />
</TabPanel>
```

Here, switching tabs preserves the draft. The textarea is the first focusable element, so the panel itself can stay outside the Tab sequence.

## itemKey

**Required.** Give the panel the same `TabKey` as exactly one [Tab](../tab/#itemkey) in its group. The group supplies the panel's `id` and `aria-labelledby`. Panel order can differ from tab order.

## children

The panel element stays mounted when inactive. By default its children mount on selection and unmount on deselection. Keep the panel in the tree even when its content loads later.

## forceRender

Boolean, defaults to `false`. Set it to `true` to mount the children immediately and keep their state while hidden. When [forceRenderTabPanel](../tabs/#forcerendertabpanel) is enabled on the group, every panel keeps its children, even with `forceRender={false}`.

## hidden

The group sets the HTML `hidden` attribute on inactive panels, including those with `forceRender`. Passing `hidden` also hides the active panel. Apply layout styles only to visible panels, for example `.react-tabs__tab-panel:not([hidden])`. See [exit animations](../../migration/#account-for-hidden-panels-in-exit-animations).

## tabIndex

Number, omitted by default. If any panel starts with text or a heading, set `tabIndex={0}` on each panel. Tab then moves from the list to the start of the active content.

If every panel starts with a focusable control, omit this prop so Tab goes straight to the control.

## className

Defaults to `"react-tabs__tab-panel"`. Accepts the same [class name formats](../tabs/#classname) as `Tabs`.

## selectedClassName

String, defaults to `"react-tabs__tab-panel--selected"`. [selectedTabPanelClassName](../tabs/#selectedtabpanelclassname) on the group takes precedence.

## ref

A React 19 ref receives the `HTMLDivElement`, even when the panel's children are unmounted.

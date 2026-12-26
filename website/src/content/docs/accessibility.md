---
title: Accessibility
description: Name each tab list, plan the focus order and verify keyboard navigation in both directions.
---

A tab interface needs a name for each list, a label for each tab and a clear way to reach the active content. Start by trying the [color palettes](../) using only the keyboard.

## Name the list and its tabs

Give the list an `aria-labelledby` pointing to a visible heading, or set `aria-label` directly. Use a name that distinguishes it from other groups, such as “Account settings”. See [TabList](../api/tab-list/) for both patterns.

Use a short text label inside each tab. An icon-only tab needs an accessible name, such as the image's `alt` text. Place separate controls such as a close button outside the tab.

## Check the keyboard path

| Key                 | Expected behavior                                                                  |
| ------------------- | ---------------------------------------------------------------------------------- |
| Tab into the group  | Focus the selected tab, or the first enabled pair when a requested key is missing. |
| Right / Left        | Focus the next or previous tab in a horizontal LTR list.                          |
| Down / Up           | Focus the next or previous tab in a vertical list.                                |
| Home / End          | Focus the first or last tab in list order.                                        |
| Enter / Space       | Activate the focused tab unless it is disabled.                                    |
| Tab out of the list | Move to the next focusable element, usually the active panel or its first control. |
| Shift + Tab         | Move backward through the page's focus order.                                      |

Arrows wrap around. The other axis keeps its browser behavior. Moving to an enabled tab selects it. Moving to a [disabled tab](../examples/disabled/) lets keyboard users discover it while the current panel stays open. Use `aria-describedby` to explain why it is unavailable.

Disabled tabs never trigger [onSelect](../api/tabs/#onselect). Activating an already selected, enabled tab can still call it.

## Make the panel reachable

If any panel begins with a heading or text, put `tabIndex={0}` on each panel. If every panel begins with a focusable control, leave the panel out of the Tab sequence. Avoid adding `tabIndex={0}` to every tab. The group manages a single keyboard entry point.

The library links each tab and panel through `aria-controls` and `aria-labelledby`. Keep inactive panels hidden and preserve a visible `:focus-visible` outline, including on the selected tab.

## Vertical and right-to-left layouts

Set [orientation](../api/tabs/#orientation) on `Tabs` and match it in CSS. The group sets `aria-orientation` on the list.

- With `dir="rtl"` on the group or an ancestor, Left moves forward and Right moves backward in horizontal lists.
- Vertical lists always use Down to move forward and Up to move backward. Home and End still follow list order.

Try [right-to-left navigation](../examples/rtl/) or switch orientation in the [Classic preview](../styling/classic/).

## Test your implementation

1. Switch tabs with arrows. Check that the focus ring and selected state are distinguishable with and without forced colors.
2. Focus a disabled tab with an arrow key. Check that the focus ring moves, the selected panel stays visible and clicks, Enter and Space leave selection unchanged.
3. Press Tab from the list. Confirm you can reach the start of the active content and leave the group.
4. Check the list name, tab labels, selected state and panel name with your screen reader. Repeat for each nested group.

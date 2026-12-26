---
'react-tabs': major
---

Replace `disableUpDownKeys` and `disableLeftRightKeys` with `orientation` on `Tabs`. The default horizontal list uses Left and Right, leaving Up and Down available for scrolling. Use `orientation="vertical"` for Up and Down navigation. `TabList` sets `aria-orientation` automatically. Layout stays under your CSS control.

Replace `direction` with HTML `dir` or inherit direction from the page. Left and Right follow the group's rendered direction. RTL no longer reverses Up and Down.

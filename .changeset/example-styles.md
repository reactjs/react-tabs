---
'react-tabs': major
---

Removed `react-tabs/style/react-tabs.css`, `react-tabs/style/react-tabs.scss` and `react-tabs/style/react-tabs.less`. If you used one of these files, we recommend `react-tabs/style/classic.css` as the easiest replacement. Classic keeps the rounded tabs and thin divider from v6. All six optional stylesheets support horizontal and vertical tabs, RTL and keyboard focus. See the [migration guide](https://github.com/reactjs/react-tabs/blob/main/MIGRATION.md#replace-the-v6-stylesheet-imports).

Horizontal lists wrap by default. Set `data-overflow="scroll"` on `TabList` to keep tabs in one scrollable row with any of the six stylesheets.

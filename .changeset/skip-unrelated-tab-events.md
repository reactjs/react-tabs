---
'react-tabs': patch
---

Skip tab collection scans for clicks and key presses outside the group's tabs, and for keys that the group doesn't handle. Consumer event handlers still receive these events.

Tab keyboard shortcuts apply only when the tab itself has focus. Nested controls keep their native keyboard behavior. Clicks that bubble from a tab's children still select the tab.

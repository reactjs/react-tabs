---
'react-tabs': patch
---

Skip tab collection scans for clicks and key presses outside the group's tabs, and for keys that the group doesn't handle. Consumer event handlers still receive these events.

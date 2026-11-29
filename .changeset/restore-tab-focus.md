---
'react-tabs': patch
---

Restore keyboard focus to the replacement when a focused tab is removed and selection changes. `defaultFocus` now waits for a selected tab to become available, including when an invalid default key falls back to the first enabled tab.

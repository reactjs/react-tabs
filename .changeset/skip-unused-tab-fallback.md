---
'react-tabs': patch
---

Avoid extra renders when mounting or selecting a tab with a matching panel, or when another tab becomes disabled. Skip rescanning the group when only panel content changes.

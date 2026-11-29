---
'react-tabs': patch
---

`Tabs` now calls the provided `onClick` and `onKeyDown` handlers before its own handlers. Calling `event.preventDefault()` skips the built-in tab handling for that event.

---
'react-tabs': patch
---

Use the standard `KeyboardEvent.key` value for tab navigation and activation, including when a key has been remapped.

This removes the fallback for legacy browsers that only report `keyCode`. All [supported browsers](https://reactcommunity.org/react-tabs/docs/guides/compatibility/#browsers) already support [`KeyboardEvent.key`](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/key#browser_compatibility).

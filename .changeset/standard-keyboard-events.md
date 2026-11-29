---
'react-tabs': patch
---

Use the standard `KeyboardEvent.key` value for tab navigation and activation, including when a key has been remapped.

This removes the fallback for legacy browsers that only report `keyCode`. Every browser version listed in the README’s compatibility table already supports `KeyboardEvent.key`, so the documented browser support stays the same. [Browser compatibility for `KeyboardEvent.key`](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/key#browser_compatibility)

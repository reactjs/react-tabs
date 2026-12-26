---
'react-tabs': patch
_:
  author: Shiva903-hue
---

Keep the default base class on `Tabs`, `TabList`, `Tab` and `TabPanel` when `className` is `null`. Pass `className=""` to remove it. Adapted from [#599](https://github.com/reactjs/react-tabs/pull/599).

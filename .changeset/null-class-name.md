---
'react-tabs': patch
---

Keep the default base class on `Tabs`, `TabList`, `Tab` and `TabPanel` when `className` is `null`. Pass `className=""` to remove it. Thanks to [@Shiva903-hue](https://github.com/Shiva903-hue) for [#599](https://github.com/reactjs/react-tabs/pull/599).

---
'react-tabs': major
---

`TabList` now renders a `div` and `Tab` renders a `button` with `type="button"`. Update element selectors, typed refs and custom styles. Move links and other controls outside the tab. Enter and Space now trigger a native click, so `onClick` runs and `onSelect` receives a click event for these keys.

TypeScript now checks the HTML props of all four components against their rendered elements. For example, pass `disabled` to `Tab` instead of `TabPanel`.

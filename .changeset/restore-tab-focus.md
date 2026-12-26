---
'react-tabs': major
---

Remove the `environment` prop from `Tabs`. The group now uses its root element's document and window automatically, including inside iframes.

Keyboard focus follows selection when the focused tab is removed or loses its `tabIndex` during a controlled update. `defaultFocus` waits for a selected tab to become available, including when an invalid default key falls back to the first enabled tab.

When a controlled selection commits asynchronously, the selected tab receives focus unless the user has moved focus elsewhere, including back to the parent page.

Pointer clicks now focus the selected tab without requesting a visible focus ring. Keyboard navigation keeps its focus indicator.

---
'react-tabs': patch
---

Mark the `react-tabs` entry point with `'use client'` so React Server Components can import it directly. Put event handlers such as `onSelect` in a Client Component.

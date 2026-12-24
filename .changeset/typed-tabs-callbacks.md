---
'react-tabs': major
---

Build `react-tabs` with TypeScript and generate its declarations from source.

Import `TabsOnSelect` and `TabEvent` from `react-tabs` to type selection handlers and their React events. Uncontrolled groups accept an explicit `onSelect={undefined}` with `exactOptionalPropertyTypes` enabled.

The callback types now match their runtime values. For user interactions, `onSelect` receives a React mouse or keyboard event. Use `event.nativeEvent` for the underlying DOM event. Automatic recovery in an uncontrolled group reports an undefined event.

Replace `domRef` on `Tabs` with `ref`. All four components accept object refs and callback refs for their DOM elements, including React 19 callback cleanup.

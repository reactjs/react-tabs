---
title: Compatibility
description: Choose a react-tabs version for your React app and check browser, build and server requirements.
---

## React versions

| react-tabs | React           |
| ---------- | --------------- |
| v7         | 19              |
| v6.1       | 18 or 19        |
| v5.2       | 18              |
| v4.3       | 16.8 through 18 |

v7 includes TypeScript declarations. Use `@types/react@19` and, if you use React DOM, `@types/react-dom@19`. See the [migration guide](../../migration/#upgrade-to-react-19) for upgrade steps.

If your app uses React 18, install `react-tabs@6`. The [v6 README](https://github.com/reactjs/react-tabs/blob/6.x/README.md) and [source](https://github.com/reactjs/react-tabs/tree/6.x/src) live on the `6.x` branch.

## Browsers

React Tabs targets the current and previous stable releases of Chrome, Edge, Firefox and Safari on desktop, Chrome on Android and Safari on iOS. It also supports Firefox ESR.

### JavaScript requirements

v7 ships ES2020 JavaScript as native ES modules. These are the earliest browser versions that can parse both [optional chaining](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Optional_chaining#browser_compatibility) and [nullish coalescing](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing#browser_compatibility) in the published code.

| Browser                       | Earliest version that parses the syntax |
| ----------------------------- | --------------------------------------: |
| Chrome on desktop and Android |                                      80 |
| Edge                          |                                      80 |
| Firefox                       |                                      74 |
| Safari on macOS               |                                    13.1 |
| Safari on iOS                 |                                    13.4 |

This table covers syntax only. Your React renderer and application build can require newer browsers. The library uses [`Element.closest()`](https://developer.mozilla.org/en-US/docs/Web/API/Element/closest) for navigation and [`MutationObserver`](https://developer.mozilla.org/en-US/docs/Web/API/MutationObserver) to track changes to the tabs and panels.

Your build tool needs to resolve the `react` and `clsx` imports and handle `process.env.NODE_ENV`. If you target older syntax, [include react-tabs in transpilation](../../migration/#switch-to-the-esm-package-entry-point).

### CSS requirements

The [optional example stylesheets](../../styling/#choose-an-example) use newer features including `@layer`, `:has()` and `light-dark()`. If you need a different browser range, [write your own styles](../../styling/#start-with-your-own-css).

## Server-side rendering

Use the latest patch of Node.js 22.x, 24.x or 26.x. Import the package with `import`. CommonJS servers can use `require('react-tabs')` on Node.js 22.12 or later with [synchronous ES module support](https://nodejs.org/api/modules.html#loading-ecmascript-modules-using-require), or load it with dynamic `import()`.

See [server rendering](../server-rendering/) for hydration and React Server Components.

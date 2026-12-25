# react-tabs [![npm version](https://img.shields.io/npm/v/react-tabs.svg)](https://www.npmjs.com/package/react-tabs) [![Coverage Status](https://coveralls.io/repos/github/reactjs/react-tabs/badge.svg?branch=main)](https://coveralls.io/github/reactjs/react-tabs?branch=main)

An accessible and easy tab component for ReactJS.

https://reactcommunity.org/react-tabs/

> `react-tabs` v7 requires React 19. If your app uses React 18, stay on `react-tabs@6` until you upgrade.

<ins><blockquote class="rich-diff-level-zero"> <p class="rich-diff-level-one">react-tabs was tested on real mobile devices and browsers with<br>
<img src="./examples/src/images/Browserstack-logo.svg" height="50" alt="Browserstack">

</p> </blockquote></ins>

## Installing

```bash
yarn add react-tabs
```

or

```bash
npm install --save react-tabs
```

## Compatibility (December 2026)

| react-tabs | Compatible React versions |
| ---------- | ------------------------- |
| v7         | 19                        |
| v6.1       | 18 or 19                  |
| v5.2       | 18                        |
| v4.3       | 16.8 through 18           |

For TypeScript projects using v7, install `@types/react@19`. See the [v7 migration guide](https://github.com/reactjs/react-tabs/blob/main/MIGRATION.md#upgrade-to-react-19).

### Browsers

`react-tabs` targets the current and previous stable releases of Chrome, Edge, Firefox, and Safari on desktop, Chrome on Android, and Safari on iOS. Firefox ESR is also supported.

The npm package ships ES2020 JavaScript as native ESM. The table shows the earliest versions that can parse the optional chaining (`?.`) and nullish coalescing (`??`) used in the published code. [Optional chaining support](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Optional_chaining#browser_compatibility) · [Nullish coalescing support](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing#browser_compatibility)

| Browser                       | Earliest version that parses the published syntax | Released                                                                                                       |
| ----------------------------- | ------------------------------------------------: | -------------------------------------------------------------------------------------------------------------- |
| Chrome on desktop and Android |                                                80 | [February 2020](https://chromereleases.googleblog.com/2020/02/stable-channel-update-for-desktop.html)          |
| Edge                          |                                                80 | [February 2020](https://learn.microsoft.com/en-us/deployedge/microsoft-edge-relnotes-security#february-7-2020) |
| Firefox                       |                                                74 | [March 2020](https://www.firefox.com/en-US/firefox/74.0/releasenotes/)                                         |
| Safari on macOS               |                                              13.1 | [March 2020](https://developer.apple.com/documentation/safari-release-notes)                                   |
| Safari on iOS                 |                                              13.4 | [March 2020](https://support.apple.com/en-ca/103828)                                                           |

These browser versions are roughly seven years old as of December 2026.

The library also uses `Element.closest()` for tab navigation and `MutationObserver` to track changes to tabs and panels. Both are available in the versions above. [Element.closest() support](https://developer.mozilla.org/en-US/docs/Web/API/Element/closest#browser_compatibility) · [MutationObserver support](https://developer.mozilla.org/en-US/docs/Web/API/MutationObserver#browser_compatibility)

These versions describe the JavaScript requirements. The optional [example stylesheets](#styling) use newer CSS features including `@layer`, `:has()` and `light-dark()`. Your React renderer and application build can also set a higher minimum. A browser build tool needs to resolve the package's React and `clsx` imports and handle `process.env.NODE_ENV`.

### Server-side rendering

Use the latest patch of Node.js **22.x**, **24.x**, or **26.x**. These are the supported [Node.js LTS release lines](https://nodejs.org/en/about/previous-releases) as of December 2026.

Load the package with `import`. CommonJS servers can use `require('react-tabs')` on Node.js 22.12 and later, which can load [synchronous ES modules](https://nodejs.org/api/modules.html#loading-ecmascript-modules-using-require).

In frameworks with React Server Components, such as the Next.js App Router, you can import `react-tabs` from a Server Component. Define event handlers such as `onSelect` in a Client Component that renders the tabs.

## Basic Example

`react-tabs` ships as native ESM and loads no CSS. Use your own styles or try an [example stylesheet](#styling). See the [migration guide](https://github.com/reactjs/react-tabs/blob/main/MIGRATION.md#switch-to-the-esm-package-entry-point) for CommonJS consumers.

```js
import { Tab, Tabs, TabList, TabPanel } from 'react-tabs';

export default () => (
  <Tabs defaultKey="overview">
    <TabList aria-label="Project information">
      <Tab itemKey="overview">Overview</Tab>
      <Tab itemKey="details">Details</Tab>
    </TabList>

    <TabPanel itemKey="overview" tabIndex={0}>
      <h2>Any content 1</h2>
    </TabPanel>
    <TabPanel itemKey="details" tabIndex={0}>
      <h2>Any content 2</h2>
    </TabPanel>
  </Tabs>
);
```

## API

## Components

Each group uses one `TabList`. Every `Tab` in the list needs a `TabPanel` with the same `itemKey`. Panels can render in a different order from the tabs. Keep both elements inside the same `Tabs` group in the DOM, even when using portals.

All four components accept an object or callback `ref` for their DOM element.

| Component | Element | TypeScript ref target |
| --- | --- | --- |
| `Tabs` | `div` | `HTMLDivElement` |
| `TabList` | `ul` | `HTMLUListElement` |
| `Tab` | `li` | `HTMLLIElement` |
| `TabPanel` | `div` | `HTMLDivElement` |

### &lt;Tabs /&gt;

If you specify additional props on the `<Tabs />` component they will be forwarded to the rendered `<div />`.

`onClick` and `onKeyDown` run before the built-in tab handlers. Call `event.preventDefault()` to skip the built-in handling for that event.

When you render a group inside an iframe, `Tabs` uses the document and window that contain its root element. This also works when you portal the whole group into the iframe.

#### className: `string | Array<string> | { [string]: boolean }`

> default: `"react-tabs"`

Provide a custom class name for the outer `<div />` of the tabs.

> You can also supply an array of class names or an object where the class names are the key and the value is a boolean indicating if the name should be added. See the docs of [classnames](https://github.com/JedWatson/classnames#usage) on how to supply different class names.

#### defaultFocus: `boolean`

> default: `false`

If set to `true` the tabs will be focused on initial render. This allows immediate use of keyboard keys to switch tabs after the first render.

#### defaultKey: `TabKey`

Required in uncontrolled mode. Set `defaultKey` to the `itemKey` of the tab you want to open first. A matching key lets the server render the selected tab and its panel before JavaScript runs. In controlled mode, use `selectedKey` instead.

#### dir: `"ltr" | "rtl" | "auto"`

Sets the HTML text direction of the group, including its panels. Omit `dir` to inherit the page direction. Left and Right follow the group's rendered direction, including CSS overrides.

#### disabledTabClassName: `string`

> default: `"react-tabs__tab--disabled"`

Provide a custom class name for disabled tabs.

> This option can also be set directly at the `<Tab />` component.

#### focusTabOnClick: `boolean`

> default: `true`

By default the tab that is clicked will also be focused in the DOM. If set to `false` the tab will not be focused anymore.

> Be aware that keyboard navigation will not work after click if set to false. Though one can still focus the tabs by pressing `tab` and then keyboard navigation will work.

#### forceRenderTabPanel: `boolean`

> default: `false`

Panel elements stay mounted. By default only the selected panel renders its contents. Set this to `true` to keep all panel contents mounted, including in hidden panels.

> This can also be enabled for each individual `<TabPanel />` component with its prop `forceRender`.

#### onSelect: `(nextKey: TabKey, previousKey: TabKey, event: TabEvent | undefined) => boolean | void`

Called before a mouse or keyboard selection, including when a user activates the current tab. Return `false` to cancel the selection. The event is a React mouse or keyboard event.

For TypeScript, import `TabsOnSelect` from `react-tabs` to type the entire callback. Use `TabEvent` for the event from a user interaction. The callback's third argument can also be `undefined` during automatic selection.

If an uncontrolled group loses the selected pair or the initial `defaultKey` has no matching pair, the first enabled tab with a matching panel becomes selected. The callback fires once after that selection is applied, with `event` set to `undefined`. The return value has no effect on automatic recovery. If no replacement is available, the group waits until one appears.

#### orientation: `"horizontal" | "vertical"`

> default: `"horizontal"`

Choose the orientation that matches your CSS layout. `<Tabs>` sets `aria-orientation` on its `<TabList>` and handles the corresponding arrow keys. The [example stylesheets](#styling) follow this setting automatically.

- Horizontal lists use Left and Right. In RTL, Left selects the next tab. Up and Down remain available for scrolling.
- Vertical lists use Down for the next tab and Up for the previous tab, including in RTL. Left and Right keep their native behavior.

Both orientations skip disabled tabs and wrap at the ends. Home and End select the first and last enabled tabs.

#### selectedKey: `TabKey`

Required in controlled mode along with `onSelect`. Set this to the key of the selected tab. If the key has no matching pair, the group shows no selection and gives the first enabled pair the default keyboard entry point.

#### selectedTabClassName: `string`

> default: `"react-tabs__tab--selected"`

Provide a custom class name for the active tab.

> This option can also be set directly at the `<Tab />` component.

#### selectedTabPanelClassName: `string`

> default: `"react-tabs__tab-panel--selected"`

Provide a custom class name for the active tab panel.

> This option can also be set directly at the `<TabPanel />` component.

### &lt;TabList /&gt;

Additional props on `<TabList />` are forwarded to the rendered `<ul />`. Set `orientation` on `<Tabs>` to control the list's `aria-orientation`.

Give each tab list an accessible name. If a visible heading names the group, reference its `id` with `<TabList aria-labelledby="account-heading">`. Otherwise, use a short label such as `<TabList aria-label="Account settings">`.

#### className: `string | Array<string> | { [string]: boolean }`

> default: `"react-tabs__tab-list"`

Provide a custom class name for the `<ul />`.

> You can also supply an array of class names or an object where the class names are the key and the value is a boolean indicating if the name should be added. See the docs of [classnames](https://github.com/JedWatson/classnames#usage) on how to supply different class names.

### &lt;Tab /&gt;

If you specify additional props on the `<Tab />` component they will be forwarded to the rendered `<li />`.

#### itemKey: `TabKey`

Required. Use a nonempty string or finite number that identifies this tab within its group. Give the corresponding panel the same key. For dynamic lists, keep the key attached to the item when it moves. The number `1` and the string `'1'` are distinct keys.

#### className: `string | Array<string> | { [string]: boolean }`

> default: `"react-tabs__tab"`

Provide a custom class name for the `<li />`.

> You can also supply an array of class names or an object where the class names are the key and the value is a boolean indicating if the name should be added. See the docs of [classnames](https://github.com/JedWatson/classnames#usage) on how to supply different class names.

#### disabled: `boolean`

> default: `false`

Disable this tab which will make it not do anything when clicked. Also a disabled class name will be added (see `disabledClassName`)

#### disabledClassName: `string`

> default: `"react-tabs__tab--disabled"`

Provide a custom class name for disabled tabs.

> This option can also be set for all `<Tab />` components with the prop `disabledTabClassName` on `<Tabs />`.

#### selectedClassName: `string`

> default: `"react-tabs__tab--selected"`

Provide a custom class name for the active tab.

> This option can also be set for all `<Tab />` components with the prop `selectedTabClassName` on `<Tabs />`.

#### tabIndex: `number`

> default: `0` for the selected tab. If there is no selection, the first enabled tab with a matching panel gets `0`. Other tabs omit the attribute.

Overrides the tab's position in the keyboard tab order. Use `tabIndex={0}` to include a tab in the tab order or `tabIndex={-1}` to leave it out while keeping it programmatically focusable.

### &lt;TabPanel /&gt;

If you specify additional props on the `<TabPanel />` component they will be forwarded to the rendered `<div />`.

Inactive panels get the HTML `hidden` attribute and stay hidden without CSS. See the [migration guide](https://github.com/reactjs/react-tabs/blob/main/MIGRATION.md#account-for-hidden-panels-in-exit-animations) if you animate panels when they become inactive.

#### itemKey: `TabKey`

Required. Use the same key as exactly one `Tab` in the same group. Keep the panel element mounted when its contents load on demand so the tab's ARIA link has a target.

#### className: `string | Array<string> | { [string]: boolean }`

> default: `"react-tabs__tab-panel"`

Provide a custom class name for the `<div />` containing the tab content.

> You can also supply an array of class names or an object where the class names are the key and the value is a boolean indicating if the name should be added. See the docs of [classnames](https://github.com/JedWatson/classnames#usage) on how to supply different class names.

#### forceRender: `boolean`

> default: `false`

By default the panel renders its contents when selected. Set this to `true` to keep the contents mounted while inactive.

> This can also be enabled for all `<TabPanel />` components with the prop `forceRenderTabPanel` on `<Tabs />`.

#### selectedClassName: `string`

> default: `"react-tabs__tab-panel--selected"`

Provide a custom class name for the active tab panel.

> This option can also be set for all `<TabPanel />` components with the prop `selectedTabPanelClassName` on `<Tabs />`.

#### tabIndex: `number`

By default, the panel itself is outside the tab order. If any panel starts with non-focusable content such as a heading or paragraph, set `tabIndex={0}` on every panel in the group. Pressing Tab from the tab list then focuses the active panel, even if a link appears later in the content.

If every panel starts with a focusable element, omit `tabIndex` so Tab goes straight to that element.

## Controlled vs Uncontrolled mode

### Uncontrolled mode

Set `defaultKey` to the initial selection. The group manages selection after that. You can listen for changes with `onSelect`. See the [basic example](#basic-example).

### Controlled mode

Set `selectedKey` and update it from `onSelect`. Use controlled mode when other parts of your app need to set the selection, such as routing or removing the currently selected item.

In TypeScript, use `useState<TabKey>` so the setter accepts both string and numeric keys. In JavaScript, omit the `type TabKey` import and the `<TabKey>` annotation.

```tsx
import { useState } from 'react';
import { Tab, TabList, TabPanel, Tabs, type TabKey } from 'react-tabs';

function AccountTabs() {
  const [selectedKey, setSelectedKey] = useState<TabKey>('overview');

  return (
    <Tabs selectedKey={selectedKey} onSelect={setSelectedKey}>
      <TabList aria-label="Account settings">
        <Tab itemKey="overview">Overview</Tab>
        <Tab itemKey="billing">Billing</Tab>
      </TabList>
      <TabPanel itemKey="overview" tabIndex={0}>Account overview</TabPanel>
      <TabPanel itemKey="billing" tabIndex={0}>Billing settings</TabPanel>
    </Tabs>
  );
}
```

## Styling

Start with your own CSS. The components expose class names and ARIA attributes for styling. For example, target `.react-tabs__tab[aria-selected="true"]` for the selected tab and `.react-tabs__tab:focus-visible` for keyboard focus. Keep focus visible even when the tab is selected.

### Optional example stylesheets

For a quick start, import **one** example in your app's entry point. Each uses the default class names and applies to all matching groups.

```js
import 'react-tabs/style/underline.css';
```

**Upgrading from v6?** We recommend [Classic](https://github.com/reactjs/react-tabs/blob/main/MIGRATION.md#replace-the-v6-stylesheet-imports) as the easiest replacement for the bundled stylesheet. Change your import to `react-tabs/style/classic.css` to keep the familiar rounded tabs and thin divider.

| Stylesheet                           | Selected tab                                      |
| ------------------------------------ | ------------------------------------------------- |
| [underline.css](style/underline.css) | A line below the tab or alongside a vertical list |
| [segmented.css](style/segmented.css) | A raised segment on a shared background           |
| [pills.css](style/pills.css)         | A filled pill                                     |
| [classic.css](style/classic.css)     | A rounded tab that opens into the panel, like v6  |
| [connected.css](style/connected.css) | A tab joined to the bordered panel                |
| [soft.css](style/soft.css)           | A tinted background and a dot                     |

All examples support horizontal and vertical tabs, RTL and keyboard focus. Horizontal tabs wrap when space runs out. For vertical layout, use `<Tabs orientation="vertical">` with `<TabList>` and the panels as direct children. The list moves to the right in RTL.

Each stylesheet imports [shared CSS](style/_base.css). Override its custom properties on the group to adjust colors and spacing. Colors follow the inherited `color-scheme`. This example gives Underline a teal accent in both light and dark mode.

```css
.react-tabs {
  color-scheme: light dark;
  --react-tabs-accent: light-dark(#00786a, #5addc4);
  --react-tabs-padding: 0.75rem;
}
```

The examples use the `react-tabs` cascade layer so ordinary unlayered CSS can override them. If you copy an example, copy `_base.css` alongside it. Changes that break the documented class names are semver major changes.

### Custom Components

Render the built-in component in your wrapper, forwarding `itemKey` and the other public props your wrapper accepts.

```tsx
import { Tab } from 'react-tabs';
import type { TabProps } from 'react-tabs';

function CustomTab({ children, ...props }: TabProps) {
  return (
    <Tab {...props}>
      <strong>{children}</strong>
    </Tab>
  );
}
```

## Contributing

Include a [changeset](.changeset/README.md) with changes that should ship in a new release.

## License

MIT

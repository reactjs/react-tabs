# Migration guide

## v6 to v7

### Upgrade to React 19

**What changed**

v6 supports React 18 and 19. v7 requires React 19. Its generated TypeScript declarations use React 19 types.

**How to migrate**

Upgrade `react` and `react-dom` together to matching 19.x versions. In TypeScript projects, also upgrade `@types/react` and `@types/react-dom` to 19.x. JavaScript projects do not need to install the type packages.

If your app still uses React 18, keep `react-tabs@6` until you can upgrade React.

### Match each tab and panel with `itemKey`

**What changed**

v6 matched tabs and panels by render order. v7 matches them by an explicit `itemKey`, so panels can render in a different order from their tabs.

**How to migrate**

Give each `<Tab>` and its `<TabPanel>` the same `itemKey`. Use a unique key per pair within the group. Old indexes work as numeric keys for a fixed list. For a dynamic list, use a stable item ID so the key stays with the item through reordering or removal.

```tsx
import { Tab, TabList, TabPanel, Tabs } from 'react-tabs';

function AccountTabs() {
  return (
    <Tabs defaultKey={0}>
      <TabList aria-label="Account settings">
        <Tab itemKey={0}>Overview</Tab>
        <Tab itemKey={1}>Billing</Tab>
      </TabList>
      <TabPanel itemKey={0} tabIndex={0}>Account overview</TabPanel>
      <TabPanel itemKey={1} tabIndex={0}>Billing settings</TabPanel>
    </Tabs>
  );
}
```

Keys can be nonempty strings or finite numbers. Match the type on both sides, since `1` and `'1'` are different keys.

### Keep each panel mounted inside its group

**What changed**

In v6, a tab without a panel could still trigger `onSelect` despite a development warning. v7 checks the rendered DOM for a matching pair before activating a tab. Clicks and keyboard navigation skip unpaired tabs, even in controlled mode.

**How to migrate**

Use one `<TabList>` per `<Tabs>` group and put every `<Tab>` inside that list. Render exactly one matching `<TabPanel>` for each tab. If you load content on demand, move the condition inside the panel.

```diff
- {billing && <TabPanel itemKey="billing" tabIndex={0}>{billing}</TabPanel>}
+ <TabPanel itemKey="billing" tabIndex={0}>{billing ?? 'Loading…'}</TabPanel>
```

Keep the list, tabs and panels under the same `<Tabs>` element in the DOM. A portal that renders the panel outside the group breaks the pairing, even when the panel receives React context. If you need a portal, keep the panel in place and portal only its contents. With `forceRender` or `forceRenderTabPanel`, manage the visibility of those contents yourself because the panel's `hidden` attribute only affects its DOM descendants.

### Account for hidden panels in exit animations

**What changed**

In v6, CSS controlled whether an inactive panel was visible. Inactive panels now get the HTML `hidden` attribute as soon as selection changes, even with `forceRender` or `forceRenderTabPanel`. The default stylesheet no longer sets panel visibility.

**How to migrate**

Check custom panel styles that set `display` so they respect `[hidden]`. For example, apply `display: grid` only to `.my-panel:not([hidden])`.

If you animate an outgoing panel, keep `forceRender` or `forceRenderTabPanel` enabled for its contents and override `display` on that panel's `[hidden]` element only while its exit animation runs. Mark the outgoing panel `inert` during that interval to keep it out of keyboard navigation and the accessibility tree. Remove the display override when the animation ends.

### Replace `defaultIndex` with `defaultKey`

**What changed**

In v6, uncontrolled tabs used `defaultIndex` and selected the first tab when it was omitted. In v7, they require an explicit `defaultKey`.

The server can render the selected tab and its panel from a matching key. Finding the first enabled tab with a matching panel requires inspecting the DOM, so that fallback runs only on the client after mount.

**How to migrate**

Set `defaultKey` to the `itemKey` of the tab you want to open first. Add it even if you previously omitted `defaultIndex`.

```diff
- <Tabs defaultIndex={1}>
+ <Tabs defaultKey={1}>
```

### Replace `selectedIndex` with `selectedKey`

**What changed**

In v6, `selectedIndex` identified the controlled selection by position. In v7, `selectedKey` identifies it by `itemKey`.

**How to migrate**

Store the active `itemKey` in state, pass it as `selectedKey`, and update it in `onSelect`. If you remove the selected tab, set a replacement key yourself. The group shows no selection while the key is missing.

```diff
- <Tabs selectedIndex={activeIndex} onSelect={setActiveIndex}>
+ <Tabs selectedKey={activeKey} onSelect={setActiveKey}>
```

In TypeScript, use `useState<TabKey>` when passing the setter directly to `onSelect`. TypeScript infers a string key from `useState('billing')`, while `onSelect` can also supply numbers.

```tsx
import { useState } from 'react';
import { Tab, TabList, TabPanel, Tabs, type TabKey } from 'react-tabs';

type Section = { id: string; label: string; content?: string };

function SettingsTabs({ sections }: { sections: Section[] }) {
  const [activeKey, setActiveKey] = useState<TabKey>('billing');

  return (
    <Tabs selectedKey={activeKey} onSelect={setActiveKey}>
      <TabList aria-label="Settings">
        {sections.map(({ id, label }) => (
          <Tab key={id} itemKey={id}>
            {label}
          </Tab>
        ))}
      </TabList>
      {sections.map(({ id, content }) => (
        <TabPanel key={id} itemKey={id} tabIndex={0}>
          {content ?? 'Loading…'}
        </TabPanel>
      ))}
    </Tabs>
  );
}
```

When mapping a list, pass the stable ID twice. React uses `key` to preserve each element's identity when the list changes. `react-tabs` uses `itemKey` to pair tabs with panels and track selection.

### Check selection props and wrapper defaults

**What changed**

v7 throws during rendering for invalid selection props, including in production. In v6, several of these checks ran only in development.

**How to migrate**

- Remove `defaultIndex` and `selectedIndex` from JSX and wrapper defaults. Removed props can reach the root `<div>` and trigger React warnings.
- Supply exactly one of `defaultKey` or `selectedKey`. Use a nonempty string or finite number for that key and for every `itemKey`. Values such as `null`, `''`, `NaN` and `Infinity` are invalid.
- Pass a function for `onSelect` in controlled mode. In uncontrolled mode, omit the handler or pass a function.
- Keep the group controlled or uncontrolled for its lifetime. If the selection comes from an API, wait for a valid key before mounting or start with a controlled key.

Duplicate `itemKey` values among tabs or among panels, missing matches and misplaced tabs produce development warnings. In production, the group still skips invalid pairs. Multiple tab lists in one group prevent all tabs in that group from activating.

### Use keys in `onSelect`

**What changed**

The first two `onSelect` arguments changed from the next and previous numeric indexes to the next and previous `itemKey` values.

**How to migrate**

Update handlers that use the arguments as array indexes. For example, replace `tabs[nextIndex]` with `tabs.find((tab) => tab.id === nextKey)` if you use each item's `id` as its `itemKey`. Import `TabKey` from `react-tabs` for explicit TypeScript annotations.

### Use `nativeEvent` when you need a DOM event

**What changed**

v6 declared the `onSelect` event as a DOM `Event`. v7 types user interactions as the React mouse or keyboard events the callback receives at runtime.

**How to migrate**

Let TypeScript infer the event type in your handler. If a helper expects a DOM `Event`, guard against `undefined` and pass `event.nativeEvent`.

### Handle automatic selection on mount and removal

**What changed**

In v6, removing a tab could shift the selection to another item at the same index. In v7, removing another tab preserves the selected key. If the selected pair disappears or the initial `defaultKey` has no matching pair, an uncontrolled group selects the first enabled pair in tab order. If none is available, it waits until one appears.

The group reports an automatic replacement with `undefined` as the event, even before the first user interaction. For example, if `defaultKey="billing"` and only Overview is available on mount, the group calls `onSelect('overview', 'billing', undefined)` after selecting Overview.

**How to migrate**

Check that the event exists before reading it or recording a user interaction. Returning `false` cancels mouse and keyboard selections. It cannot undo an automatic replacement.

If Billing loads later, the uncontrolled group stays on Overview. Changing `defaultKey` after mount also leaves the selection unchanged. To wait for Billing, use [controlled selection](#replace-selectedindex-with-selectedkey) as in the example above. With `selectedKey="billing"`, the group shows no selection until the pair appears or you choose another key.

### Update list and tab markup

**What changed**

`TabList` now renders a `div` instead of a `ul`. Each `Tab` renders a `button` instead of an `li`. Its type is always `button`, so activating a tab inside a form won't submit it. The ARIA roles and default classes stay the same.

**How to migrate**

- Replace selectors such as `ul.react-tabs__tab-list > li` with `.react-tabs__tab-list > .react-tabs__tab` or `[role="tablist"] > [role="tab"]`.
- Update typed refs and event handlers from `HTMLUListElement` to `HTMLDivElement` for `TabList` and from `HTMLLIElement` to `HTMLButtonElement` for `Tab`.
- TypeScript now checks HTML props against each component's rendered element. Remove invalid props such as `href` on `Tabs` or `disabled` on `TabPanel`. To disable a tab, pass `disabled` to `Tab`.
- Keep tab labels to text, icons and other non-interactive inline content. Move links and controls such as a close button outside `Tab`. Nested buttons can cause hydration errors.
- Check global `button` rules in your app. The v7 example styles reset browser button styles. If you write your own CSS, you can start with this reset and keep the keyboard focus outline.

```css
.react-tabs__tab {
  appearance: none;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  text-align: inherit;
  padding: 0;
}
```

### Review click and keyboard handlers

**What changed**

v6 overwrote `onClick` and `onKeyDown` props on `<Tabs>`. In v7, those handlers run before the built-in handlers for events that reach the group, including events from panel content.

Enter and Space now activate the focused button through a native click. This runs `onClick` and gives `onSelect` a React `click` event. Arrow keys, Home and End still give it a `keydown` event.

**How to migrate**

Check for duplicate work if you already handle selection in `onSelect`. Avoid assuming that a `click` came from a pointer. Calling `event.preventDefault()` in a tab or group click handler skips selection for that click. To cancel a keyboard shortcut, call it in `onKeyDown`.

### Replace the arrow-key flags with `orientation`

**What changed**

In v6, all four arrows changed tabs by default. In v7, horizontal lists use Left and Right, leaving Up and Down available for scrolling. Vertical lists use Up and Down. Home and End work in both orientations.

**How to migrate**

| v6 props on `<Tabs>` | v7 |
| --- | --- |
| Neither flag | Choose the orientation that matches your layout. The default is horizontal. |
| `disableUpDownKeys` | Remove the flag. Horizontal is the default. |
| `disableLeftRightKeys` | Use `orientation="vertical"`. |
| Both flags enabled | There is no built-in mode that disables all arrow navigation. Choose an orientation or handle the keys in your custom tabs. |

Set `orientation` on `<Tabs>`. It controls keyboard navigation and sets `aria-orientation` on `<TabList>`, overriding any value passed directly to the list. The [example stylesheets](README.md#styling) use this attribute for layout. If you write your own CSS, make sure the layout matches the orientation.

```diff
- <Tabs defaultIndex={0} disableLeftRightKeys>
-   <TabList aria-label="Settings" aria-orientation="vertical">
+ <Tabs defaultKey={0} orientation="vertical">
+   <TabList aria-label="Settings">
```

Remove both flags from JSX and from any props you spread onto `<Tabs>`. If you set `orientation`, use `"horizontal"` or `"vertical"`.

### Replace `direction` with HTML `dir`

**What changed**

In v6, arrow navigation used the `direction` prop and defaulted to LTR. In v7, Left and Right follow the group's rendered direction, including inherited HTML and CSS direction. Down always selects the next tab in a vertical list and Up selects the previous one, even in RTL.

**How to migrate**

Remove `direction` from `<Tabs>` and wrapper defaults.

- Omit `dir` to follow the page direction.
- Replace `direction="rtl"` with `dir="rtl"` to set RTL explicitly.
- Use `dir="ltr"` to keep a group left-to-right on an RTL page. Check for CSS `direction` rules that override `dir`.

The HTML `dir` attribute also affects layout and text inside panels. If the tabs run right-to-left but a panel contains left-to-right text, set `dir="ltr"` on that `<TabPanel>`.

### Account for focus on disabled tabs

**What changed**

In v6, arrow keys, Home and End skipped disabled tabs. In v7, they can focus a disabled tab so keyboard users can discover it. The selected tab and visible panel stay the same. Clicks, Enter and Space cannot activate a disabled tab.

**How to migrate**

Update keyboard tests to expect one arrow press per tab, including disabled tabs. Style keyboard focus with `:focus-visible`. If you use `[tabindex="0"]` to style selection, switch to `[aria-selected="true"]` because the Tab stop now follows focus onto a disabled tab.

### Update DOM selectors and keyboard tests

**What changed**

Generated tab and panel IDs now include the encoded item key in place of the tab's position. The internal `data-rttab` attribute now contains the serialized key. Keyboard shortcuts read the logical `event.key` value. A synthetic event with only `code` no longer activates a shortcut.

**How to migrate**

Query tabs and panels by role and accessible name. To test their association, compare the tab's `aria-controls` with the panel's actual `id`. Avoid hard-coding generated IDs or `data-rttab` values in tests and styles.

```diff
- const tab = document.querySelector('[data-rttab="true"]');
- fireEvent.keyDown(tab, { code: 'ArrowRight' });
+ const tab = screen.getByRole('tab', { name: 'Overview' });
+ fireEvent.keyDown(tab, { key: 'ArrowRight' });
```

To test Enter or Space, focus the tab and use `await userEvent.keyboard('[Enter]')` or `await userEvent.keyboard('[Space]')`. Dispatching a synthetic `keydown` alone does not generate a native button click.

### Pass a number for the HTML `tabindex` attribute

**What changed**

`Tab`'s `tabIndex` prop changed from a string in v6 to a number in v7. It sets the HTML `tabindex` attribute, which controls keyboard tab order.

**How to migrate**

Replace string values with numbers. Keep the same numeric value to preserve the tab order.

```diff
- tabIndex="0"
+ tabIndex={0}
```

### Remove `environment` from `Tabs`

**What changed**

v6 let you pass an iframe's window to `Tabs` for focus handling. v7 uses the root element's own document and window. A delayed selection no longer moves focus back into the iframe after the user moves to the parent page.

**How to migrate**

Remove `environment` from `<Tabs>` and any wrapper defaults. No replacement prop is needed. If you use a portal, keep the whole group together inside the frame.

```diff
- <Tabs defaultIndex={0} environment={iframe.contentWindow}>
+ <Tabs defaultKey={0}>
```

### Replace `domRef` with `ref`

**What changed**

v7 removes `domRef` from `Tabs`. All four components now accept a React `ref` to their DOM element.

**How to migrate**

Rename the prop on `Tabs`. You can keep a callback or pass an object ref created with `useRef<HTMLDivElement>(null)`.

```diff
- <Tabs defaultIndex={0} domRef={handleRoot}>
+ <Tabs defaultKey={0} ref={handleRoot}>
```

Type the callback parameter as `HTMLDivElement | null`. When the ref detaches, React 19 calls the cleanup function returned by your callback. If the callback returns nothing, React calls it with `null`. If your callback only assigns `root.current`, pass `ref={root}` directly to avoid returning the assigned value.

### Remove `tabsRole` assignments

**What changed**

v6 used the `tabsRole` static property to recognize custom wrappers. v7 removed it.

**How to migrate**

Delete assignments such as `CustomTab.tabsRole = 'Tab'`. Render the built-in component inside your wrapper and forward the props it needs, including `itemKey` for tabs and panels.

### Replace `ReactTabsFunctionComponent`

**What changed**

v7 removed the `ReactTabsFunctionComponent` type, which v6 used to describe components with a `tabsRole` static.

**How to migrate**

Remove the type import and annotate your wrapper's props with the type of the component it renders.

```tsx
import { Tab } from 'react-tabs';
import type { TabProps } from 'react-tabs';

function CustomTab(props: TabProps) {
  return <Tab {...props} />;
}
```

### Replace reads of private wrapper props

**What changed**

v6 passed private props such as `selected`, `focus`, and `tabRef` to custom wrappers. In v7, the built-in components get their state from context.

**How to migrate**

Remove reads of those private props. Use `selectedClassName` for styling and let the built-in `Tab` handle focus. If custom logic needs to know which tab is active, read the key from your controlled `Tabs` state.

### Use a type intersection to extend `TabsProps`

**What changed**

`TabsProps` changed from an interface to a union of controlled and uncontrolled props.

**How to migrate**

Replace `interface TrackedTabsProps extends TabsProps` with a type alias that uses `&` to add your own props.

```tsx
import type { TabsProps } from 'react-tabs';

type TrackedTabsProps = TabsProps & { analyticsName: string };
```

### Switch to the ESM package entry point

**What changed**

v6 shipped a CommonJS build and an ESM build for bundlers. v7 ships a single native ES module build targeting ES2020 and declares its public entry points with `exports`.

**How to migrate**

Import components from `react-tabs`. If you used a deep import from `react-tabs/lib/` or `react-tabs/esm/`, switch to the package root.

Check that your build tools and target browsers can parse optional chaining (`?.`) and nullish coalescing (`??`). If your build skips dependencies and your targets need older syntax, include `react-tabs` in your transpilation step. See [browser compatibility](README.md#browsers) for the syntax requirements and supported browsers.

If your CommonJS app calls `require('react-tabs')`, use a Node version with synchronous ESM support, such as Node 22.12 or newer. On older versions, load the package with dynamic `import('react-tabs')`.

### Replace the v6 stylesheet imports

**What changed**

v7 removes `react-tabs/style/react-tabs.css`, `react-tabs/style/react-tabs.scss` and `react-tabs/style/react-tabs.less`. The components still load no CSS automatically. The optional examples ship as plain CSS.

**How to migrate**

**We recommend Classic as the easiest replacement for the bundled v6 stylesheet.** It keeps the rounded tabs and thin divider and adds support for vertical layouts, RTL and dark mode.

```diff
- import 'react-tabs/style/react-tabs.css';
+ import 'react-tabs/style/classic.css';
```

If you imported the v6 Sass or Less file, remove that import and load `classic.css` in your app's entry point. If you use only your own styles, no import changes are needed.

Classic uses the shared v7 styles, so check any overrides for spacing, borders and keyboard focus. If you copy the v6 stylesheet into your app, apply the [button reset](#update-list-and-tab-markup) before those styles.

If your wrapper passes `className={null}` or `className={undefined}`, v7 keeps the component's default base class. Pass `className=""` to remove it.

All [example stylesheets](README.md#styling) use modern CSS features including `@layer`, `:has()` and `light-dark()`.

### Import types from the package root

**What changed**

v6 shipped an `index.d.ts` at the package root. v7 generates its declarations alongside the ESM build and points TypeScript to them through the package metadata.

**How to migrate**

If you imported `react-tabs/index.d.ts` directly, change the import to `import type { TabsProps } from 'react-tabs'`.

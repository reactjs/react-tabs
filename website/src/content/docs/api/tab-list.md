---
title: TabList
description: Name the list of tabs and match its orientation to keyboard navigation.
---

`<TabList>` renders a `ul` with `role="tablist"`. Place one list inside each [Tabs](../tabs/) group. It forwards additional HTML attributes to the list. Its exported props type is `TabListProps`.

```jsx
<section>
  <h2 id="account-heading">Account settings</h2>
  <Tabs defaultKey="profile">
    <TabList aria-labelledby="account-heading">
      <Tab itemKey="profile">Profile</Tab>
      <Tab itemKey="security">Security</Tab>
    </TabList>
    <TabPanel itemKey="profile" tabIndex={0}>
      Your profile
    </TabPanel>
    <TabPanel itemKey="security" tabIndex={0}>
      Sign-in options
    </TabPanel>
  </Tabs>
</section>
```

## children

Place every [Tab](../tab/) in this group inside the list. Arrow keys follow the order of the tabs in the rendered list. Place panels outside the list.

## aria-labelledby

Pass the `id` of a visible heading that describes the whole list. In the example, the list takes its name from “Account settings”.

## aria-label

If there is no visible heading, supply a short name directly, such as `aria-label="Account settings"`. Give nested lists distinct names.

## aria-orientation

The group sets this attribute from [orientation](../tabs/#orientation), overriding a value on the list. Set `orientation="vertical"` on `Tabs` to enable Up and Down.

## className

Defaults to `"react-tabs__tab-list"`. Accepts the same [class name formats](../tabs/#classname) as `Tabs`.

## data-overflow

With any of the six [example stylesheets](../../styling/#choose-an-example), horizontal lists wrap by default. Set `data-overflow="scroll"` to keep tabs on one line and scroll horizontally. Vertical lists ignore this setting.

This is an HTML attribute used by the CSS. If you write your own styles, you decide how to handle overflow. See [scrollable tabs](../../examples/scrollable/) for optional scroll buttons.

## ref

A React 19 ref receives the `HTMLUListElement`. Use it to measure or scroll the list.

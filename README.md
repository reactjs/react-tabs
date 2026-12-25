# react-tabs [![npm version](https://img.shields.io/npm/v/react-tabs.svg)](https://www.npmjs.com/package/react-tabs) [![Coverage Status](https://coveralls.io/repos/github/reactjs/react-tabs/badge.svg?branch=main)](https://coveralls.io/github/reactjs/react-tabs?branch=main)

Accessible, unstyled tabs for React with keyboard navigation, vertical layouts and right-to-left support.

[Documentation](https://reactcommunity.org/react-tabs/docs/) · [API](https://reactcommunity.org/react-tabs/docs/api/tabs/) · [Examples](https://reactcommunity.org/react-tabs/) · [Migration guide](https://reactcommunity.org/react-tabs/docs/migration/) · [v6 README and source](https://github.com/reactjs/react-tabs/tree/6.x)

## Installing

**v7 requires React 19.** Until v7 is published, the command below installs v6. If you use React 18, stay on `react-tabs@6`.

```sh
npm install react-tabs
```

[Other package managers](https://reactcommunity.org/react-tabs/docs/#installation) · [Compatibility](https://reactcommunity.org/react-tabs/docs/guides/compatibility/)

## Basic example

Give each tab and its panel the same `itemKey`. Set `defaultKey` to choose the initial tab.

```jsx
import { Tab, TabList, TabPanel, Tabs } from 'react-tabs';

export default function Account() {
  return (
    <Tabs defaultKey="profile">
      <TabList aria-label="Account settings">
        <Tab itemKey="profile">Profile</Tab>
        <Tab itemKey="billing">Billing</Tab>
      </TabList>
      <TabPanel itemKey="profile" tabIndex={0}>
        Your profile
      </TabPanel>
      <TabPanel itemKey="billing" tabIndex={0}>
        Billing details
      </TabPanel>
    </Tabs>
  );
}
```

### Controlled vs uncontrolled mode

Use `defaultKey` to let the group manage selection or `selectedKey` with `onSelect` to [control it yourself](https://reactcommunity.org/react-tabs/docs/guides/selection/).

## Styling

Bring your own CSS or [choose one of six styles](https://reactcommunity.org/react-tabs/docs/styling/). For the familiar v6 look, we recommend [Classic](https://reactcommunity.org/react-tabs/docs/styling/classic/).

```js
import 'react-tabs/style/classic.css';
```

## Browsers

We support the current and previous stable releases of Chrome, Edge, Firefox and Safari, plus Firefox ESR. See [mobile support and build requirements](https://reactcommunity.org/react-tabs/docs/guides/compatibility/#browsers).

## Contributing

Include a [changeset](https://github.com/reactjs/react-tabs/blob/main/.changeset/README.md) with changes that should ship in a release.

## Sponsors

BrowserStack supports testing react-tabs on real browsers and mobile devices.

<a href="https://www.browserstack.com/"><img src="https://raw.githubusercontent.com/reactjs/react-tabs/main/examples/src/images/Browserstack-logo.svg" alt="BrowserStack" width="140"></a>

## License

[MIT](https://github.com/reactjs/react-tabs/blob/main/LICENSE)

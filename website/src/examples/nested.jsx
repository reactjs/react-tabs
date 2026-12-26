function Characters({ series, names }) {
  return (
    <Tabs defaultKey={names[0]}>
      <TabList
        aria-label={series + ' characters'}
        className={['react-tabs__tab-list', 'character-tabs']}
      >
        {names.map((name) => (
          <Tab key={name} itemKey={name}>
            {name}
          </Tab>
        ))}
      </TabList>
      {names.map((name) => (
        <TabPanel key={name} itemKey={name} tabIndex={0}>
          {name} appears in {series}.
        </TabPanel>
      ))}
    </Tabs>
  );
}

render(
  <Tabs defaultKey="futurama" forceRenderTabPanel>
    <TabList aria-label="TV series">
      <Tab itemKey="simpsons">The Simpsons</Tab>
      <Tab itemKey="futurama">Futurama</Tab>
    </TabList>
    <TabPanel itemKey="simpsons">
      <Characters
        series="The Simpsons"
        names={['Homer', 'Marge', 'Bart', 'Lisa', 'Maggie']}
      />
    </TabPanel>
    <TabPanel itemKey="futurama">
      <Characters
        series="Futurama"
        names={['Fry', 'Leela', 'Bender', 'Amy', 'Farnsworth', 'Zoidberg']}
      />
    </TabPanel>
  </Tabs>,
);

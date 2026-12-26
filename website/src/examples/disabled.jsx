render(
  <Tabs defaultKey="mario">
    <TabList aria-label="Super Mario characters">
      <Tab itemKey="mario">Mario</Tab>
      <Tab itemKey="luigi" disabled aria-describedby="luigi-reason">
        Luigi
      </Tab>
      <Tab itemKey="peach">Peach</Tab>
      <Tab itemKey="yoshi">Yoshi</Tab>
      <Tab itemKey="toad">Toad</Tab>
    </TabList>
    <TabPanel itemKey="mario" tabIndex={0}>
      Mario wears a red cap marked with an M.
    </TabPanel>
    <TabPanel itemKey="luigi" tabIndex={0}>
      Luigi wears a green cap. You enabled his tab!
    </TabPanel>
    <TabPanel itemKey="peach" tabIndex={0}>
      Peach rules the Mushroom Kingdom.
    </TabPanel>
    <TabPanel itemKey="yoshi" tabIndex={0}>
      Yoshi can carry Mario on his back.
    </TabPanel>
    <TabPanel itemKey="toad" tabIndex={0}>
      Toad has a spotted cap. Press Right to return to Mario.
    </TabPanel>
    <span id="luigi-reason" hidden>Finish the first level to unlock Luigi.</span>
  </Tabs>,
);

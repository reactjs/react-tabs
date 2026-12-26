render(
  <div dir="rtl" lang="he">
    <Tabs defaultKey="home">
      <TabList aria-label="ניווט בחשבון">
        <Tab itemKey="home">בית</Tab>
        <Tab itemKey="messages" disabled>
          הודעות
        </Tab>
        <Tab itemKey="profile">פרופיל</Tab>
        <Tab itemKey="settings">הגדרות</Tab>
      </TabList>
      <TabPanel itemKey="home" tabIndex={0}>
        ברוכים הבאים לחשבון שלכם.
      </TabPanel>
      <TabPanel itemKey="messages" tabIndex={0}>
        אין הודעות חדשות.
      </TabPanel>
      <TabPanel itemKey="profile" tabIndex={0}>
        כאן אפשר לערוך את הפרופיל שלכם.
      </TabPanel>
      <TabPanel itemKey="settings" tabIndex={0}>
        כאן אפשר לשנות את הגדרות החשבון.
      </TabPanel>
    </Tabs>
  </div>,
);

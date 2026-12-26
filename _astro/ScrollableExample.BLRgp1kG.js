import{t as e}from"./ScrollableTabList.CGswHqW9.js";import{t}from"./LiveExample.885zoBB5.js";/* empty css                               */import{a as n}from"./src.DWxzRpIt.js";var r=n(),i=`const sections = {
  Overview: 'Your workspace has four active projects.',
  Members: 'Eight people have access to this workspace.',
  Permissions: 'Choose who can invite new members.',
  Integrations: 'Connect your team’s tools.',
  Automations: 'Two workflows run every morning.',
  Notifications: 'Choose which updates to receive.',
  Security: 'Review recent sign-ins.',
  Billing: 'Only workspace owners can manage billing.',
  'Activity log': 'See the latest changes across all projects.',
};

function Workspace() {
  const [selected, setSelected] = React.useState('Overview');
  const [scroll, setScroll] = React.useState(true);
  const [buttons, setButtons] = React.useState(true);
  const [rtl, setRtl] = React.useState(false);
  const List = scroll ? ScrollableTabList : TabList;

  return (
    <>
      <div className="preview-controls">
        <div role="group" aria-label="Overflow">
          <button type="button" aria-pressed={!scroll}
            onClick={() => setScroll(false)}>Wrap</button>
          <button type="button" aria-pressed={scroll}
            onClick={() => setScroll(true)}>Scroll</button>
        </div>
        <label>
          <input type="checkbox" checked={scroll && buttons}
            disabled={!scroll} onChange={e => setButtons(e.target.checked)} />
          Show scroll buttons
        </label>
        <label>
          <input type="checkbox" checked={rtl}
            onChange={e => setRtl(e.target.checked)} />
          RTL
        </label>
      </div>
      <Tabs selectedKey={selected} onSelect={setSelected} dir={rtl ? 'rtl' : 'ltr'}>
        <List aria-label="Workspace"
          {...(scroll && { selectedKey: selected, showButtons: buttons })}>
          {Object.keys(sections).map(name => (
            <Tab key={name} itemKey={name} disabled={name === 'Billing'}>
              {name}
            </Tab>
          ))}
        </List>
        {Object.entries(sections).map(([name, text]) => (
          <TabPanel key={name} itemKey={name} tabIndex={0}>
            <span dir="auto">{text}</span>
          </TabPanel>
        ))}
      </Tabs>
    </>
  );
}

render(<Workspace />);`;function a(){return r.jsx(t,{code:i,scope:{ScrollableTabList:e}})}export{a as default};
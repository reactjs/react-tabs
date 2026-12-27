const visit = {
  Tickets: 'Show your ticket on your phone or bring a printed copy.',
  Lockers: 'Leave backpacks in the free lockers next to the ticket desk.',
  Café: 'The courtyard café serves coffee and cake until 5 pm.',
  Shop: 'Find postcards and exhibition catalogues by the exit.',
};

function Accordion({ label, sections, selected, onSelect }) {
  const id = React.useId();
  return (
    <div className="section-accordion" role="group" aria-label={label}>
      {Object.entries(sections).map(([key, text], index) => {
        const open = selected === key;
        const panelId = id + '-' + index;
        return (
          <div key={key}>
            <h3>
              <button
                type="button"
                aria-controls={panelId}
                aria-expanded={open}
                aria-disabled={open}
                onClick={() => !open && onSelect(key)}
              >
                {key}
              </button>
            </h3>
            <div id={panelId} hidden={!open}>
              {text}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Example() {
  return (
    <ResponsiveTabs
      label="Plan your visit"
      sections={visit}
      compactView={Accordion}
    />
  );
}

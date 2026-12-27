const routes = {
  Tram: 'Meet your guide at the tram stop opposite the museum.',
  Train: 'Take the garden exit at the station and follow the sculpture trail.',
  Bike: 'Park your bike by the main gate and enter through the courtyard.',
  Walking: 'Follow the riverside path to the entrance by the fountain.',
};

function Dropdown({ label, sections, selected, onSelect }) {
  return (
    <div className="section-picker">
      <label>
        {label}
        <select value={selected} onChange={(e) => onSelect(e.target.value)}>
          {Object.keys(sections).map((key) => (
            <option key={key} value={key}>
              {key}
            </option>
          ))}
        </select>
      </label>
      <p aria-live="polite">{sections[selected]}</p>
    </div>
  );
}

function Example() {
  return (
    <ResponsiveTabs
      label="Getting to the museum"
      sections={routes}
      compactView={Dropdown}
    />
  );
}

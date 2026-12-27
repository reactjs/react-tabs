function ResponsiveTabs({ label, sections, compactView: CompactView }) {
  const keys = Object.keys(sections);
  const [selected, setSelected] = React.useState(keys[0]);
  const [compact, setCompact] = React.useState(false);
  const container = React.useRef(null);
  const restoreFocus = React.useRef(false);

  React.useEffect(() => {
    const node = container.current;
    const observer = new ResizeObserver(([entry]) => {
      restoreFocus.current = node.contains(document.activeElement);
      setCompact(entry.contentRect.width < 420);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  React.useLayoutEffect(() => {
    if (restoreFocus.current) {
      container.current
        .querySelector('select, [aria-expanded="true"], [aria-selected="true"]')
        ?.focus({ preventScroll: true });
    }
  }, [compact]);

  return (
    <div ref={container} className="responsive-tabs">
      {compact ? (
        <CompactView
          label={label}
          sections={sections}
          selected={selected}
          onSelect={setSelected}
        />
      ) : (
        <Tabs selectedKey={selected} onSelect={setSelected}>
          <TabList aria-label={label}>
            {keys.map((key) => (
              <Tab key={key} itemKey={key}>
                {key}
              </Tab>
            ))}
          </TabList>
          {keys.map((key) => (
            <TabPanel key={key} itemKey={key} tabIndex={0}>
              {sections[key]}
            </TabPanel>
          ))}
        </Tabs>
      )}
    </div>
  );
}

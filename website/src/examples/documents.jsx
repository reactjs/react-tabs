const initialText = {
  'README.md':
    '# Field notes\n\nA notebook for weekend walks.\n\n- Sketch the footbridge\n- Map the riverside trail',
  'index.ts': "export const trails = ['Riverside', 'Woodland', 'Hilltop'];",
  'styles.css': '.notebook {\n  color: #23352a;\n  background: #f7faf6;\n}',
};

function Documents() {
  const [files, setFiles] = React.useState(Object.keys(initialText));
  const [active, setActive] = React.useState(files[0]);
  const [drag, setDrag] = React.useState(null);
  const nextId = React.useRef(1);
  const focusTarget = React.useRef(null);
  const needsFocus = React.useRef(false);
  const position = files.indexOf(active);
  const from = drag ? files.indexOf(drag.file) : -1;

  React.useLayoutEffect(() => {
    if (needsFocus.current) {
      needsFocus.current = false;
      focusTarget.current.focus();
    }
  }, [files]);

  function add() {
    const file = 'Note-' + nextId.current++ + '.md';
    needsFocus.current = true;
    setFiles([...files, file]);
    setActive(file);
  }

  function close(file) {
    const index = files.indexOf(file);
    const remaining = files.filter((name) => name !== file);
    needsFocus.current = true;
    setFiles(remaining);
    if (file === active) setActive(remaining[index] ?? remaining[index - 1]);
  }

  function move(file, to) {
    const from = files.indexOf(file);
    if (from < 0 || from === to || to < 0 || to >= files.length) return;
    const next = [...files];
    next.splice(from, 1);
    next.splice(to, 0, file);
    setFiles(next);
  }

  function startDrag(event) {
    const file = event.target.dataset.grip;
    if (!file || event.button !== 0 || !event.isPrimary) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    setDrag({ file, to: -1 });
  }

  function trackDrag(event) {
    const strip = event.currentTarget;
    if (!drag || !strip.hasPointerCapture(event.pointerId)) return;
    // Capture keeps events on the strip. Hit-test to find the file underneath.
    const hit = document.elementFromPoint(event.clientX, event.clientY);
    const target = hit?.closest('[data-file]');
    const to = strip.contains(target) ? files.indexOf(target.dataset.file) : -1;
    if (event.type === 'pointerup') {
      move(drag.file, to);
      setDrag(null);
    } else if (drag.to !== to) {
      setDrag({ file: drag.file, to });
    }
  }

  const newButton = (
    <button
      type="button"
      className="new-file"
      aria-label="New document"
      title="New document"
      ref={files.length ? null : focusTarget}
      onClick={add}
    >
      +{!files.length && ' New document'}
    </button>
  );

  if (!files.length) return <div className="empty-files">{newButton}</div>;

  return (
    <Tabs
      className="documents"
      selectedKey={active}
      onSelect={setActive}
      forceRenderTabPanel
    >
      <div
        className="file-strip"
        onPointerDown={startDrag}
        onPointerMove={trackDrag}
        onPointerUp={trackDrag}
        onLostPointerCapture={() => setDrag(null)}
      >
        <TabList aria-label="Open documents">
          {files.map((file, index) => {
            const over = drag?.to === index && from !== index;
            return (
              <Tab
                key={file}
                itemKey={file}
                data-file={file}
                data-dragging={index === from || undefined}
                data-drop={
                  over ? (from < index ? 'after' : 'before') : undefined
                }
                ref={active === file ? focusTarget : null}
                aria-keyshortcuts="Delete"
                onKeyDown={(event) => {
                  if (event.key === 'Delete' && !event.repeat) close(file);
                }}
              >
                {file}
              </Tab>
            );
          })}
        </TabList>
        <div className="file-controls">
          {files.map((file) => (
            <div key={file} data-file={file}>
              <span
                data-grip={file}
                aria-hidden="true"
                title="Drag to reorder"
              />
              <button
                type="button"
                aria-label={'Close ' + file}
                tabIndex={-1}
                onClick={() => close(file)}
              >
                ×
              </button>
            </div>
          ))}
        </div>
        {newButton}
      </div>
      {files.map((file) => (
        <TabPanel key={file} itemKey={file}>
          <textarea
            aria-label={'Edit ' + file}
            defaultValue={initialText[file] ?? ''}
            placeholder="Start writing…"
            spellCheck={false}
          />
        </TabPanel>
      ))}
      <div className="file-actions">
        <span role="status">
          {active} · {position + 1} of {files.length}
        </span>
        <button
          type="button"
          aria-disabled={position === 0}
          onClick={() => move(active, position - 1)}
        >
          ← Move left
        </button>
        <button
          type="button"
          aria-disabled={position === files.length - 1}
          onClick={() => move(active, position + 1)}
        >
          Move right →
        </button>
      </div>
    </Tabs>
  );
}

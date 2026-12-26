import { useEffect, useRef, useState } from 'react';
import { TabList, type TabKey, type TabListProps } from 'react-tabs';
import './scrollable.css';

function direction(list: HTMLUListElement) {
  return getComputedStyle(list).direction === 'rtl' ? -1 : 1;
}

function reveal(list: HTMLUListElement, tab: Element) {
  const view = list.getBoundingClientRect();
  const item = tab.getBoundingClientRect();
  const left = item.left - view.left;
  const right = item.right - view.right;
  if (item.width > view.width) {
    // A long label can only fit in part. Start at its reading edge.
    list.scrollBy({ left: direction(list) < 0 ? right : left });
  } else if (left < 0 || right > 0) {
    list.scrollBy({ left: left < 0 ? left : right });
  }
}

interface ScrollableTabListProps extends Omit<TabListProps, 'ref' | 'onFocus'> {
  selectedKey?: TabKey;
  showButtons?: boolean;
}

export default function ScrollableTabList({
  children,
  selectedKey,
  showButtons = true,
  ...props
}: ScrollableTabListProps) {
  const ref = useRef<HTMLUListElement>(null);
  const [overflow, setOverflow] = useState(false);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(true);

  useEffect(() => {
    const list = ref.current;
    if (!list) return;
    const sign = direction(list);

    const updateEdges = () => {
      const offset = sign * list.scrollLeft;
      // Scroll positions can round differently from the list's integer widths.
      setAtStart(offset <= 1);
      setAtEnd(list.scrollWidth - list.clientWidth - offset <= 1);
    };

    const measure = () => {
      const selected = list.querySelector('[aria-selected="true"]');
      if (selected) reveal(list, selected);
      if (showButtons && list.parentElement) {
        // Compare with the full row so the buttons don't cause their own overflow.
        setOverflow(list.scrollWidth > list.parentElement.clientWidth);
        updateEdges();
      }
    };

    const observer = new ResizeObserver(measure);
    observer.observe(list);
    for (const tab of list.children) observer.observe(tab);
    if (showButtons) list.addEventListener('scroll', updateEdges);
    measure();
    return () => {
      observer.disconnect();
      list.removeEventListener('scroll', updateEdges);
    };
  }, [children, selectedKey, showButtons]);

  function button(step: -1 | 1, disabled: boolean) {
    function scroll() {
      if (disabled) return;
      const list = ref.current;
      if (!list) return;
      list.scrollBy({ left: step * direction(list) * list.clientWidth * 0.8 });
    }

    return (
      <button
        type="button"
        aria-label={
          step < 0 ? 'Scroll to previous tabs' : 'Scroll to next tabs'
        }
        aria-disabled={disabled}
        onClick={scroll}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true"
        >
          <path d="M7 4l6 6-6 6" stroke="currentColor" strokeWidth="2" />
        </svg>
      </button>
    );
  }

  const list = (
    <TabList
      {...props}
      ref={ref}
      data-overflow="scroll"
      onFocus={(event) => reveal(event.currentTarget, event.target)}
    >
      {children}
    </TabList>
  );
  if (!showButtons) return list;
  return (
    <div className="scrollable-tabs">
      {overflow && button(-1, atStart)}
      {list}
      {overflow && button(1, atEnd)}
    </div>
  );
}

import type { ReactNode } from 'react';
import { LiveEditor, LiveError, LivePreview, LiveProvider } from 'react-live';
import { Tab, TabList, TabPanel, Tabs } from 'react-tabs';
import './live-example.css';

interface LiveExampleProps {
  children?: ReactNode;
  code: string;
  scope?: Record<string, unknown>;
}

export default function LiveExample({
  children,
  code,
  scope,
}: LiveExampleProps) {
  return (
    <div className="demo live-example not-content" data-pagefind-ignore>
      {children}
      <LiveProvider
        code={code}
        scope={{ Tab, TabList, TabPanel, Tabs, ...scope }}
        noInline
      >
        <LivePreview />
        <LiveError role="alert" />
        <details>
          <summary>Edit JSX</summary>
          <LiveEditor className="editor" tabMode="focus" />
        </details>
      </LiveProvider>
    </div>
  );
}

import React, {useEffect, useRef, useState, type ComponentProps} from 'react';
import MDXComponents from '@theme-original/MDXComponents';

/** Wide tables scroll sideways, so they take keyboard focus when they overflow. */
function Table(props: ComponentProps<'table'>) {
  const ref = useRef<HTMLTableElement>(null);
  const [scrolls, setScrolls] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const observer = new ResizeObserver(() => setScrolls(el.scrollWidth > el.clientWidth));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return <table ref={ref} tabIndex={scrolls ? 0 : undefined} {...props} />;
}

/** Markdown checklists render bare checkboxes; name them for screen readers. */
function Checkbox(props: ComponentProps<'input'>) {
  return <input aria-label={props.checked ? 'Done' : 'To do'} {...props} />;
}

export default {...MDXComponents, table: Table, input: Checkbox};

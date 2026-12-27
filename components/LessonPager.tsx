"use client";
import { useEffect, useRef, useState } from "react";
import type { LessonPage } from "@/lib/lesson-pages";

/** One page of the lesson at a time. Every page stays in the DOM, so answers hold and printing shows all. */
export function LessonPager({ pages, after }: { pages: LessonPage[]; after?: React.ReactNode }) {
  const [page, setPage] = useState(0);
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const read = () => {
      const n = Number(/^#page-(\d+)$/.exec(window.location.hash)?.[1]);
      if (n >= 1 && n <= pages.length) setPage(n - 1);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [pages.length]);

  if (pages.length < 2) return (<><div dangerouslySetInnerHTML={{ __html: pages[0]?.html ?? "" }} />{after}</>);

  const go = (i: number) => {
    setPage(i);
    window.history.replaceState(null, "", `#page-${i + 1}`);
    top.current?.scrollIntoView();
  };

  return (
    <div ref={top} className="pager">
      <nav className="pager-tabs no-print" aria-label="Lesson pages">
        {pages.map((p, i) => (
          <button key={p.title} type="button" className="btn-line" aria-pressed={i === page} aria-current={i === page ? "page" : undefined} onClick={() => go(i)}>
            {i + 1}. {p.title}
          </button>
        ))}
      </nav>
      {pages.map((p, i) => (
        <div key={p.title} className={i === page ? "lesson-page" : "lesson-page off"} dangerouslySetInnerHTML={{ __html: p.html }} />
      ))}
      <div className="pager-step no-print">
        {page > 0 ? <button type="button" className="btn-line" onClick={() => go(page - 1)}>Back</button> : <span />}
        <span>Page {page + 1} of {pages.length}</span>
        {page < pages.length - 1 ? <button type="button" className="btn-gold" onClick={() => go(page + 1)}>Next: {pages[page + 1].title}</button> : <span />}
      </div>
      {/* The survey opens with the final page. It stays mounted so typed answers hold while paging back. */}
      <div className={page === pages.length - 1 ? "no-print" : "lesson-page off no-print"}>{after}</div>
    </div>
  );
}

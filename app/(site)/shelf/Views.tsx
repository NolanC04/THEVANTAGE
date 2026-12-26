"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Book3D } from "./Book3D";
import { COPY, TITLES } from "./copy";
import { PostButton } from "@/components/PostButton";
import { BOOK_PRICE, SET_PRICE, WORKS, underDevelopment } from "./works";
import "./shelf.css";

const PAGES = [["/shelf", "Together"], ["/shelf/books", "The Narrative Vantage"], ["/shelf/nocturnes", "Nocturnes"], ["/shelf/workbooks", "Free Workbooks"]] as const;
const FACES = [["Front", 0], ["Spine", 90], ["Back", 180]] as const;

function Masthead({ here }: { here: string }) {
  return (
    <>
      <div className="masthead">
        <small>IMPRINT / NOLAN LANGFORD</small>
        <h1>The Shelf</h1>
      </div>
      <nav className="pages" aria-label="Shelf pages">
        {PAGES.map(([href, label]) => <Link key={href} href={href} aria-current={here === href ? "page" : undefined}>{label}</Link>)}
      </nav>
    </>
  );
}

/** Shown when Stripe sends the buyer back after paying. */
function Ordered() {
  const [done, setDone] = useState(false);
  useEffect(() => setDone(new URLSearchParams(window.location.search).has("ordered")), []);
  return done ? <p role="status" className="ordered">Your preorder is in. It ships when released.</p> : null;
}

const Label = ({ n }: { n: number }) => (underDevelopment(n) ? <p className="dev">Under Development</p> : null);

function Single({ n }: { n: number }) {
  const [angle, setAngle] = useState(28);
  const [head, ...body] = COPY[n];
  return (
    <article>
      <div>
        <Label n={n} />
        <Book3D n={n} angle={angle} onTurn={(d) => setAngle((a) => a + d)} />
        <div className="faces">
          {FACES.map(([label, to]) => (
            // Turn the short way round to the chosen face.
            <button key={label} type="button" onClick={() => setAngle((a) => a + ((((to - a) % 360) + 540) % 360) - 180)}>{label}</button>
          ))}
        </div>
      </div>
      <div className="words">
        <h2>{TITLES[n]}</h2>
        <h3>{head}</h3>
        {body.map((t) => <p key={t}>{t}</p>)}
        <p className="status">{underDevelopment(n) || !WORKS[n] ? "" : `${WORKS[n]} · `}${BOOK_PRICE}</p>
        <PostButton endpoint="/api/books" body={{ item: n }} label={`Preorder, $${BOOK_PRICE}`} variant="ink" />
      </div>
    </article>
  );
}

export function OnePager({ set }: { set: "books" | "nocturnes" }) {
  const first = set === "books" ? 0 : 4;
  return (
    <div className={`vshelf ${set}`}>
      <Masthead here={`/shelf/${set}`} />
      <Ordered />
      <div className="set">
        <p className="status">All four volumes · ${SET_PRICE}</p>
        <PostButton endpoint="/api/books" body={{ item: set === "books" ? "narrative" : "nocturnes" }} label={`Preorder the set, $${SET_PRICE}`} variant="ink" />
      </div>
      <p className="hint">Drag a book to turn it.</p>
      {[0, 1, 2, 3].map((i) => <Single key={i} n={first + i} />)}
      {set === "nocturnes" && <p className="tail"><Link href="/nocturnes">Nocturnes formats →</Link></p>}
    </div>
  );
}

/** A book and its night volume turn as mirror images. Nothing on the page says why. */
function Pair({ n }: { n: number }) {
  const [angle, setAngle] = useState(-24);
  const turn = (d: number) => setAngle((a) => a + d);
  return (
    <div className="pair">
      <div><Label n={n} /><Book3D n={n} angle={angle} onTurn={turn} /></div>
      <div><Label n={n + 4} /><Book3D n={n + 4} angle={angle} onTurn={turn} mirrored /></div>
    </div>
  );
}

export function Together() {
  return (
    <div className="vshelf joint">
      <Masthead here="/shelf" />
      {[0, 1, 2, 3].map((n) => <Pair key={n} n={n} />)}
    </div>
  );
}

export function Workbooks() {
  return (
    <div className="vshelf">
      <Masthead here="/shelf/workbooks" />
      <p className="empty">[NOLAN: add the first free workbook (the file, its title and which book it goes with)]</p>
    </div>
  );
}

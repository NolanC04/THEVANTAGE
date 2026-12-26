"use client";

import Link from "next/link";
import { useState } from "react";
import { Book3D } from "./Book3D";
import { COPY, TITLES } from "./copy";
import { NOCTURNES, WORKS } from "./works";
import "./shelf.css";

const PAGES = [["/shelf", "Together"], ["/shelf/books", "The books"], ["/shelf/nocturnes", "Nocturnes"]] as const;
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

function Single({ n }: { n: number }) {
  const [angle, setAngle] = useState(28);
  const [head, hook, about] = COPY[n];
  const work = n < 4 ? WORKS[n] : null;
  return (
    <article>
      <div>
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
        <p>{hook}</p>
        <p>{about}</p>
        {work && <p className="status">{work.status}{work.price ? ` · $${work.price}` : ""}</p>}
      </div>
    </article>
  );
}

export function OnePager({ set }: { set: "books" | "nocturnes" }) {
  const first = set === "books" ? 0 : 4;
  return (
    <div className={`vshelf ${set}`}>
      <Masthead here={`/shelf/${set}`} />
      <p className="hint">Drag a book to turn it.</p>
      {[0, 1, 2, 3].map((i) => <Single key={i} n={first + i} />)}
      {set === "nocturnes" && (
        <p className="tail">
          <span className="status">{NOCTURNES.status} · ${NOCTURNES.price}</span><br />
          <Link href={NOCTURNES.href}>Nocturnes formats →</Link>
        </p>
      )}
    </div>
  );
}

/** A book and its night volume turn as mirror images. Nothing on the page says why. */
function Pair({ n }: { n: number }) {
  const [angle, setAngle] = useState(-24);
  const turn = (d: number) => setAngle((a) => a + d);
  return (
    <div className="pair">
      <Book3D n={n} angle={angle} onTurn={turn} />
      <Book3D n={n + 4} angle={angle} onTurn={turn} mirrored />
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

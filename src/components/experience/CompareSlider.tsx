'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { EXPERIENCE, EXPERIENCE_ROWS } from '@/content/experience';

type Side = 'without' | 'with';

/**
 * One panel of the slider. Both panels hold both texts in every cell, the other panel's hidden, so the
 * rows keep the same height in each and line up wherever the handle sits, at any width.
 */
function Panel({ side }: { side: Side }) {
  const other: Side = side === 'with' ? 'without' : 'with';
  return (
    <div className={`xp-panel xp-panel--${side}`}>
      <div className="xp-head">
        <span className="xp-stack">
          <span>{EXPERIENCE[side]}</span>
          <span aria-hidden="true" className="xp-ghost">
            {EXPERIENCE[other]}
          </span>
        </span>
      </div>
      <ul className="xp-rows">
        {EXPERIENCE_ROWS.map((r) => (
          <li key={r.label} className="xp-row">
            <span className="xp-label">{r.label}</span>
            <span className="xp-stack">
              <span className="xp-text">{r[side]}</span>
              <span aria-hidden="true" className="xp-text xp-ghost">
                {r[other]}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * The before-and-after slider (D101). The "With Linkist" panel lies underneath and the "Without Linkist"
 * panel on top, cut off at the handle: drag the handle, tap anywhere on the panels, use the arrow keys, or
 * press one of the three buttons. 100 shows only "Without Linkist", 0 only "With Linkist".
 */
export function CompareSlider() {
  const [pos, setPos] = useState(50);
  const [glide, setGlide] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  // On a phone the two halves are too narrow to read side by side, so the slider opens mostly on
  // "Without Linkist" and the visitor swipes to reveal "With Linkist".
  useEffect(() => {
    if ((box.current?.offsetWidth ?? 1000) < 560) setPos(85);
  }, []);

  const fromPointer = useCallback((clientX: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r || r.width === 0) return;
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  }, []);

  const down = (e: PointerEvent<HTMLDivElement>) => {
    dragging.current = true;
    setGlide(false);
    e.currentTarget.setPointerCapture(e.pointerId);
    fromPointer(e.clientX);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (dragging.current) fromPointer(e.clientX);
  };
  const up = () => {
    dragging.current = false;
  };

  const jump = (to: number) => {
    setGlide(true);
    setPos(to);
  };

  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 25 : 5;
    const next = { ArrowLeft: pos - step, ArrowDown: pos - step, ArrowRight: pos + step, ArrowUp: pos + step, Home: 0, End: 100 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    jump(Math.min(100, Math.max(0, next)));
  };

  const shown = pos > 66 ? 'without' : pos < 34 ? 'with' : 'compare';

  return (
    <div className="xp">
      {/* The same comparison as a table, for screen readers; the panels below are a picture of it. The box around it is
          what hides it: a table cannot be made narrower than its words, and it used to push the page wider than a phone. */}
      <div className="sr-only">
        <table>
          <caption>Linkist, before and after</caption>
          <thead>
            <tr>
              <th scope="col">Area</th>
              <th scope="col">{EXPERIENCE.without}</th>
              <th scope="col">{EXPERIENCE.with}</th>
            </tr>
          </thead>
          <tbody>
            {EXPERIENCE_ROWS.map((r) => (
              <tr key={r.label}>
                <th scope="row">{r.label}</th>
                <td>{r.without}</td>
                <td>{r.with}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div ref={box} className={`xp-frame${glide ? ' xp-frame--glide' : ''}`} style={{ '--xp-pos': `${pos}%` } as CSSProperties} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <div aria-hidden="true">
          <Panel side="with" />
        </div>
        <div aria-hidden="true" className="xp-top">
          <Panel side="without" />
        </div>
        <div className="xp-divider" aria-hidden="true" />
        <div
          role="slider"
          tabIndex={0}
          aria-label="Compare without and with Linkist"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(pos)}
          aria-valuetext={shown === 'without' ? 'Mostly without Linkist' : shown === 'with' ? 'Mostly with Linkist' : 'Half and half'}
          className="xp-handle"
          onKeyDown={key}
        >
          <ChevronLeft size={16} aria-hidden="true" />
          <ChevronRight size={16} aria-hidden="true" />
        </div>
      </div>

      <div className="xp-buttons">
        <button type="button" className={`xp-btn${shown === 'without' ? ' is-on' : ''}`} aria-pressed={shown === 'without'} onClick={() => jump(100)}>
          {EXPERIENCE.without}
        </button>
        <button type="button" className={`xp-btn${shown === 'compare' ? ' is-on' : ''}`} aria-pressed={shown === 'compare'} onClick={() => jump(50)}>
          {EXPERIENCE.compare}
        </button>
        <button type="button" className={`xp-btn xp-btn--with${shown === 'with' ? ' is-on' : ''}`} aria-pressed={shown === 'with'} onClick={() => jump(0)}>
          {EXPERIENCE.with}
        </button>
      </div>
    </div>
  );
}

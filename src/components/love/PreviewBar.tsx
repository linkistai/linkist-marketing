'use client';

import { useState } from 'react';

/** Shown only while the offer is not live: says what the marked words are, and can hide the marks for a clean look. */
export function PreviewBar({ missing }: { missing: number }) {
  const [marks, setMarks] = useState(true);
  return (
    <div className="lv-preview" role="note">
      <p>
        <strong>Preview.</strong> Not on the live site. <span className="lv-tbc">Marked words</span> wait for Linkist ({missing} answers).
      </p>
      <button
        type="button"
        aria-pressed={!marks}
        onClick={() => {
          document.documentElement.toggleAttribute('data-lv-clean', marks);
          setMarks(!marks);
        }}
      >
        {marks ? 'Hide marks' : 'Show marks'}
      </button>
    </div>
  );
}

'use client';

import type { ReactNode } from 'react';

/**
 * The outside of every form on the site. It hands over the fields without leaving the page. If someone presses
 * the button before the page's script has loaded, `post` keeps what they typed out of the address bar. The
 * `website` field is hidden from people, so whoever fills it in is a robot, and the server sends nothing on.
 */
export function PostForm({ onSend, className, children }: { onSend: (fields: FormData) => void; className?: string; children: ReactNode }) {
  return (
    <form
      method="post"
      noValidate
      className={className}
      onSubmit={(event) => {
        event.preventDefault();
        onSend(new FormData(event.currentTarget));
      }}
    >
      <input type="text" name="website" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      {children}
    </form>
  );
}

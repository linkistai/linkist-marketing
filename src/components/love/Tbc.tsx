import type { ReactNode } from 'react';

/** Wording Linkist has not confirmed yet: marked in the preview, plain once the answer is in (`ok`). */
export function Tbc({ ok, children }: { ok: boolean; children: ReactNode }) {
  if (ok) return <>{children}</>;
  return (
    <mark className="lv-tbc" title="Waiting for Linkist to confirm">
      {children}
    </mark>
  );
}

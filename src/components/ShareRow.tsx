'use client';

import { Check, Link2, Mail, Share2, type LucideIcon } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';

const PILL = 'btn btn--ghost btn--sm';
const COPIED_FOR_MS = 1600;

function Label({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <>
      <Icon size={16} aria-hidden="true" /> {children}
    </>
  );
}

/** Copies the address of the page as it is in the browser, and says so for a moment. */
function CopyLink() {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), COPIED_FOR_MS);
    return () => clearTimeout(timer);
  }, [copied]);
  const copy = async () => {
    // Where the browser says no, or has no clipboard at all, the button simply stays as it was.
    const allowed = await navigator.clipboard?.writeText(window.location.href).then(
      () => true,
      () => false,
    );
    if (allowed) setCopied(true);
  };
  return (
    <button type="button" className={PILL} onClick={() => void copy()}>
      {copied ? <Label icon={Check}>Copied</Label> : <Label icon={Link2}>Copy link</Label>}
    </button>
  );
}

/** The device's own share sheet, offered only where the browser has one. Closing it without sharing is fine. */
function NativeShare(what: { url: string; title: string }) {
  const [offered, setOffered] = useState(false);
  useEffect(() => setOffered('share' in navigator), []);
  if (!offered) return null;
  return (
    <button type="button" className={PILL} onClick={() => void navigator.share({ url: what.url, title: what.title }).catch(() => undefined)}>
      <Label icon={Share2}>Share</Label>
    </button>
  );
}

/** The share buttons under an article: copy the link, LinkedIn, email, and the device's own share sheet. */
export function ShareRow({ url, title }: { url: string; title: string }) {
  const enc = encodeURIComponent;
  return (
    <div role="group" aria-label="Share" className="flex flex-wrap items-center gap-2 text-sm">
      <span className="text-muted">Share</span>
      <CopyLink />
      <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`} target="_blank" rel="noopener noreferrer" className={PILL}>
        <Label icon={Share2}>LinkedIn</Label>
      </a>
      <a href={`mailto:?subject=${enc(title)}&body=${enc(`${title} ${url}`)}`} className={PILL}>
        <Label icon={Mail}>Email</Label>
      </a>
      <NativeShare url={url} title={title} />
    </div>
  );
}

'use client';

import { useCallback, useRef, useState } from 'react';
import { UNCHECKED, type Check } from './HumanCheck';

/** What the site's form routes answer: `ok`, or what went wrong in one sentence or field by field. */
interface Reply {
  readonly ok?: boolean;
  readonly error?: string;
  readonly errors?: Readonly<Record<string, string>>;
}

/** Why a form did not go through, in words for the visitor. */
export interface Problem {
  readonly text: string;
  /** What to correct in each field, by the field's name. */
  readonly fields: Readonly<Record<string, string>>;
}

const UNREACHABLE = 'That did not reach us. Please check your connection and try again.';

/**
 * Sends a form to one of the site's own routes. `send` resolves to the server's reply; when that is not `ok`,
 * `problem` holds the words to show and the check for people starts again, because a pass works only once. After
 * a good reply `sending` stays on, so a form that is about to leave the page cannot be sent twice.
 */
export function useSend<T extends object = object>(route: string, refused = 'Please correct the marked fields and send it again.') {
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);
  const check = useRef<Check>({ ...UNCHECKED });

  const clear = useCallback(() => {
    setSending(false);
    setProblem(null);
  }, []);

  const send = async (fields: object): Promise<Reply & Partial<T>> => {
    setSending(true);
    setProblem(null);
    let reply = { error: UNREACHABLE } as Reply & Partial<T>;
    try {
      const res = await fetch(route, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...fields, turnstile: check.current.pass }) });
      const said = (await res.json()) as Reply & Partial<T>;
      reply = { ...said, ok: res.ok && said.ok === true };
    } catch {
      // No connection, or an answer that is not the site's own: the visitor is told it did not arrive.
    }
    if (!reply.ok) {
      setProblem({ text: reply.error ?? refused, fields: reply.errors ?? {} });
      setSending(false);
      check.current.renew();
    }
    return reply;
  };

  return { send, sending, problem, clear, check };
}

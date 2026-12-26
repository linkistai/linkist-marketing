'use client';

import { useRef, useState } from 'react';
import { FALLBACK, search, smallTalk, type KnowledgeHit } from '@/lib/knowledge';

export interface Message {
  readonly from: 'visitor' | 'assistant';
  readonly text: string;
  /** The help entries behind an answer, the best one first. */
  readonly sources?: readonly KnowledgeHit[];
}

const GREETING: Message = {
  from: 'assistant',
  text: 'Hello, I am Linkist’s automated assistant. I answer from our help pages and product facts. What can I look up for you?',
};

/** The answer in Claude's words, or nothing when the site has no key for it or the route cannot be reached. */
async function phrased(question: string): Promise<string | undefined> {
  try {
    const res = await fetch('/api/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ question }) });
    const { answer }: { answer?: string | null } = res.ok ? await res.json() : {};
    return answer || undefined;
  } catch {
    return undefined;
  }
}

/** The search runs here in the browser, so there is an answer even when the visitor is offline. */
async function answerTo(question: string): Promise<Message> {
  const pleasantry = smallTalk(question);
  if (pleasantry) return { from: 'assistant', text: pleasantry };
  const sources = search(question, 3);
  const [best] = sources;
  if (!best) return { from: 'assistant', text: FALLBACK };
  return { from: 'assistant', text: (await phrased(question)) ?? best.entry.a, sources };
}

/**
 * The conversation so far and the way to go on with it. A question sent while another is being answered is not
 * lost: the latest one is asked as soon as the answer is in.
 */
export function useConversation() {
  const [messages, setMessages] = useState<readonly Message[]>([GREETING]);
  const [thinking, setThinking] = useState(false);
  const waiting = useRef('');
  const working = useRef(false);

  const say = (message: Message) => setMessages((before) => [...before, message]);

  const ask = async (text: string) => {
    const question = text.trim();
    if (!question) return;
    waiting.current = question;
    if (working.current) return;

    working.current = true;
    setThinking(true);
    while (waiting.current) {
      const next = waiting.current;
      waiting.current = '';
      say({ from: 'visitor', text: next });
      say(await answerTo(next));
    }
    working.current = false;
    setThinking(false);
  };

  return { messages, thinking, ask };
}

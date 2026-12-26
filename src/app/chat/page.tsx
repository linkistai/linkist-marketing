import type { Metadata } from 'next';
import { PageHero } from '@/components/PageHero';
import Link from 'next/link';
import { Assistant } from '@/components/chat/Assistant';
import { Section } from '@/components/Section';
import { HELP } from '@/content/help';
import { SUGGESTED } from '@/lib/knowledge';
import { pageMeta } from '@/lib/site';

export const metadata: Metadata = pageMeta(
  'Ask the assistant',
  'Ask about plans, NFC cards, ICP Matching, signing in or teams, and get the answer from the Linkist help centre. The assistant is automated and says so when it has no answer.',
  '/chat',
  { image: '/og/chat.png' },
);

const HOW = [
  ['It reads the help centre', `Every answer comes from the ${HELP.length} help entries and a short sheet of product facts. Nothing else, and never your data.`],
  ['It tells you when it has no answer', 'When those entries do not cover your question, it says so and points you to support@linkist.ai.'],
  ['It keeps nothing', 'Questions are matched in your browser. When a model is configured, your question and the matching entries are sent to it to phrase the answer, and nothing is kept.'],
] as const;

/** The full-page assistant (brief 4, checkpoint 5): the same brain as the floating widget on every page. */
export default function ChatPage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: 'Ask the assistant', href: '/chat' }]}
        eyebrow="Ask the assistant"
        title={
          <>
            Your question, answered from the <span className="em-coral">help centre</span>.
          </>
        }
        lede="An automated assistant. When you are ready, it also shows you where to start."
      />
      <Section className="!pt-0">
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          <Assistant />
          <aside className="flex flex-col gap-4">
            <div className="card p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.04em] text-muted">Try asking</p>
              <ul className="mt-3 flex flex-col gap-2 text-sm">
                {SUGGESTED.map((s) => (
                  <li key={s} className="text-body">
                    {s}
                  </li>
                ))}
              </ul>
            </div>
            {HOW.map(([t, b]) => (
              <div key={t} className="card p-5">
                <p className="font-semibold">{t}</p>
                <p className="mt-1 text-sm text-body">{b}</p>
              </div>
            ))}
            <p className="text-sm text-muted">
              Prefer to browse?{' '}
              <Link href="/help" className="link">
                Open the help centre
              </Link>
            </p>
          </aside>
        </div>
      </Section>
    </>
  );
}

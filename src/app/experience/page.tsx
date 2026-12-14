import type { Metadata } from 'next';
import { StartFree, TextLink } from '@/components/Button';
import { ClosingBand } from '@/components/ClosingBand';
import { CompareSlider } from '@/components/experience/CompareSlider';
import { EXPERIENCE } from '@/content/experience';
import { J } from '@/content/journeys';
import { G } from '@/lib/glossary';
import { pageMeta } from '@/lib/site';

export const metadata: Metadata = pageMeta(
  'Stop collecting contacts. Start building relationships.',
  'See the Linkist difference in one slide: capture, enrichment, voice notes, action points, smart recall, prioritisation, ICP matching, follow-ups and opportunities, without Linkist and with it.',
  '/experience',
  { image: '/og/experience.png' },
);

/**
 * The Linkist experience (D101): Liju's before-and-after slider as a page of its own, made to be sent as a
 * link on WhatsApp and social media. Its sign-up buttons open the app's plan chooser with their own tags.
 */
export default function ExperiencePage() {
  return (
    <>
      <section className="section pt-[clamp(120px,14vw,170px)]">
        <div className="container">
          <div className="mx-auto max-w-[760px] text-center" data-reveal="rise">
            <p className="eyebrow eyebrow--accent justify-center">The Linkist difference</p>
            <h1 className="display-1 mt-5">
              {EXPERIENCE.title}
              <br />
              <span className="em-coral">{EXPERIENCE.titleAccent}</span>
            </h1>
            <p className="lede mx-auto mt-5">{EXPERIENCE.hint}</p>
          </div>

          <div className="mt-[clamp(32px,5vw,56px)]">
            <CompareSlider />
          </div>

          <div className="mx-auto mt-10 max-w-[760px] text-center">
            <p className="display-3">{EXPERIENCE.closing}</p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-x-7 gap-y-4">
              <StartFree href={J.experience_start_now} />
              <TextLink href="/pricing">Compare plans</TextLink>
            </div>
            <p className="mt-4 text-[var(--text-base)] text-body">{G.reassurance}</p>
          </div>
        </div>
      </section>

      <ClosingBand href={J.experience_final_start_now} image="tap" />
    </>
  );
}

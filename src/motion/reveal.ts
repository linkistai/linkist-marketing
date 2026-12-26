/**
 * Scroll reveals (v2). A block marked data-reveal="rise", "lift" or "fade" plays once, as its top passes
 * 40 px above the bottom edge of the screen: 900 ms, rising 30 px out of a slight blur, or for "fade" only
 * fading in. With data-reveal-stagger="0.08" its children play one after another instead.
 *
 * Blocks that already show when the page opens are left as they are, so the headline never waits for a
 * script, and GSAP loads only when motion is on.
 */
const FROM = {
  rise: { opacity: 0, y: 30, filter: 'blur(6px)' },
  fade: { opacity: 0, y: 0, filter: 'none' },
} as const;
const TO = { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.9, ease: 'expo.out', clearProps: 'transform,filter' } as const;

/** The longest wait between two children, in seconds. */
const LONGEST_STEP = 0.08;

/** Blocks whose top is in the last 15% of the first screen, or below it. */
function waitingBlocks(): HTMLElement[] {
  const line = window.innerHeight * 0.85;
  const waiting: HTMLElement[] = [];
  document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((block) => {
    if (block.getBoundingClientRect().top > line) waiting.push(block);
  });
  return waiting;
}

/** Hides the waiting blocks and arms each one. Returns the way to disarm those that have not played. */
export async function initReveals(): Promise<() => void> {
  const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')]);
  gsap.registerPlugin(ScrollTrigger);

  const armed = waitingBlocks().map((block) => {
    const step = Number(block.dataset['revealStagger'] ?? 0);
    const parts = step && block.childElementCount ? [...block.children] : [block];
    gsap.set(parts, block.dataset['reveal'] === 'fade' ? FROM.fade : FROM.rise);
    block.dataset['revealed'] = 'true';
    const play = () => void gsap.to(parts, { ...TO, stagger: Math.min(step, LONGEST_STEP) });
    return ScrollTrigger.create({ trigger: block, start: 'top bottom-=40', once: true, onEnter: play });
  });
  ScrollTrigger.refresh();
  return () => {
    for (const trigger of armed) trigger.kill();
  };
}

'use client';

import { Button } from '@/components/Button';
import { DeadEnd } from '@/components/DeadEnd';

/** Shown when a page breaks while it opens. "Try once more" draws it again without leaving. */
export default function PageBroke({ reset }: { reset: () => void }) {
  const ways = (
    <>
      <Button onClick={reset}>Try once more</Button>
      <Button href="/" variant="secondary">
        Go to the home page
      </Button>
    </>
  );
  return <DeadEnd code={500} title="This page did not open properly." lede="The fault is ours, not yours. Trying once more often helps. If it does not, start again from the home page." ways={ways} />;
}

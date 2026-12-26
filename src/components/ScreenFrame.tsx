import Image from 'next/image';
import { cx } from '@/lib/cx';
import { InView } from './InView';

/** Pixel size of a full-length capture. */
interface Size {
  readonly w: number;
  readonly h: number;
}

interface Shot {
  /** An image from public/screens: a real capture, or a labelled preview of the approved design (rule 2). */
  readonly src?: string;
  readonly alt: string;
  readonly priority?: boolean;
  readonly className?: string;
}

interface PhoneShot extends Shot {
  /** A design preview. It draws its own status bar, so it fills the screen; a real capture leaves room for one. */
  readonly preview?: boolean;
  /** The whole length of a long screen, which then scrolls inside the phone. */
  readonly tall?: Size;
}

/** Holds the place of a screen nobody has captured yet, in words. The site never shows a mock-up instead. */
function NotCaptured({ alt }: { alt: string }) {
  return <p className="screen-pending">Not captured yet: {alt}</p>;
}

function PhoneScreen({ src, alt, priority, preview, tall }: PhoneShot) {
  const sizes = '(max-width: 640px) 80vw, 320px';
  if (!src) return <NotCaptured alt={alt} />;
  if (tall)
    return (
      <div className="phone__scroll" role="region" aria-label={`${alt}. Scrolls.`} tabIndex={0} data-lenis-prevent>
        <Image src={src} alt={alt} width={tall.w} height={tall.h} sizes={sizes} priority={priority} className="block h-auto w-full" />
      </div>
    );
  return (
    <div className={cx('phone__img', preview && 'phone__img--full')}>
      <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover object-top" />
    </div>
  );
}

/** An app screen in a phone. */
export function PhoneFrame({ className, ...shot }: PhoneShot) {
  return (
    <div className={cx('phone', className)}>
      <div className="phone__notch" aria-hidden="true" />
      <div className="phone__screen">
        <PhoneScreen {...shot} />
      </div>
    </div>
  );
}

/** An app screen in a browser window, which settles into place the first time it shows. */
export function BrowserFrame({ src, alt, priority, className }: Shot) {
  return (
    <InView>
      <div className={cx('browser', className)}>
        <div className="browser__bar" aria-hidden="true">
          {[1, 2, 3].map((n) => (
            <span key={n} className="browser__dot" />
          ))}
          <span className="browser__url">prm.linkist.ai</span>
        </div>
        <div className="browser__screen">{src ? <Image src={src} alt={alt} fill sizes="(max-width: 1024px) 100vw, 760px" priority={priority} className="object-cover object-top" /> : <NotCaptured alt={alt} />}</div>
      </div>
    </InView>
  );
}

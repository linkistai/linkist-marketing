import type { MetadataRoute } from 'next';
import { SITE_NAME, TAGLINE } from '@/lib/site';

const icon = (name: string, size: number) => ({ src: `/${name}-${size}.png`, sizes: `${size}x${size}`, type: 'image/png' });
const GROUND = '#141413';

/** What a phone or computer uses when someone keeps the website on their home screen. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME,
    short_name: SITE_NAME,
    description: TAGLINE,
    start_url: '/',
    display: 'browser',
    theme_color: GROUND,
    background_color: GROUND,
    // The maskable one has room around the mark, for phones that cut icons into a shape of their own.
    icons: [icon('icon', 192), icon('icon', 512), { ...icon('maskable', 512), purpose: 'maskable' }],
  };
}

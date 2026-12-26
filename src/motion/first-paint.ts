import { SAVED_AS } from './setting';

/**
 * Runs inside the page before anything is drawn (layout.tsx), so nothing jumps afterwards. It settles motion the
 * way setting.ts describes: ?motion= for the visit, then the saved choice, then on. And when the visitor has
 * closed the offer bar the page was built with (Promotions.tsx keeps the ids), it takes the room for it away.
 */
export const FIRST_PAINT = `(function (page) {
  var kept = function (name) { try { return localStorage.getItem(name) || '' } catch (e) { return '' } };
  var motion = new URLSearchParams(location.search).get('motion');
  if (motion !== 'on' && motion !== 'off') motion = kept('${SAVED_AS}');
  page.motion = motion === 'off' ? 'off' : 'on';
  if (page.promo && kept('lk-promo-dismissed').split(' ').indexOf(page.promo) >= 0) delete page.promo;
})(document.documentElement.dataset)`;

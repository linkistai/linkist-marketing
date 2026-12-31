# Tracking on www.linkist.ai

For the marketing team. Updated 31 December 2026 (decision D115). First written 7 October 2026 (D75).

## In short

- The container is already installed. Nothing has to be added to www.linkist.ai to use it.
- **To add in the container:** Meta and Google Ads tags for `cta_button_click` and `generate_lead`.
- **Not to add, because each would count twice:** a second Google Analytics tag, a GA4 event tag for `generate_lead`, `sign_up` or any `uae55_` or `love100_` event, and a page view trigger for the Pixel.
- **To test from outside the UAE:** press Allow in the cookie notice first. Nothing loads before that.

## What is installed

- Google Tag Manager, container GTM-P8RPQ6RG, on www.linkist.ai and linkist.ai only. Preview and local copies of the site never load it.
- It loads only after a visitor allows "Cookies for analytics and ads" in the cookie notice. In the UAE it starts from the first page unless the visitor switches it off (see "Consent by country" below). For a returning visitor who allowed it, it starts from the top of `<head>` on every page.
- Google Consent Mode is set to granted just before the container loads. If the visitor later switches off under "Cookie choices" in the footer, Consent Mode is updated to denied and the Pixel gets `fbq('consent', 'revoke')`.
- The `<noscript>` iframe from the install code is left out on purpose: it would run without consent, and it only serves browsers with JavaScript turned off.
- The site's security policy (CSP) lists every host these tags use. That includes the Pixel's Conversions API gateway from its Meta configuration: tw-0fde0867b14c4d8e9131519b5349f6f2.ecs.us-west-2.on.aws, with the fallback bded8a3c6ae-1-1053047382554.us-central1.run.app.
  - If you change the gateway, or add a tag that loads from a new host, tell the developer first. Otherwise the browser blocks it without any visible error.

## Page views

Every page is complete HTML for search engines, but moving between pages does not reload the browser.

- **First page of a visit:** the usual Consent Initialization, Initialization, Container Loaded, DOM Ready and Window Loaded events.
- **Every later page:** a History Change event, plus a data layer event:

  ```js
  { event: 'virtual_page_view', page_path: '/pricing', page_location: 'https://www.linkist.ai/pricing', page_title: 'Pricing: … | Linkist' }
  ```

Nothing to set up for page views. Both tags count the later pages by themselves:

- **Meta Pixel:** Meta's script sends a PageView on every page change. Do not add a trigger on `virtual_page_view` or on History Change to the Pixel's tag, or every later page counts twice. Checked on the live site on 31 December 2026: one PageView for the first page and one for each of the two pages after it. Until that day this guide asked for such a trigger, because on the old site in September the Pixel counted only the first page.
- **GA4:** the Google tag counts these page changes through enhanced measurement ("Page changes based on browser history events", which is on). Do not also send a `page_view` on `virtual_page_view`, or every later page counts twice.

`virtual_page_view` stays in the data layer for other tags that need it.

## Button clicks: `cta_button_click`

Every forward call to action has the class `cta_button_click` and a `data-cta` attribute. These are Get the App, Get NFC Card, Start Now, the plan and NFC card buttons, Bundles and Bring your own. `data-cta` holds the placement name, the same as the link's `utm_content`, for example `pricing_prm_pro`. Billing, Suggest a feature, Account, Sign in and links within the site do not have it.

On click the site also pushes:

```js
{ event: 'cta_button_click', cta_name: 'pricing_prm_pro', cta_text: 'Start Here', cta_url: 'https://prm.linkist.ai/…', page_path: '/pricing' }
```

Use one of these, not both, or each click counts twice:

1. **A Just Links click trigger:** Click Classes contains `cta_button_click`, with "Wait for tags" on, because these links leave the site for prm.linkist.ai. Read the placement with an Auto-Event Variable (Element Attribute `data-cta`).
2. **A Custom Event trigger** `cta_button_click`, with Data Layer Variables `cta_name`, `cta_text` and `cta_url`.

On 31 December 2026 the container had no tag for these clicks, so neither GA4 nor the Pixel receives them yet.

## Leads: `generate_lead`

One event for every form that brings a lead. `form_name` says which:

| `form_name` | When |
| --- | --- |
| `love100` | 100 Days of Love: the email is accepted, before the app opens |
| `complimentary_pro_application` | /early-access since 11 December 2026: an application for complimentary Pro is sent |
| `early_access_uae55` | /early-access until 11 December 2026: a claim went through. The offer is closed |

The site pushes it to the data layer and also sends it to GA4 itself. Use a Custom Event trigger `generate_lead` for the Google Ads conversion and the Pixel's Lead event, with a Data Layer Variable for `form_name`. No name or email goes into the data layer.

**Key events in GA4.** On 31 December 2026 `page_view`, `session_start`, `first_visit`, `scroll` and `user_engagement` were marked as key events, so every visit counted as a conversion. Unmark those and mark `generate_lead`.

## The early access page

`/early-access` is the landing page for the UAE 55 ads (16 November 2026, decision D77; changed on 17 November, D79). It has its own short header and footer instead of the site menu.

**The offer closed on 11 December 2026 at 5 PM UAE time (D98).** The page now says so and takes applications for complimentary Pro. The claim events below no longer happen. The page sends these to GA4 now:

| GA4 event | When |
| --- | --- |
| `uae55_header_apply` | The apply button in the page's header |
| `uae55_post_apply`, `uae55_post_free`, `uae55_post_plans` | The links in the text: apply, the free account and the plans |
| `uae55_apply_submit` | The application form's button, every press |
| `generate_lead` | An application was sent (`form_name: complimentary_pro_application`) |
| `uae55_apply_home`, `uae55_apply_plans` | The links to the home page and the plans on the application card |

The rest of this section describes the page as it was while the offer ran.

- **Page views** work as on every other page.
- **A claim.** When the form succeeds and the confirmation opens, the site pushes:

  ```js
  { event: 'generate_lead', form_name: 'early_access_uae55' }
  ```

  Use a Custom Event trigger `generate_lead` for the Google Ads conversion, the Pixel's Lead event and the LinkedIn conversion. No name or email goes into the data layer. GA4 already gets the claim from the site (next point), so do not add a GA4 event tag for it.
- **GA4 events straight from the site (D92, 30 November 2026).** The container's Google tag sends no events of its own beyond GA4's automatic ones, so the site sends these to GA4 itself, addressed to `G-77QMEQVJXH`. They go only when the container runs with the visitor's consent, like everything else here. Each one is counted against the link that brought the visitor, so shared links with their own `utm_source` can be compared button by button.

  | GA4 event | When |
  | --- | --- |
  | `uae55_header_claim` | Claim my year of Pro in the page's header |
  | `uae55_card_claim` | Claim my year of Pro on the claim card, every press |
  | `uae55_closing_claim` | Claim my year of Pro in the closing band |
  | `generate_lead` | A claim went through (`form_name: early_access_uae55`) |
  | `uae55_activate_pro` | Activate my year of Pro, after a claim |
  | `uae55_watch_card_demo` | The digital business card video, its picture or its Watch link |
  | `uae55_watch_intel_demo` | The Contact Intelligence video, its picture or its Watch link |
  | `uae55_full_see_plans` | See Pro plans, shown once the places are taken |

  Do not add GA4 event tags for these, or GA4 counts them twice. The data layer pushes (`cta_button_click`, `generate_lead`) stay as they are for the Ads, Pixel and LinkedIn tags.
- **Activate my year of Pro.** The confirmation's button has `cta_button_click` with `data-cta="early_access_activate_pro"`. It opens the app in the same tab with Pro (annual), the UAE and the coupon chosen and the visitor's email filled in: `https://prm.linkist.ai/plans?plan=pro&period=annual&country=AE&coupon=UAE55&email=…&utm_source=linkist_ai&utm_campaign=early_access_uae55&utm_medium=website&utm_content=early_access_popup`. The email is added only at the click. The link on the page, and the `cta_url` the event carries, leave it out, so no tag can collect it. The link in the visitor's email is the same, with `utm_medium=email&utm_content=early_access_email`.
- **See Pro plans.** Once the places are taken, the card's button has `data-cta="early_access_full_see_plans"` and opens prm.linkist.ai/plans with Pro chosen.
- **Ad links.** Each claim carries the landing address's `utm_` values and the click IDs `gclid`, `fbclid` and `li_fat_id`, and the lead email lists them. So give every ad its own `utm_source`, `utm_medium`, `utm_campaign` and `utm_content`.
- **LinkedIn.** The site's security policy does not yet list the LinkedIn Insight Tag's hosts. Ask the developer to add them before you put the tag in the container.

## 100 Days of Love (live since 22 December 2026, D111)

/100-days-of-love sends these to GA4, with the same consent rules as the rest of the site:

| Event | When |
| --- | --- |
| `love100_header_claim`, `love100_hero_claim`, `love100_value_claim`, `love100_closing_claim`, `love100_sticky_claim` | A claim button, by place |
| `love100_sheet_open` | The sign-up sheet opens |
| `love100_google` | Continue with Google |
| `generate_lead` with `form_name: love100` | The email is accepted, before the app opens |
| `love100_see_cards` | The link to the NFC cards |
| `sign_up` with `form_name: love100` | The welcome page, only with `?from=app`, once per browser |
| `love100_open_app` | Open Linkist on the welcome page |

`sign_up` is the one the ads should optimise for. `love100_sheet_open`, `love100_google`, `generate_lead` and `sign_up` also go to the tag manager's data layer. The app does not send people to the welcome page yet. The ad's own tags (utm_*, gclid, fbclid) go on to the app in the link and are saved with the email.

## After the button

The steps after these buttons are in the PRM app at prm.linkist.ai, which is a separate app: sign-up, store, checkout and payment. On 31 December 2026 the app loaded no container, so no sign-up or purchase there reaches GA4, the Pixel or Google Ads.

To measure that part of the funnel, the app's developer has to install the same container there and send an event for each step the ads need, such as a sign-up and a purchase. Three conditions:

- **Its own GA4 property.** "Linkist PRM (prm.linkist.ai)", G-X86773WM00, was made for the app on 2 December 2026 and has no data yet. The container's Google tag has to choose the property by hostname, so that the app does not report to the website's G-77QMEQVJXH (see "UTM tags on internal links" below).
- **Consent first.** The container starts only after the visitor accepts in the app's own cookie notice.
- **No member data.** Keep the tags, the Pixel above all, off the pages that show members' contacts and messages.

## Still to decide

- **UTM tags on internal links.** Every button link carries `utm_source=linkist_ai&utm_medium=website`, which the PRM app's Entry Links and UTM report reads. Suppose GA4, with this same property, also runs on prm.linkist.ai. Those tags then become each visitor's latest traffic source, and sign-ups are credited to linkist_ai / website instead of where the visitor really came from, for example a Meta ad. The separate property above avoids this.
- **Consent by country (D87, 27 November 2026).**
  - **How the site knows the country.** The edge middleware (`src/middleware.ts`) reads the visitor's country from Vercel's `x-vercel-ip-country` header. For the UAE it sets the session cookie `linkist-country=AE`.
  - **UAE visitors.** The tags start from their first page unless they switch them off. The notice tells them so and offers "OK" and "Switch off".
  - **Everyone else**, including anyone whose country is unknown, is asked first. Nothing loads until they press Allow.
  - **Still open.** India, the US, Singapore and Australia were also on brief 7's notice-only list. They are not confirmed (C12), so they stay consent-first. Adding one is a one-line change in `src/lib/consent-region.ts`.

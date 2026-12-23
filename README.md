# XFrame Athletics

Marketing site, fitness assessment and coach CRM for Edward Perez.
Next.js 16 (App Router), TypeScript, Tailwind CSS 4, Motion, GSAP ScrollTrigger, Supabase (Postgres, Auth, RLS).

## Run it

```bash
npm install
npm run dev:local
```

`dev:local` needs no accounts. It starts the site with a local stand-in for Supabase: an in-memory Postgres running the
real migration. Data disappears when it stops. Coach sign-in: see `tests/supabase-emulator.mjs`.

`npm run dev` uses your real settings from `.env.local`. Without them the site works, but the assessment tells visitors
it was not sent, and coach sign-in says it is not configured.

| Command | Does |
| --- | --- |
| `npm test` | BMI, validation, CSV, and database permissions on real Postgres |
| `npm run typecheck`, `npm run lint` | Static checks |
| `npm run build`, `npm start` | Production build and server |

## Connect Supabase

1. Create a project at supabase.com.
2. Run `supabase/migrations/20261223000000_leads.sql` in the SQL editor, or `npx supabase link` then `npx supabase db push`.
3. In Authentication, **turn off new user sign-ups**. Add Edward under Users with a strong password.
4. Give that user coach access in the SQL editor:
   ```sql
   insert into public.coaches (user_id) select id from auth.users where email = 'EDWARD_EMAIL';
   ```
5. Copy `.env.example` to `.env.local` and fill it in.

| Variable | Purpose |
| --- | --- |
| `SUPABASE_URL` | Project URL |
| `SUPABASE_PUBLISHABLE_KEY` | Coach sign-in. RLS applies |
| `SUPABASE_SECRET_KEY` | Saves enquiries. Bypasses RLS, so server only |
| `LEAD_HASH_SECRET` | 32+ random characters. Keys the rate-limit hash |
| `SITE_URL` | Public address, for social and canonical links |

No variable is `NEXT_PUBLIC_`: the browser never talks to Supabase.

### Check it on the real project before launch

The automated tests use real Postgres but not Supabase itself, so confirm once:

1. Send an assessment and see it at `/dashboard`.
2. Change its status, reload, and check that it stuck. Export it.
3. This must be refused: `curl "$SUPABASE_URL/rest/v1/leads" -H "apikey: $SUPABASE_PUBLISHABLE_KEY"`
4. Sign in as a user who is not in `coaches`. It must be refused.

## Deploy (Netlify)

`netlify.toml` holds the build settings. Link the GitHub repository in Netlify and every push to `main` deploys.
Add the variables above under Project configuration > Environment variables, marking `SUPABASE_SECRET_KEY` and
`LEAD_HASH_SECRET` as secret, then **redeploy**. Until then the site works but does not collect enquiries.
`SITE_URL` is optional on Netlify, which supplies its own address.

On a host other than Netlify or Vercel, make sure the proxy overwrites `x-real-ip`, because rate limiting trusts it.

## Content

Everything editable is in `src/content/site.ts`. Unverified items are `null`, `false` or empty, and stay hidden.

The site is in **demo mode**: `src/content/demo.ts` supplies invented clients, reviews and contact details, each labelled as a
sample. Real content replaces them section by section.

| Before launch | Setting |
| --- | --- |
| Edward's photographs (files go in `public/media`) | `edward` |
| Verified statistics | `site.stats` |
| Transformations and testimonials, with written permission | `transformations`, `testimonials` |
| Nutrition service: exact wording, then confirm | `programs`, entry `nutrition` |
| Whether consultations are free | `site.consultationIsFree` |
| Contact email and phone | `site.contactEmail`, `site.contactPhone` |
| Biography, philosophy and bodybuilding journey | `about` |
| FAQ answers | `faq` |
| Remove the invented samples and allow search engines | `site.demo: false` |
| Privacy policy: have it reviewed, and bump the version on any change | `src/app/privacy/page.tsx`, `privacy.version` |

## How enquiries are protected

- `POST /api/leads` checks origin, size, a honeypot and every field, then calls `submit_lead()`, which only the server key can run.
- The database re-checks every value, allows 5 enquiries per address per hour and 3 per email per day, and keeps one record for retries.
- The public and signed-in non-coaches can read nothing. Coaches can read leads and change status and notes only.
- CSV cells that could run as spreadsheet formulas are neutralised.
- To erase someone's data, run `delete from public.leads where email = '...'` in the SQL editor. Decide how long to keep old leads.

## Temporary photographs

The images in `public/media` are free to use commercially under the [Unsplash License](https://unsplash.com/license). They
were colour graded to match the site, and show places, equipment and anonymous models with their faces
turned away. Never caption a model as Edward or as a real client. Set them in `stock`, `challengeImages` and
`programImages`.

| File | Source |
| --- | --- |
| `atmosphere-barbell.jpg` | https://unsplash.com/photos/WH15dpm1F1E |
| `atmosphere-gym.jpg` | https://unsplash.com/photos/rbSNsoXk-3A |
| `challenge-time.jpg` | https://unsplash.com/photos/3WSidr2Yqkc |
| `challenge-structure.jpg` | https://unsplash.com/photos/A9idegtvLKc |
| `challenge-nutrition.jpg` | https://unsplash.com/photos/9TogNg01qzI |
| `challenge-progress.jpg` | https://unsplash.com/photos/-1GI_FL-8Uw |
| `closing-barbell.jpg` | https://unsplash.com/photos/Yuv-iwByVRQ |
| `people-pullup.jpg` | https://unsplash.com/photos/sHfo3WOgGTU |
| `people-press.jpg` | https://unsplash.com/photos/WH-RyVhNEes |
| `people-plates.jpg` | https://unsplash.com/photos/FP7cfYPPUKM |
| `people-flex.jpg` | https://unsplash.com/photos/q17MCCiBv2c |
| `people-portrait.jpg` | https://unsplash.com/photos/RKeyc-Tg3x4 |
| `people-luis.jpg` | https://unsplash.com/photos/-M6D9Df-yQ0 |
| `pair-marcus-before.jpg` | https://unsplash.com/photos/6amw9HraUE4 |
| `pair-marcus-after.jpg` | https://unsplash.com/photos/_nUKpvm9I0w |
| `pair-daniel-before.jpg` | https://unsplash.com/photos/B5mXMb-82WI |
| `pair-daniel-after.jpg` | https://unsplash.com/photos/2F6MPKEkrBQ |
| `pair-andre-before.jpg` | https://unsplash.com/photos/JX8K4qAFhLM |
| `pair-andre-after.jpg` | https://unsplash.com/photos/0DbeC_XYO7c |

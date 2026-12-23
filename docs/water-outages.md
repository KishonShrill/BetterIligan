# Water outage map

`/iligan/water` shows, by barangay, where residents report no water, low pressure, or water that is back. It is community data, not the status of the Iligan City Waterworks System (ICWS), and the page says so.

## Rules

All of them live in `lib/water/summary.ts`, which is pure and takes the time as an argument.

- **No report is not good news.** A barangay without recent reports shows "No recent reports". If D1 cannot be read, the page says the reports could not be loaded.
- **Reports expire after 24 hours.** Supply can change within a day, so an older report says little about now. In a long outage people report again, and the start time carries over as long as no day is missed.
- **One report is unconfirmed.** Two reports from different connections confirm a status. A confirmed status changes only when two newer reports agree on something else. A single one is shown as "A newer report says…".
- **One connection counts once per barangay.** People behind the same shared address count as one, so a true outage may stay unconfirmed for longer. That is the safer mistake.

## Abuse and privacy

- Zod validation, reCAPTCHA (when `RECAPTCHA_SECRET_KEY` is set), and a limit of 5 reports in 10 minutes and 15 in a day per connection, counted in D1.
- No name, contact or address is asked for. The network address is stored only as a keyed hash, which is cleared after 48 hours when the next report comes in. Reports are refused in production if neither `ADMIN_SESSION_SECRET` nor `ADMIN_PASSWORD` is set.
- Notes stay private until a moderator approves them at `/bangon-iligan/admin/water`. Moderators can also remove a report.

## Sample data

`/iligan/water?sample=1` shows made-up reports with a banner, in local development only. They are never saved, and reporting is off in that view.

## Barangay outlines

`data/iligan/barangay-boundaries.json` holds the 44 barangays with their PSGC codes. Source: NAMRIA and PSA through the OCHA COD-AB dataset, [CC BY 3.0 IGO](https://creativecommons.org/licenses/by/3.0/igo/), simplified by [faeldon/philippines-json-maps](https://github.com/faeldon/philippines-json-maps) v1.1.1 (PSGC 3Q 2026). Coordinates are rounded to 5 decimals and three names follow `barangay.json` (Acmac, Tomas Cabili, Villaverde). The outlines are for orientation, not a survey. Keep the credit on the page.

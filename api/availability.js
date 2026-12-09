// Vercel serverless function: GET /api/availability?from=YYYY-MM-DD&to=YYYY-MM-DD
// Returns { from, to, updated, live, stays: { [slug]: { free: ["YYYY-MM-DD", ...] } } }
//
// Right now it returns everything as free (live: false) so the site works out of the box.
// To show real dates, replace getBookedDates() with a call to your booking system
// (Smoobu, Hostaway, Beds24, an iCal feed from Airbnb, or a Supabase table).
// Keep API keys in Vercel environment variables, never in the browser.

const STAYS = ['courtyard-studio', 'palm-suite', 'terrace-residence'];

async function getBookedDates(/* slug, from, to */) {
  // Example: fetch an iCal URL stored in process.env.ICAL_COURTYARD_STUDIO and parse VEVENT dates.
  return new Set();
}

const iso = (d) => d.toISOString().slice(0, 10);

export default async function handler(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const from = new Date(url.searchParams.get('from') || iso(new Date()));
  const to = new Date(url.searchParams.get('to') || iso(new Date(Date.now() + 365 * 864e5)));
  if (Number.isNaN(+from) || Number.isNaN(+to) || to <= from || to - from > 400 * 864e5) {
    res.status(400).json({ error: 'Invalid range' });
    return;
  }
  const stays = {};
  for (const slug of STAYS) {
    const booked = await getBookedDates(slug, from, to);
    const free = [];
    for (let d = new Date(from); d < to; d.setUTCDate(d.getUTCDate() + 1)) {
      const day = iso(d);
      if (!booked.has(day)) free.push(day);
    }
    stays[slug] = { free };
  }
  res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=3600');
  res.status(200).json({ from: iso(from), to: iso(to), updated: Date.now(), live: false, stays });
}

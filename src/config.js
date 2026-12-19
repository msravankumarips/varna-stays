// Supabase project for guest logins and bookings (project "varna-stays", Mumbai region).
// Both values are public by design: the database is protected by row-level security rules,
// so visitors can only ever see their own bookings and only admins can see everything.
// Build with VARNA_PREVIEW=1 to try the login and dashboard with sample data instead.
export const supabaseUrl = 'https://tkwbaoujiklnvwjovhzp.supabase.co';
export const supabaseKey = 'sb_publishable_5Hy-qcsR3TR-wJVe0KMn9Q__9qBALbq';

// Phone number + OTP login. Switch on once an SMS service (e.g. Twilio or MSG91) is connected in
// Supabase > Authentication > Sign In / Providers > Phone. Until then guests use email + password.
export const phoneOtp = false;

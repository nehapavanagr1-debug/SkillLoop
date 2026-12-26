// SkillLoop runtime settings.
// Leave these empty to use Explore mode: every lesson works in the browser with no account.
//
// To turn on live accounts (sign in, saved progress, database-checked quiz scores and credits):
// 1. Open your Supabase project > Project Settings > API.
// 2. Copy "Project URL" into supabaseUrl and the "anon public" key into supabaseAnonKey.
// 3. Never put the service_role key here. Only the public anon key belongs in this file.
//
// On Vercel you can set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY instead of editing this file.
window.__SKILLLOOP_CONFIG__ = {
  supabaseUrl: '',
  supabaseAnonKey: ''
};

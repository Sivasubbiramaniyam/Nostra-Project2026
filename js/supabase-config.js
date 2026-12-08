const SUPABASE_URL = "https://xxunkhyhouilgucqzbas.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_bjHNSMO5BLYh1t0KAKWUNA_qJNyBSUo";

const nostraSupabase = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);
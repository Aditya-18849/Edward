import "server-only";

const { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, SUPABASE_SECRET_KEY, LEAD_HASH_SECRET } = process.env;

/** null until the coach login is configured. */
export const authEnv = SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY ? { url: SUPABASE_URL, key: SUPABASE_PUBLISHABLE_KEY } : null;

/** null until lead capture is configured. */
export const leadEnv =
  SUPABASE_URL && SUPABASE_SECRET_KEY && LEAD_HASH_SECRET && LEAD_HASH_SECRET.length >= 32
    ? { url: SUPABASE_URL, key: SUPABASE_SECRET_KEY, hashSecret: LEAD_HASH_SECRET }
    : null;

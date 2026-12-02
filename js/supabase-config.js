import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

export const SUPABASE_URL = "https://wczfanseqmniwvqybagk.supabase.co";
export const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_zBRfbApxq-03q-qvFpwkNw_aaFoSIa1";
export const STORAGE_BUCKET = "galeria";

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

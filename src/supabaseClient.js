import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const hasSupabaseConfig = Boolean(supabaseUrl && supabasePublishableKey);

export const supabase = hasSupabaseConfig
  ? createClient(supabaseUrl, supabasePublishableKey)
  : null;

export async function fetchGlobalAppleCount() {
  if (!supabase) return 0;

  const { data, error } = await supabase
    .from('item')
    .select('apple_count')
    .eq('id', 1)
    .single();

  if (error) throw error;
  return Number(data?.apple_count ?? 0);
}

export async function incrementGlobalAppleCount() {
  if (!supabase) return null;

  const { data, error } = await supabase.rpc('increment_apple_count');

  if (error) throw error;
  return Number(data ?? 0);
}

import { createClient } from '@supabase/supabase-js';

export const ITEM_TYPES = ['Lost', 'Found'];
export const ITEM_CATEGORIES = ['Stationery', 'Electronics', 'ID Card', 'Books', 'Other'];
export const ITEM_LOCATIONS = ['Library', 'Canteen', 'AB-1', 'Hostel', 'Other'];
export const ITEM_STATUSES = ['Open', 'Claimed', 'Handed Over'];
export const CLAIM_STATUSES = ['Pending', 'Approved', 'Rejected'];

export const PHOTO_BUCKET = 'item-photos';
export const STAFF_PASSCODE = 'GLA2026';

export const PRIVACY_NOTICE_TEXT =
  'Privacy Protected: No private contact details are published. Handover is verified via Campus Help-Desk.';

// Exact column lists matching the pre-existing Supabase schema
export const ITEM_COLUMNS = 'id, reporter_id, type, category, location, description, status';
export const PHOTO_COLUMNS = 'id, item_id, storage_path';
export const CLAIM_COLUMNS = 'id, item_id, claimant_id, private_proof, status';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

const isValidHttpUrl = (value) => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

export const isSupabaseConfigured =
  Boolean(supabaseUrl) &&
  Boolean(supabaseAnonKey) &&
  isValidHttpUrl(supabaseUrl) &&
  !supabaseUrl.includes('your-project-ref.supabase.co') &&
  supabaseAnonKey !== 'your-supabase-anon-key';

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

/**
 * Resolves a stored photo path to a displayable URL.
 * Supports both full public URLs and relative storage paths.
 */
export function resolvePhotoUrl(storagePath) {
  if (!storagePath) return null;
  if (/^https?:\/\//i.test(storagePath)) {
    return storagePath;
  }
  if (!supabase) return null;
  const { data } = supabase.storage.from(PHOTO_BUCKET).getPublicUrl(storagePath);
  return data?.publicUrl || null;
}

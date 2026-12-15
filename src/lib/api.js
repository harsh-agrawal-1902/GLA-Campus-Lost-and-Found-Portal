import {
  supabase,
  isSupabaseConfigured,
  ITEM_COLUMNS,
  PHOTO_COLUMNS,
  CLAIM_COLUMNS,
  PHOTO_BUCKET,
  resolvePhotoUrl,
} from './supabase';

function ensureConfigured() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      'Supabase client is not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file.'
    );
  }
}

/**
 * Fetches all items and safely merges their associated photos.
 */
export async function fetchItemsWithPhotos() {
  ensureConfigured();

  const { data: items, error: itemsError } = await supabase
    .from('items')
    .select(ITEM_COLUMNS)
    .order('id', { ascending: false });

  if (itemsError) {
    throw new Error(itemsError.message || 'Failed to load items from Supabase.');
  }

  const itemList = items || [];
  if (itemList.length === 0) {
    return [];
  }

  const itemIds = itemList.map((item) => item.id);
  const { data: photos, error: photosError } = await supabase
    .from('photos')
    .select(PHOTO_COLUMNS)
    .in('item_id', itemIds);

  // If photos fail to load (e.g. RLS), still return items gracefully without crashing
  const photoMap = new Map();
  if (!photosError && Array.isArray(photos)) {
    for (const photo of photos) {
      if (!photoMap.has(photo.item_id)) {
        photoMap.set(photo.item_id, resolvePhotoUrl(photo.storage_path));
      }
    }
  }

  return itemList.map((item) => ({
    ...item,
    photoUrl: photoMap.get(item.id) || null,
  }));
}

/**
 * Fetches a single item and its photo by item ID.
 */
export async function fetchItemById(itemId) {
  ensureConfigured();

  const { data: item, error: itemError } = await supabase
    .from('items')
    .select(ITEM_COLUMNS)
    .eq('id', itemId)
    .maybeSingle();

  if (itemError) {
    throw new Error(itemError.message || 'Failed to load item details.');
  }
  if (!item) {
    return null;
  }

  const { data: photos, error: photoError } = await supabase
    .from('photos')
    .select(PHOTO_COLUMNS)
    .eq('item_id', item.id)
    .limit(1);

  const photoUrl =
    !photoError && Array.isArray(photos) && photos.length > 0
      ? resolvePhotoUrl(photos[0].storage_path)
      : null;

  return {
    ...item,
    photoUrl,
  };
}

/**
 * Inserts a new item, optionally uploads its photo to bucket `item-photos`,
 * and records `{ item_id, storage_path: publicUrl }` in `photos`.
 */
export async function createItemWithOptionalPhoto({
  reporter_id,
  type,
  category,
  location,
  description,
  photoFile,
}) {
  ensureConfigured();

  const { data: createdItem, error: insertError } = await supabase
    .from('items')
    .insert([
      {
        reporter_id: reporter_id.trim(),
        type,
        category,
        location,
        description: description.trim(),
        status: 'Open',
      },
    ])
    .select(ITEM_COLUMNS)
    .single();

  if (insertError) {
    throw new Error(insertError.message || 'Failed to submit item report.');
  }

  let photoUrl = null;
  let photoError = null;

  if (photoFile) {
    try {
      const sanitizedName = photoFile.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const filePath = `item-${createdItem.id}/${Date.now()}-${sanitizedName}`;

      const { error: uploadError } = await supabase.storage
        .from(PHOTO_BUCKET)
        .upload(filePath, photoFile, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) {
        throw new Error(uploadError.message || 'Photo upload to storage failed.');
      }

      const { data: publicUrlData } = supabase.storage
        .from(PHOTO_BUCKET)
        .getPublicUrl(filePath);

      const publicUrl = publicUrlData?.publicUrl;
      if (!publicUrl) {
        throw new Error('Could not generate public URL for uploaded photo.');
      }

      const { error: photoInsertError } = await supabase
        .from('photos')
        .insert([
          {
            item_id: createdItem.id,
            storage_path: publicUrl,
          },
        ]);

      if (photoInsertError) {
        throw new Error(photoInsertError.message || 'Failed to save photo record.');
      }

      photoUrl = publicUrl;
    } catch (err) {
      photoError = err.message || 'Item was posted, but the photo could not be attached.';
    }
  }

  return {
    item: {
      ...createdItem,
      photoUrl,
    },
    photoError,
  };
}

/**
 * Submits a new claim for an item with status 'Pending'.
 */
export async function submitClaim({ item_id, claimant_id, private_proof }) {
  ensureConfigured();

  const { data: createdClaim, error } = await supabase
    .from('claims')
    .insert([
      {
        item_id,
        claimant_id: claimant_id.trim(),
        private_proof: private_proof.trim(),
        status: 'Pending',
      },
    ])
    .select(CLAIM_COLUMNS)
    .single();

  if (error) {
    throw new Error(error.message || 'Failed to submit claim.');
  }

  return createdClaim;
}

/**
 * Safely fetches claims and joins linked items and photos in memory
 * so PostgREST embedded-relationship issues never cause query failures.
 */
export async function fetchClaimsWithItems() {
  ensureConfigured();

  const { data: claims, error: claimsError } = await supabase
    .from('claims')
    .select(CLAIM_COLUMNS)
    .order('id', { ascending: false });

  if (claimsError) {
    throw new Error(claimsError.message || 'Failed to fetch claims.');
  }

  const claimList = claims || [];
  if (claimList.length === 0) {
    return [];
  }

  const itemIds = [...new Set(claimList.map((c) => c.item_id).filter(Boolean))];
  const itemsMap = new Map();

  if (itemIds.length > 0) {
    const { data: items, error: itemsError } = await supabase
      .from('items')
      .select(ITEM_COLUMNS)
      .in('id', itemIds);

    const { data: photos, error: photosError } = await supabase
      .from('photos')
      .select(PHOTO_COLUMNS)
      .in('item_id', itemIds);

    const photoMap = new Map();
    if (!photosError && Array.isArray(photos)) {
      for (const photo of photos) {
        if (!photoMap.has(photo.item_id)) {
          photoMap.set(photo.item_id, resolvePhotoUrl(photo.storage_path));
        }
      }
    }

    if (!itemsError && Array.isArray(items)) {
      for (const item of items) {
        itemsMap.set(item.id, {
          ...item,
          photoUrl: photoMap.get(item.id) || null,
        });
      }
    }
  }

  return claimList.map((claim) => ({
    ...claim,
    item: itemsMap.get(claim.item_id) || null,
  }));
}

/**
 * Staff action: Approves a claim and marks the linked item as 'Handed Over'.
 */
export async function approveClaimAndHandover({ claimId, itemId }) {
  ensureConfigured();

  const { data: updatedClaim, error: claimError } = await supabase
    .from('claims')
    .update({ status: 'Approved' })
    .eq('id', claimId)
    .select(CLAIM_COLUMNS)
    .single();

  if (claimError) {
    throw new Error(claimError.message || 'Failed to approve claim.');
  }

  if (itemId !== undefined && itemId !== null) {
    const { error: itemError } = await supabase
      .from('items')
      .update({ status: 'Handed Over' })
      .eq('id', itemId)
      .select(ITEM_COLUMNS)
      .single();

    if (itemError) {
      throw new Error(
        `Claim approved, but failed to update item status to Handed Over: ${itemError.message}`
      );
    }
  }

  return updatedClaim;
}

/**
 * Staff action: Rejects a claim.
 */
export async function rejectClaim({ claimId }) {
  ensureConfigured();

  const { data: updatedClaim, error } = await supabase
    .from('claims')
    .update({ status: 'Rejected' })
    .eq('id', claimId)
    .select(CLAIM_COLUMNS)
    .single();

  if (error) {
    throw new Error(error.message || 'Failed to reject claim.');
  }

  return updatedClaim;
}

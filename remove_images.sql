-- SQL Migration: Remove Image Functionality

-- 1. Remove image columns from food_listings
ALTER TABLE food_listings 
DROP COLUMN IF EXISTS image_url;

-- 2. Remove image columns from redistribution_requests
ALTER TABLE redistribution_requests 
DROP COLUMN IF EXISTS evidence_image,
DROP COLUMN IF EXISTS photo_url;

-- 3. Remove image columns from profiles
ALTER TABLE profiles 
DROP COLUMN IF EXISTS avatar_url,
DROP COLUMN IF EXISTS logo_url;

-- 4. Cleanup Storage (Optional but recommended if buckets are managed via SQL)
-- Note: This typically requires manual deletion of buckets in Supabase Dashboard 
-- to avoid leaving orphaned files, but we can drop policies here.
DROP POLICY IF EXISTS "Public Access" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated Upload" ON storage.objects;

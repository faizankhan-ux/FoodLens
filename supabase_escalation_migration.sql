
-- Add missing columns to redistribution_requests table for advanced operational workflow
ALTER TABLE redistribution_requests
ADD COLUMN IF NOT EXISTS support_type TEXT,
ADD COLUMN IF NOT EXISTS estimated_meals INTEGER,
ADD COLUMN IF NOT EXISTS quantity TEXT,
ADD COLUMN IF NOT EXISTS expiry_deadline TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS pickup_window TEXT,
ADD COLUMN IF NOT EXISTS storage_condition TEXT,
ADD COLUMN IF NOT EXISTS freshness_status TEXT,
ADD COLUMN IF NOT EXISTS preferred_ngo_type TEXT,
ADD COLUMN IF NOT EXISTS rescue_radius_km INTEGER,
ADD COLUMN IF NOT EXISTS volunteer_required BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS emergency_broadcast BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS contact_person TEXT,
ADD COLUMN IF NOT EXISTS contact_phone TEXT,
ADD COLUMN IF NOT EXISTS alternate_contact TEXT,
ADD COLUMN IF NOT EXISTS special_instructions TEXT,
ADD COLUMN IF NOT EXISTS transportation_needed BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS landmark TEXT,
ADD COLUMN IF NOT EXISTS organization_name TEXT;

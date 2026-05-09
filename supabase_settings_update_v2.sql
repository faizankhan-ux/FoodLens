-- Update Profiles Table for identity management
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS alternate_contact TEXT,
ADD COLUMN IF NOT EXISTS registration_id TEXT,
ADD COLUMN IF NOT EXISTS verification_status TEXT DEFAULT 'Pending',
ADD COLUMN IF NOT EXISTS city TEXT,
ADD COLUMN IF NOT EXISTS state TEXT,
ADD COLUMN IF NOT EXISTS postal_code TEXT;

-- Update User Settings Table for role-specific operational control
ALTER TABLE user_settings
-- Donor specific
ADD COLUMN IF NOT EXISTS accept_ngo_requests BOOLEAN DEFAULT TRUE,
ADD COLUMN IF NOT EXISTS auto_publish_urgent BOOLEAN DEFAULT FALSE,

-- NGO specific
ADD COLUMN IF NOT EXISTS accept_emergency_rescues BOOLEAN DEFAULT TRUE,
ADD COLUMN IF NOT EXISTS radius_restricted BOOLEAN DEFAULT TRUE;

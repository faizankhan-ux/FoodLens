
-- Redesign and Refine FoodLens Settings Schema

-- 1. Update Profiles Table
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS organization_type TEXT,
ADD COLUMN IF NOT EXISTS contact_person TEXT,
ADD COLUMN IF NOT EXISTS email TEXT,
ADD COLUMN IF NOT EXISTS service_landmark TEXT,
ADD COLUMN IF NOT EXISTS avatar_url TEXT,
ADD COLUMN IF NOT EXISTS description TEXT;

-- 2. Update User Settings Table for Operational Control
ALTER TABLE user_settings
-- Location & Radius
ADD COLUMN IF NOT EXISTS rescue_radius_km INTEGER DEFAULT 10,
ADD COLUMN IF NOT EXISTS nearby_partner_visibility BOOLEAN DEFAULT TRUE,

-- Notification Preferences
ADD COLUMN IF NOT EXISTS notify_realtime_rescue BOOLEAN DEFAULT TRUE,
ADD COLUMN IF NOT EXISTS notify_urgent_expiry BOOLEAN DEFAULT TRUE,
ADD COLUMN IF NOT EXISTS notify_ngo_response BOOLEAN DEFAULT TRUE,
ADD COLUMN IF NOT EXISTS notify_pickup_coordination BOOLEAN DEFAULT TRUE,
ADD COLUMN IF NOT EXISTS notify_ai_coordination BOOLEAN DEFAULT TRUE,
ADD COLUMN IF NOT EXISTS notify_escalation_broadcast BOOLEAN DEFAULT TRUE,

-- Operational Preferences (Role-Aware)
-- Donor Focus
ADD COLUMN IF NOT EXISTS default_pickup_window TEXT DEFAULT '1 hour',
ADD COLUMN IF NOT EXISTS preferred_ngo_types TEXT[], -- Array of types
ADD COLUMN IF NOT EXISTS auto_escalation_enabled BOOLEAN DEFAULT TRUE,
ADD COLUMN IF NOT EXISTS emergency_broadcast_enabled BOOLEAN DEFAULT TRUE,

-- Acceptor Focus
ADD COLUMN IF NOT EXISTS is_online BOOLEAN DEFAULT TRUE,
ADD COLUMN IF NOT EXISTS max_rescue_capacity INTEGER DEFAULT 100, -- in kg or units
ADD COLUMN IF NOT EXISTS volunteer_support_available BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS preferred_food_categories TEXT[],

-- AI Coordination Settings
ADD COLUMN IF NOT EXISTS ai_rescue_suggestions BOOLEAN DEFAULT TRUE,
ADD COLUMN IF NOT EXISTS ai_smart_urgency BOOLEAN DEFAULT TRUE,
ADD COLUMN IF NOT EXISTS ai_intelligent_matching BOOLEAN DEFAULT TRUE,
ADD COLUMN IF NOT EXISTS ai_message_generation BOOLEAN DEFAULT TRUE,
ADD COLUMN IF NOT EXISTS ai_priority_ranking BOOLEAN DEFAULT TRUE;

-- Add updated_at trigger if not already present
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_user_settings_updated_at ON user_settings;
CREATE TRIGGER update_user_settings_updated_at
    BEFORE UPDATE ON user_settings
    FOR EACH ROW
    EXECUTE PROCEDURE update_updated_at_column();

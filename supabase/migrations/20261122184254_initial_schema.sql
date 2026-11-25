
-- =============================================
-- ANIMAL LOCALIZATION
-- Initial migration
-- =============================================

-- Ensure PostGIS is available
CREATE EXTENSION IF NOT EXISTS postgis WITH SCHEMA extensions;


-- =============================================
-- TABLE: users
-- =============================================

CREATE TABLE public.users (
    -- Identifier linked to Supabase Auth
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,

    -- Profile information
    display_name TEXT NOT NULL,
    phone TEXT,
    phone_public BOOLEAN NOT NULL DEFAULT false,

    -- Account role and status
    platform_role TEXT NOT NULL DEFAULT 'user'
        CHECK (platform_role IN ('user', 'admin')),

    status TEXT NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'suspended')),

    -- Registration and update timestamps
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =============================================
-- TABLE: sightings
-- =============================================

CREATE TABLE public.sightings (
    -- Unique identifier
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- User who reported the sighting
    created_by UUID NOT NULL REFERENCES public.users(id),

    -- Related animal (optional)
    animal_id UUID,

    -- Actual date and time of the sighting
    sighting_date TIMESTAMPTZ NOT NULL,

    -- Geographic location of the sighting
    location extensions.geography(Point, 4326) NOT NULL,

    -- Source of the location
    location_source TEXT NOT NULL
        CHECK (location_source IN ('gps', 'manual')),

    -- Animal species
    species TEXT NOT NULL,

    -- Primary color of the animal
    primary_color TEXT,

    -- Animal size category
    size TEXT
        CHECK (size IN ('small', 'medium', 'large')),
    
    -- Condition of the animal at the time of sighting
    animal_condition TEXT NOT NULL
        CHECK (animal_condition IN ('apparently_healthy', 'injured', 'unknown', 'dead')),

    -- Additional details about the sighting
    description TEXT,

    -- Whether the exact location should be restricted from public view
    location_restricted BOOLEAN NOT NULL DEFAULT true,

    -- Status ofthe sighting report
    status TEXT NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'archived', 'hidden')),

    -- Timestamps for record creation and updates
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()

);

-- =============================================
-- TABLE: photos
-- =============================================

CREATE TABLE public.photos (

    -- Unique identifier
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    --User who uploaded the photo of the animal
    uploaded_by UUID NOT NULL REFERENCES public.users(id),

    -- Associated sighting
    sighting_id UUID NOT NULL REFERENCES public.sightings(id),

    --Storage information for the photo
    storage_bucket TEXT NOT NULL,
    storage_path TEXT NOT NULL,

    -- Image metadata
    mime_type TEXT NOT NULL 
        CHECK (mime_type IN ('image/jpeg', 'image/png', 'image/webp')),

    size_bytes BIGINT NOT NULL CHECK (size_bytes > 0),
    width INT NOT NULL CHECK (width > 0),
    height INT NOT NULL CHECK (height > 0),

    -- Order in which the photo should be displayed relative to other photos of the same sighting
    display_order INT NOT NULL DEFAULT 0 
        CHECK (display_order >= 0),

    -- Date and time when the photo was uploaded
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

     -- Prevent duplicate storage paths
    CONSTRAINT uq_photos_storage_path
        UNIQUE (storage_bucket, storage_path)
);

-- =============================================
-- INDEXES: sightings
-- =============================================

-- Spatial index for geographic searches
CREATE INDEX idx_sightings_location
ON public.sightings
USING GIST (location);

-- Index for filtering sightings by status and date
CREATE INDEX idx_sightings_status_date
ON public.sightings (status, sighting_date DESC);

-- Index for retrieving sightings created by a user
CREATE INDEX idx_sightings_created_by
ON public.sightings (created_by);

-- =============================================
-- INDEXES: photos
-- =============================================

-- Index for retrieving photos by sighting
CREATE INDEX idx_photos_sighting_id
ON public.photos (sighting_id);

-- =============================================
-- FUNCTION: update updated_at
-- =============================================

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$;

-- =============================================
-- TRIGGERS: automatic timestamp updates
-- =============================================

CREATE TRIGGER set_users_updated_at
BEFORE UPDATE ON public.users
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER set_sightings_updated_at
BEFORE UPDATE ON public.sightings
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();



-- =============================================
-- SECURITY: enable Row Level Security
-- =============================================

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sightings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.photos ENABLE ROW LEVEL SECURITY;

-- Table for certified IFMS auditors (public read access)
CREATE TABLE public.certified_auditors (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  certification_id TEXT NOT NULL UNIQUE,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  specialization TEXT NOT NULL,
  region TEXT NOT NULL,
  validity_date DATE NOT NULL,
  photo_url TEXT,
  bio TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Public read access (no auth required to view auditors)
ALTER TABLE public.certified_auditors ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active certified auditors"
  ON public.certified_auditors
  FOR SELECT
  USING (is_active = true);

-- Insert sample data
INSERT INTO public.certified_auditors (certification_id, first_name, last_name, specialization, region, validity_date) VALUES
  ('CIFMS-2024-001', 'Marc', 'Dubois', 'Transport & Logistique', 'France', '2027-06-30'),
  ('CIFMS-2024-002', 'Amara', 'Koné', 'BTP & Travaux Publics', 'Côte d''Ivoire', '2027-06-30'),
  ('CIFMS-2024-003', 'Sophie', 'Van den Berg', 'Industrie & Mines', 'Belgique', '2027-06-30');

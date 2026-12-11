ALTER TABLE public.proyectos
ADD COLUMN IF NOT EXISTS precio_obra NUMERIC(12,2)
NOT NULL DEFAULT 0
CHECK (precio_obra >= 0);
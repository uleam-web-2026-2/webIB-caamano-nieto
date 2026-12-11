CREATE TABLE public.compras (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    proyecto_id BIGINT NOT NULL UNIQUE
        REFERENCES public.proyectos(id),

    comprador_id UUID NOT NULL
        REFERENCES auth.users(id),

    vendedor_id UUID NOT NULL
        REFERENCES auth.users(id),

    precio NUMERIC(12,2) NOT NULL
        CHECK (precio > 0),

    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (comprador_id <> vendedor_id)
);

ALTER TABLE public.compras
ENABLE ROW LEVEL SECURITY;

-- Permitir consultar únicamente las compras y ventas propias
CREATE POLICY "Consultar compras y ventas propias"
ON public.compras
FOR SELECT
TO authenticated
USING (
    comprador_id = auth.uid()
    OR vendedor_id = auth.uid()
);

-- Impedir modificaciones directas desde el cliente
REVOKE INSERT, UPDATE, DELETE, TRUNCATE
ON public.compras
FROM PUBLIC, anon, authenticated;

GRANT SELECT
ON public.compras
TO authenticated;

CREATE OR REPLACE FUNCTION public.comprar_obra(
    p_proyecto_id BIGINT,
    p_precio NUMERIC
)
RETURNS BIGINT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    comprador UUID := auth.uid();
    obra public.proyectos%ROWTYPE;
    compra_id BIGINT;

BEGIN

    IF comprador IS NULL THEN
        RAISE EXCEPTION 'Debe iniciar sesión.';
    END IF;

    SELECT *
    INTO obra
    FROM public.proyectos
    WHERE id = p_proyecto_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'La obra no existe.';
    END IF;

    IF obra.usuario_id = comprador THEN
        RAISE EXCEPTION 'No puede comprar su propia obra.';
    END IF;

    IF obra.estado NOT IN ('finalizado', 'pagado') THEN
        RAISE EXCEPTION 'La obra no está disponible para comprar.';
    END IF;

    IF obra.precio_obra IS NULL OR obra.precio_obra <= 0 THEN
        RAISE EXCEPTION 'La obra no tiene un precio válido.';
    END IF;

    IF p_precio IS DISTINCT FROM obra.precio_obra THEN
        RAISE EXCEPTION 'El precio de la obra ha cambiado.';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM public.compras
        WHERE proyecto_id = p_proyecto_id
    ) THEN
        RAISE EXCEPTION 'Esta obra ya fue vendida.';
    END IF;

    INSERT INTO public.compras (
        proyecto_id,
        comprador_id,
        vendedor_id,
        precio
    )
    VALUES (
        obra.id,
        comprador,
        obra.usuario_id,
        obra.precio_obra
    )
    RETURNING id INTO compra_id;

    RETURN compra_id;

END;
$$;

REVOKE ALL ON FUNCTION public.comprar_obra(BIGINT, NUMERIC)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.comprar_obra(BIGINT, NUMERIC)
TO authenticated;

CREATE OR REPLACE FUNCTION public.obras_vendidas()
RETURNS TABLE (proyecto_id BIGINT)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT compras.proyecto_id
    FROM public.compras;
$$;

REVOKE ALL ON FUNCTION public.obras_vendidas()
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.obras_vendidas()
TO anon, authenticated;
const CLAVE_CUPON = 'virtualart.cupon';

export interface Cupon {
    codigo: string;
    origen: string;
}

export function recibirCupon(): Cupon | null {

    // Eliminar el almacenamiento anterior
    localStorage.removeItem(CLAVE_CUPON);

    const url = new URL(window.location.href);

    const ref = url.searchParams.get('ref')
        ?.trim()
        .toLowerCase();

    const origenes = [
        'instagram',
        'facebook',
        'tiktok'
    ];

    if (url.searchParams.has('ref')) {

        // Eliminar referencia de la URL
        url.searchParams.delete('ref');

        window.history.replaceState(
            window.history.state,
            '',
            url.pathname + url.search + url.hash
        );

        if (ref && origenes.includes(ref)) {

            const nuevo: Cupon = {
                codigo: 'BIENVENIDA10',
                origen: ref
            };

            sessionStorage.setItem(
                CLAVE_CUPON,
                JSON.stringify(nuevo)
            );

            return nuevo;
        }
    }

    const guardado =
        sessionStorage.getItem(CLAVE_CUPON);

    if (!guardado) return null;

    try {

        return JSON.parse(guardado) as Cupon;

    } catch {

        sessionStorage.removeItem(CLAVE_CUPON);

        return null;
    }
}

export function gastarCupon(): void {

    sessionStorage.removeItem(CLAVE_CUPON);

    localStorage.removeItem(CLAVE_CUPON);

    window.dispatchEvent(
        new Event('cupon-actualizado')
    );
}
const CLAVE_CUPON = 'virtualart.cupon';

export interface Cupon {
    codigo: string;
    origen: string;
}

export function recibirCupon(): Cupon | null {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get('ref')?.trim();

    if (ref) {
        const nuevo: Cupon = {
            codigo: 'BIENVENIDA10',
            origen: ref
        };
        localStorage.setItem(CLAVE_CUPON, JSON.stringify(nuevo));
        return nuevo;
    }

    const guardado = localStorage.getItem(CLAVE_CUPON);
    if (!guardado) return null;

    try {
        return JSON.parse(guardado) as Cupon;
    } catch {
        localStorage.removeItem(CLAVE_CUPON);
        return null;
    }
}

export function gastarCupon(): void {
    localStorage.removeItem(CLAVE_CUPON);
}
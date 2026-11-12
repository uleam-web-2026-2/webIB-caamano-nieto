export const URL_BASE: string = import.meta.env.VITE_SUPABASE_URL;
export const CLAVE_PUBLICA: string = import.meta.env.VITE_SUPABASE_ANON_KEY;

export function cabeceras(token?: string | null): Record<string, string> {
    const lista: Record<string, string> = {
        apikey: CLAVE_PUBLICA,
        'Content-Type': 'application/json'
    };

    if (token) {
        lista['Authorization'] = 'Bearer ' + token;
    }

    return lista;
}
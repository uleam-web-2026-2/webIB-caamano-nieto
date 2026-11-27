export type EstadoProyecto = 'borrador' | 'publicado' | 'finalizado';

export const ESTADOS: EstadoProyecto[] = ['borrador', 'publicado', 'finalizado'];

export function nombreEstado(estado: EstadoProyecto): string {
    if (estado === 'borrador') return 'Borrador';
    if (estado === 'publicado') return 'Publicado';
    return 'Finalizado';
}

export function puedeCambiar(actual: EstadoProyecto, nuevo: EstadoProyecto): boolean {
    if (actual === 'borrador' && nuevo === 'publicado') return true;
    if (actual === 'publicado' && nuevo === 'finalizado') return true;
    return false;
}
import type { EstadoProyecto } from '../tipos';

export const COSTO_PROMOCION = 15;

export const ESTADOS: EstadoProyecto[] = [
    'borrador',
    'publicado',
    'finalizado',
    'pagado'
];

// Estados a los que se llega pulsando un botón. A "pagado" solo se llega pagando.
export const MANUALES: EstadoProyecto[] = [
    'borrador',
    'publicado',
    'finalizado'
];

export function nombreEstado(estado: EstadoProyecto): string {
    if (estado === 'borrador') return 'Borrador';
    if (estado === 'publicado') return 'Publicado';
    if (estado === 'finalizado') return 'Finalizado';
    return 'Pagado';
}

export function puedeCambiar(actual: EstadoProyecto, nuevo: EstadoProyecto): boolean {
    if (actual === 'borrador' && nuevo === 'publicado') return true;
    if (actual === 'publicado' && nuevo === 'finalizado') return true;
    return false;
}

export function puedePagar(estado: EstadoProyecto, costo: number): boolean {
    return estado === 'finalizado' && costo > 0;
}

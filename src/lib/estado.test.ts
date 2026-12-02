
import { describe, it, expect } from 'vitest';

import { puedeCambiar, nombreEstado } from './estado';

describe('puedeCambiar', () => {

    it('permite pasar de borrador a publicado', () => {
        expect(puedeCambiar('borrador', 'publicado')).toBe(true);
    });

    it('permite pasar de publicado a finalizado', () => {
        expect(puedeCambiar('publicado', 'finalizado')).toBe(true);
    });

    it('rechaza pasar de borrador a finalizado', () => {
        expect(puedeCambiar('borrador', 'finalizado')).toBe(false);
    });

    it('rechaza pasar de publicado a borrador', () => {
        expect(puedeCambiar('publicado', 'borrador')).toBe(false);
    });

    it('rechaza pasar de finalizado a borrador', () => {
        expect(puedeCambiar('finalizado', 'borrador')).toBe(false);
    });

    it('rechaza pasar de finalizado a publicado', () => {
        expect(puedeCambiar('finalizado', 'publicado')).toBe(false);
    });

    it('rechaza mantener el estado borrador', () => {
        expect(puedeCambiar('borrador', 'borrador')).toBe(false);
    });

    it('rechaza mantener el estado publicado', () => {
        expect(puedeCambiar('publicado', 'publicado')).toBe(false);
    });

    it('rechaza mantener el estado finalizado', () => {
        expect(puedeCambiar('finalizado', 'finalizado')).toBe(false);
    });

});

describe('nombreEstado', () => {

    it('muestra correctamente el nombre de borrador', () => {
        expect(nombreEstado('borrador')).toBe('Borrador');
    });

    it('muestra correctamente el nombre de publicado', () => {
        expect(nombreEstado('publicado')).toBe('Publicado');
    });

    it('muestra correctamente el nombre de finalizado', () => {
        expect(nombreEstado('finalizado')).toBe('Finalizado');
    });

});

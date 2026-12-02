
import { describe, it, expect } from 'vitest';

import { validarProyecto } from './validaciones';

describe('validarProyecto', () => {

    it('acepta un proyecto correcto', () => {
        expect(
            validarProyecto(
                'Atardecer en Manta',
                'Pintura',
                'Paisaje artístico'
            )
        ).toEqual({
            titulo: '',
            tipoArte: '',
            descripcion: ''
        });
    });

    it('rechaza un título vacío', () => {
        expect(
            validarProyecto('', 'Pintura', '').titulo
        ).not.toBe('');
    });

    it('rechaza un título con solo espacios', () => {
        expect(
            validarProyecto('   ', 'Pintura', '').titulo
        ).not.toBe('');
    });

    it('rechaza un título de 2 caracteres', () => {
        expect(
            validarProyecto('AB', 'Pintura', '').titulo
        ).not.toBe('');
    });

    it('acepta un título de 3 caracteres', () => {
        expect(
            validarProyecto('Arte'.slice(0, 3), 'Pintura', '').titulo
        ).toBe('');
    });

    it('acepta un título de 100 caracteres', () => {
        expect(
            validarProyecto('A'.repeat(100), 'Pintura', '').titulo
        ).toBe('');
    });

    it('rechaza un título de 101 caracteres', () => {
        expect(
            validarProyecto('A'.repeat(101), 'Pintura', '').titulo
        ).not.toBe('');
    });

    it('rechaza un tipo de arte vacío', () => {
        expect(
            validarProyecto('Paisaje', '', '').tipoArte
        ).not.toBe('');
    });

    it('rechaza un tipo de arte con solo espacios', () => {
        expect(
            validarProyecto('Paisaje', '   ', '').tipoArte
        ).not.toBe('');
    });

    it('acepta una descripción vacía', () => {
        expect(
            validarProyecto('Paisaje', 'Pintura', '').descripcion
        ).toBe('');
    });

    it('acepta una descripción de 500 caracteres', () => {
        expect(
            validarProyecto(
                'Paisaje',
                'Pintura',
                'A'.repeat(500)
            ).descripcion
        ).toBe('');
    });

    it('rechaza una descripción de 501 caracteres', () => {
        expect(
            validarProyecto(
                'Paisaje',
                'Pintura',
                'A'.repeat(501)
            ).descripcion
        ).not.toBe('');
    });

});

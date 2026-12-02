
export function validarProyecto(
    titulo: string,
    tipoArte: string,
    descripcion: string
) {
    const errores = {
        titulo: '',
        tipoArte: '',
        descripcion: ''
    };

    if (titulo.trim().length < 3) {
        errores.titulo =
            'El título debe tener al menos 3 caracteres.';

    } else if (titulo.trim().length > 100) {
        errores.titulo =
            'El título no puede superar los 100 caracteres.';
    }

    if (tipoArte.trim() === '') {
        errores.tipoArte =
            'Debes ingresar un tipo de arte.';
    }

    if (descripcion.length > 500) {
        errores.descripcion =
            'La descripción no puede superar los 500 caracteres.';
    }

    return errores;
}

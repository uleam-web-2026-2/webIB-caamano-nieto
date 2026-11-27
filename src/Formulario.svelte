
<script lang="ts">
    import { onMount } from 'svelte';

    import { URL_BASE } from './lib/rest';

    import {
        peticionRest,
        SesionVencida
    } from './lib/http';

    import { sesion } from './stores/sesion.svelte';

    import type {
        DinamicaResumen,
        Borrador
    } from './tipos';

    const CLAVE_BORRADOR = 'virtualart.borrador';

    let {
        alRegistrar = () => {}
    }: {
        alRegistrar?: () => void | Promise<void>;
    } = $props();

    let dinamicas = $state<DinamicaResumen[]>([]);
    let cargandoDinamicas = $state(true);
    let errorDinamicas = $state('');

    let titulo = $state('');
    let tipoArte = $state('');
    let descripcion = $state('');
    let dinamicaId = $state('');

    let enviando = $state(false);
    let mensaje = $state('');
    let esError = $state(false);
    let hayBorrador = $state(false);

    let errores = $state({
        titulo: '',
        tipoArte: '',
        descripcion: ''
    });

    // Validaciones del formulario
    function validar(): boolean {
        errores = {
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

        return (
            errores.titulo === '' &&
            errores.tipoArte === '' &&
            errores.descripcion === ''
        );
    }

    // Recuperar borrador
    function leerBorrador() {
        const guardado = sessionStorage.getItem(CLAVE_BORRADOR);

        if (guardado === null) return;

        try {
            const dato = JSON.parse(guardado) as Partial<Borrador>;

            titulo = typeof dato.titulo === 'string'
                ? dato.titulo : '';

            tipoArte = typeof dato.tipoArte === 'string'
                ? dato.tipoArte : '';

            descripcion = typeof dato.descripcion === 'string'
                ? dato.descripcion : '';

            dinamicaId = typeof dato.dinamicaId === 'string'
                ? dato.dinamicaId : '';

            hayBorrador = Boolean(
                titulo || tipoArte || descripcion || dinamicaId
            );

        } catch (error) {
            console.error('Borrador corrupto:', error);

            sessionStorage.removeItem(CLAVE_BORRADOR);
        }
    }

    // Guardar borrador automáticamente
    function guardarBorrador() {
        const vacio =
            titulo.trim() === '' &&
            tipoArte.trim() === '' &&
            descripcion.trim() === '' &&
            dinamicaId === '';

        if (vacio) {
            sessionStorage.removeItem(CLAVE_BORRADOR);

            hayBorrador = false;
            return;
        }

        const borrador: Borrador = {
            titulo,
            tipoArte,
            descripcion,
            dinamicaId
        };

        sessionStorage.setItem(
            CLAVE_BORRADOR,
            JSON.stringify(borrador)
        );

        hayBorrador = true;
    }

    // Limpiar formulario y borrador
    function limpiarBorrador() {
        sessionStorage.removeItem(CLAVE_BORRADOR);

        titulo = '';
        tipoArte = '';
        descripcion = '';
        dinamicaId = '';

        hayBorrador = false;
        mensaje = '';
        esError = false;

        errores = {
            titulo: '',
            tipoArte: '',
            descripcion: ''
        };
    }

    // Cargar dinámicas desde Supabase
    async function cargarDinamicas() {
        cargandoDinamicas = true;
        errorDinamicas = '';

        const url =
            `${URL_BASE}/rest/v1/dinamicas?select=id,nombre&order=nombre.asc`;

        try {
            let respuesta: Response;

            try {
                respuesta = await peticionRest(url);

            } catch (error) {

                if (!(error instanceof SesionVencida)) {
                    throw error;
                }

                esError = true;

                mensaje =
                    'Su sesión venció. Inicie sesión otra vez.';

                // Reintentar la consulta pública una sola vez
                respuesta = await peticionRest(url);
            }

            if (!respuesta.ok) {
                throw new Error(
                    'Supabase respondió ' + respuesta.status
                );
            }

            dinamicas = await respuesta.json();

        } catch (error) {

            console.error('Error al cargar dinámicas:', error);

            errorDinamicas =
                'No se pudieron cargar las dinámicas.';

        } finally {
            cargandoDinamicas = false;
        }
    }

    // Registrar proyecto
    async function registrarProyecto(evento: SubmitEvent) {
        evento.preventDefault();

        if (enviando) return;

        mensaje = '';
        esError = false;

        // Validar antes de enviar
        if (!validar()) {
            esError = true;
            mensaje = 'Corrige los campos indicados.';
            return;
        }

        // Comprobar autenticación compartida
        if (!sesion.autenticado) {
            esError = true;

            mensaje =
                'Debes iniciar sesión para registrar un proyecto.';

            return;
        }

        enviando = true;

        // Conservar los datos antes de enviar
        guardarBorrador();

        try {
            const respuesta = await peticionRest(
                `${URL_BASE}/rest/v1/proyectos`,
                {
                    method: 'POST',

                    headers: {
                        Prefer: 'return=representation'
                    },

                    body: JSON.stringify({
                        titulo: titulo.trim(),
                        tipo_arte: tipoArte.trim(),
                        descripcion: descripcion.trim() || null,
                        estado: 'borrador',
                        dinamica_id: dinamicaId
                            ? Number(dinamicaId)
                            : null
                    })
                }
            );

            if (!respuesta.ok) {
                esError = true;

                mensaje =
                    `No se pudo registrar el proyecto (respondió ${respuesta.status}).`;

                return;
            }

            const filas = await respuesta.json();

            if (!Array.isArray(filas) || filas.length === 0) {
                esError = true;

                mensaje =
                    'No se pudo confirmar el registro del proyecto.';

                return;
            }

            limpiarBorrador();

            mensaje = 'Proyecto registrado correctamente.';

            // Actualizar listado
            try {
                await alRegistrar();

            } catch (error) {
                console.error('Error al actualizar listado:', error);

                mensaje =
                    'Proyecto registrado, pero no se pudo actualizar el listado.';
            }

        } catch (error) {

            esError = true;

            if (error instanceof SesionVencida) {

                mensaje =
                    'Su sesión venció. Inicie sesión nuevamente. Su borrador se ha conservado.';

                return;
            }

            console.error('Error al registrar proyecto:', error);

            mensaje =
                'Error de conexión al guardar el proyecto.';

        } finally {
            enviando = false;
        }
    }

    onMount(() => {
        leerBorrador();
        cargarDinamicas();
    });
</script>

<h2>Registrar nuevo proyecto</h2>

<form
    onsubmit={registrarProyecto}
    oninput={guardarBorrador}
    onchange={guardarBorrador}
    novalidate
>
    <label for="titulo">Título del proyecto</label>

    <input
        id="titulo"
        name="titulo"
        type="text"
        bind:value={titulo}
        aria-invalid={Boolean(errores.titulo)}
        aria-describedby={errores.titulo ? 'error-titulo' : undefined}
        disabled={enviando}
        required
    />

    {#if errores.titulo}
        <p id="error-titulo" class="error-campo">
            {errores.titulo}
        </p>
    {/if}

    <label for="tipo_arte">Tipo de arte</label>

    <input
        id="tipo_arte"
        name="tipo_arte"
        type="text"
        placeholder="Ej. Ilustración digital, Fotografía, Pintura"
        bind:value={tipoArte}
        aria-invalid={Boolean(errores.tipoArte)}
        aria-describedby={errores.tipoArte ? 'error-tipo' : undefined}
        disabled={enviando}
        required
    />

    {#if errores.tipoArte}
        <p id="error-tipo" class="error-campo">
            {errores.tipoArte}
        </p>
    {/if}

    <label for="dinamica">Dinámica artística</label>

    <select
        id="dinamica"
        name="dinamica"
        bind:value={dinamicaId}
        disabled={cargandoDinamicas || enviando || Boolean(errorDinamicas)}
    >
        <option value="">Sin dinámica</option>

        {#each dinamicas as d (d.id)}
            <option value={String(d.id)}>
                {d.nombre}
            </option>
        {/each}
    </select>

    {#if cargandoDinamicas}

        <p role="status">Cargando dinámicas...</p>

    {:else if errorDinamicas}

        <p role="alert">{errorDinamicas}</p>

        <button
            type="button"
            onclick={cargarDinamicas}
            disabled={enviando}
        >
            Reintentar dinámicas
        </button>

    {/if}

    <label for="descripcion">Descripción</label>

    <textarea
        id="descripcion"
        name="descripcion"
        rows="3"
        bind:value={descripcion}
        aria-invalid={Boolean(errores.descripcion)}
        aria-describedby={errores.descripcion
            ? 'contador-descripcion error-descripcion'
            : 'contador-descripcion'}
        disabled={enviando}
    ></textarea>

    <small id="contador-descripcion">
        {descripcion.length}/500 caracteres
    </small>

    {#if errores.descripcion}
        <p id="error-descripcion" class="error-campo">
            {errores.descripcion}
        </p>
    {/if}

    <div style="display: flex; gap: 10px; align-items: center; margin-top: 12px; flex-wrap: wrap;">

        <button
            type="submit"
            disabled={enviando || cargandoDinamicas || Boolean(errorDinamicas)}
        >
            {enviando ? 'Guardando...' : 'Guardar proyecto'}
        </button>

        {#if hayBorrador}
            <button
                type="button"
                onclick={limpiarBorrador}
                disabled={enviando}
            >
                Descartar borrador
            </button>
        {/if}

    </div>
</form>

{#if mensaje}
    <p role={esError ? 'alert' : 'status'}>
        {mensaje}
    </p>
{/if}

<style>
    .error-campo {
        color: #b42318;
        font-size: 0.85rem;
        margin: 4px 0 10px;
    }

    input[aria-invalid="true"],
    textarea[aria-invalid="true"] {
        border: 2px solid #b42318;
    }

    small {
        display: block;
        margin-top: 4px;
        color: #526663;
    }
</style>

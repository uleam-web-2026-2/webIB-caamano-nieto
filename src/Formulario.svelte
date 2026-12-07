
<script lang="ts">
    import { onMount } from 'svelte';

    import { URL_BASE } from './lib/rest';

    import {
        peticionRest,
        SesionVencida
    } from './lib/http';

    import {
        guardarPendiente,
        obtenerPendientes,
        sincronizarPendientes
    } from './lib/colaProyectos';

    import type {
        ProyectoPendiente
    } from './lib/colaProyectos';

    import { validarProyecto } from './lib/validaciones';

    import { sesion } from './stores/sesion.svelte';

    import Asistente from './components/Asistente.svelte';

    import type {
        DinamicaResumen,
        Borrador
    } from './tipos';

    const CLAVE_BORRADOR =
        `virtualart.borrador.${sesion.usuarioId ?? 'anonimo'}`;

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

    let conectado = $state(navigator.onLine);

    let errores = $state({
        titulo: '',
        tipoArte: '',
        descripcion: ''
    });

    // Validaciones del formulario
    function validar(): boolean {

        errores = validarProyecto(
            titulo,
            tipoArte,
            descripcion
        );

        return (
            errores.titulo === '' &&
            errores.tipoArte === '' &&
            errores.descripcion === ''
        );
    }

    // Recuperar borrador
    function leerBorrador() {

        const guardado =
            sessionStorage.getItem(CLAVE_BORRADOR);

        if (guardado === null) return;

        try {

            const dato =
                JSON.parse(guardado) as Partial<Borrador>;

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

                respuesta = await peticionRest(url);
            }

            if (!respuesta.ok) {

                throw new Error(
                    'Supabase respondió ' + respuesta.status
                );
            }

            dinamicas = await respuesta.json();

        } catch (error) {

            console.error(
                'Error al cargar dinámicas:',
                error
            );

            errorDinamicas =
                'No se pudieron cargar las dinámicas. Puede registrar el proyecto sin seleccionar una.';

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

        // Validar antes de guardar
        if (!validar()) {

            esError = true;

            mensaje = 'Corrige los campos indicados.';

            return;
        }

        // Comprobar autenticación
        const usuarioId = sesion.usuarioId;

        if (!sesion.autenticado || !usuarioId) {

            esError = true;

            mensaje =
                'Debes iniciar sesión para registrar un proyecto.';

            return;
        }

        enviando = true;

        try {

            // Conservar los datos del formulario
            guardarBorrador();

            // Crear una operación única
            const proyecto: ProyectoPendiente = {

                operacion_id: crypto.randomUUID(),

                usuario_id: usuarioId,

                titulo: titulo.trim(),

                tipo_arte: tipoArte.trim(),

                descripcion: descripcion.trim() || null,

                estado: 'borrador',

                dinamica_id: dinamicaId
                    ? Number(dinamicaId)
                    : null
            };

            // Guardar primero en IndexedDB
            await guardarPendiente(proyecto);

            // Limpiar formulario
            limpiarBorrador();

            // Comprobar conexión
            if (!navigator.onLine) {

                mensaje =
                    'Proyecto guardado sin conexión. Se sincronizará cuando vuelva internet.';

                return;
            }

            // Intentar sincronizar con Supabase
            mensaje = 'Sincronizando proyecto...';

            await sincronizarPendientes();

            // Comprobar si continúa pendiente
            const pendientes =
                await obtenerPendientes(usuarioId);

            const siguePendiente = pendientes.some(
                (p) => p.operacion_id === proyecto.operacion_id
            );

            if (siguePendiente) {

                mensaje =
                    'Proyecto guardado localmente. Pendiente de sincronización con Supabase.';

                return;
            }

            mensaje =
                'Proyecto registrado correctamente.';

            // Actualizar listado
            try {

                await alRegistrar();

            } catch (error) {

                console.error(
                    'Error al actualizar listado:',
                    error
                );

                mensaje =
                    'Proyecto registrado, pero no se pudo actualizar el listado.';
            }

        } catch (error) {

            esError = true;

            console.error(
                'Error al guardar proyecto:',
                error
            );

            mensaje =
                'No se pudo completar la operación. Revise los proyectos pendientes antes de volver a registrar.';

        } finally {

            enviando = false;
        }
    }

    // Detectar cambios de conexión
    function actualizarConexion() {

        conectado = navigator.onLine;

        if (conectado) {
            cargarDinamicas();
        }
    }

    onMount(() => {

        leerBorrador();

        cargarDinamicas();

        window.addEventListener(
            'online',
            actualizarConexion
        );

        window.addEventListener(
            'offline',
            actualizarConexion
        );

        return () => {

            window.removeEventListener(
                'online',
                actualizarConexion
            );

            window.removeEventListener(
                'offline',
                actualizarConexion
            );
        };
    });
</script>

<h2>Registrar nuevo proyecto</h2>

{#if !conectado}

    <div class="aviso-offline" role="status">

        <strong>Sin conexión a internet.</strong>

        <p>
            Puedes registrar tu proyecto.
            Se guardará en este dispositivo hasta recuperar
            la conexión.
        </p>

    </div>

{/if}

<form
    onsubmit={registrarProyecto}
    oninput={guardarBorrador}
    onchange={guardarBorrador}
    novalidate
>

    <label for="titulo">
        Título del proyecto
    </label>

    <input
        id="titulo"
        name="titulo"
        type="text"
        bind:value={titulo}
        aria-invalid={Boolean(errores.titulo)}
        aria-describedby={errores.titulo
            ? 'error-titulo'
            : undefined}
        disabled={enviando}
        required
    />

    {#if errores.titulo}

        <p id="error-titulo" class="error-campo">
            {errores.titulo}
        </p>

    {/if}

    <label for="tipo_arte">
        Tipo de arte
    </label>

    <input
        id="tipo_arte"
        name="tipo_arte"
        type="text"
        placeholder="Ej. Ilustración digital, Fotografía, Pintura"
        bind:value={tipoArte}
        aria-invalid={Boolean(errores.tipoArte)}
        aria-describedby={errores.tipoArte
            ? 'error-tipo'
            : undefined}
        disabled={enviando}
        required
    />

    {#if errores.tipoArte}

        <p id="error-tipo" class="error-campo">
            {errores.tipoArte}
        </p>

    {/if}

    <label for="dinamica">
        Dinámica artística
    </label>

    <select
        id="dinamica"
        name="dinamica"
        bind:value={dinamicaId}
        disabled={cargandoDinamicas ||
            enviando ||
            Boolean(errorDinamicas)}
    >

        <option value="">Sin dinámica</option>

        {#if dinamicaId && !dinamicas.some(
            (d) => String(d.id) === dinamicaId
        )}

            <option value={dinamicaId}>
                Dinámica seleccionada anteriormente
            </option>

        {/if}

        {#each dinamicas as d (d.id)}

            <option value={String(d.id)}>
                {d.nombre}
            </option>

        {/each}

    </select>

    {#if cargandoDinamicas}

        <p role="status">
            Cargando dinámicas...
        </p>

    {:else if errorDinamicas}

        <p role="status">
            {errorDinamicas}
        </p>

        {#if conectado}

            <button
                type="button"
                onclick={cargarDinamicas}
                disabled={enviando}
            >
                Reintentar dinámicas
            </button>

        {/if}

    {/if}

    <label for="descripcion">
        Descripción
    </label>

    {#if conectado && !enviando}

        <Asistente
            {titulo}
            {tipoArte}
            alAplicar={(propuesta) => {

                titulo = propuesta.titulo;

                descripcion = propuesta.descripcion;

                guardarBorrador();
            }}
        />

    {:else if !conectado}

        <p class="nota-offline">

            El asistente de inteligencia artificial
            necesita conexión a internet.
            Puedes redactar la descripción manualmente.

        </p>

    {/if}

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

    <div class="acciones-formulario">

        <button
            type="submit"
            disabled={enviando}
        >

            {enviando
                ? 'Guardando...'
                : conectado
                    ? 'Guardar proyecto'
                    : 'Guardar sin conexión'}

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

    .aviso-offline {
        background-color: #fff4dc;
        border: 1px solid #d6a54c;
        border-left: 5px solid #b7791f;
        border-radius: 8px;
        padding: 14px 18px;
        margin-bottom: 16px;
        color: #704b10;
    }

    .aviso-offline p {
        margin: 6px 0 0;
    }

    .nota-offline {
        color: #475569;
        font-size: 0.85rem;
    }

    .acciones-formulario {
        display: flex;
        gap: 10px;
        align-items: center;
        margin-top: 12px;
        flex-wrap: wrap;
    }

</style>

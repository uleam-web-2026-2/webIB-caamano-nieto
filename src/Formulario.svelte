<script lang="ts">
    import { onMount } from 'svelte';
    import { registrarEvento } from './lib/analitica';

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
    import { validarImagen } from './lib/imagenes';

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
    let precioObra = $state<number | undefined>(0);
    let errorPrecio = $state('');

    let imagen = $state<File | null>(null);
    let vistaPrevia = $state('');
    let errorImagen = $state('');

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

    // Validar formulario
    function validar(): boolean {

        errores = validarProyecto(
            titulo,
            tipoArte,
            descripcion
        );

        errorPrecio = '';

        if (precioObra === undefined || !Number.isFinite(precioObra) ||
            precioObra < 0 || precioObra > 9999999999.99) {
            errorPrecio = 'Ingresa un precio válido mayor o igual a cero.';
        }

        return (
            errores.titulo === '' &&
            errores.tipoArte === '' &&
            errores.descripcion === '' &&
            errorImagen === '' &&
            errorPrecio === ''
        );
    }

    // Seleccionar imagen
    function seleccionarImagen(evento: Event) {

        const input = evento.currentTarget as HTMLInputElement;

        const archivo = input.files?.[0];

        if (!archivo) return;

        quitarImagen();

        errorImagen = validarImagen(archivo);

        if (errorImagen) {

            input.value = '';

            return;
        }

        imagen = archivo;

        vistaPrevia = URL.createObjectURL(archivo);

        input.value = '';
    }

    // Quitar imagen seleccionada
    function quitarImagen() {

        if (vistaPrevia) {

            URL.revokeObjectURL(vistaPrevia);
        }

        imagen = null;
        vistaPrevia = '';
        errorImagen = '';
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

            precioObra = typeof dato.precioObra === 'number'
                ? dato.precioObra : 0;

            hayBorrador = Boolean(
                titulo || tipoArte || descripcion || dinamicaId || precioObra
            );

        } catch (error) {

            console.error('Borrador corrupto:', error);

            sessionStorage.removeItem(CLAVE_BORRADOR);
        }
    }

    // Guardar borrador
    function guardarBorrador() {

        const vacio =
            titulo.trim() === '' &&
            tipoArte.trim() === '' &&
            descripcion.trim() === '' &&
            dinamicaId === '' &&
            (precioObra ?? 0) === 0;

        if (vacio) {

            sessionStorage.removeItem(CLAVE_BORRADOR);

            hayBorrador = false;

            return;
        }

        const borrador: Borrador = {
            titulo,
            tipoArte,
            descripcion,
            dinamicaId,
            precioObra: precioObra ?? 0
        };

        sessionStorage.setItem(
            CLAVE_BORRADOR,
            JSON.stringify(borrador)
        );

        hayBorrador = true;
    }

    // Limpiar formulario
    function limpiarBorrador() {

        sessionStorage.removeItem(CLAVE_BORRADOR);

        titulo = '';
        tipoArte = '';
        descripcion = '';
        dinamicaId = '';
        precioObra = 0;
        errorPrecio = '';

        quitarImagen();

        hayBorrador = false;
        mensaje = '';
        esError = false;

        errores = {
            titulo: '',
            tipoArte: '',
            descripcion: ''
        };
    }

    // Cargar dinámicas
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

        if (!validar()) {

            esError = true;
            mensaje = 'Corrige los campos indicados.';

            return;
        }

        const usuarioId = sesion.usuarioId;

        if (!sesion.autenticado || !usuarioId) {

            esError = true;

            mensaje =
                'Debes iniciar sesión para registrar un proyecto.';

            return;
        }

        enviando = true;

        try {

            guardarBorrador();

            const proyecto: ProyectoPendiente = {

                operacion_id: crypto.randomUUID(),

                usuario_id: usuarioId,

                titulo: titulo.trim(),

                tipo_arte: tipoArte.trim(),

                descripcion: descripcion.trim() || null,

                precio_obra: Number((precioObra ?? 0).toFixed(2)),

                estado: 'borrador',

                dinamica_id: dinamicaId
                    ? Number(dinamicaId)
                    : null,

                imagen
            };

            // Guardar datos e imagen en IndexedDB
            await guardarPendiente(proyecto);

            limpiarBorrador();

            if (!navigator.onLine) {

                mensaje =
                    'Proyecto guardado sin conexión. Se sincronizará cuando vuelva internet.';

                return;
            }

            mensaje = 'Sincronizando proyecto...';

            await sincronizarPendientes();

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

    // Detectar conexión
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

            if (vistaPrevia) {

                URL.revokeObjectURL(vistaPrevia);
            }
        };
    });
</script>

<h2>Registrar nuevo proyecto</h2>

{#if !conectado}

    <div class="aviso-offline" role="status">

        <strong>Sin conexión a internet.</strong>

        <p>
            Puedes registrar tu proyecto con su imagen.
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
                registrarEvento('ai_suggestion', { accion: 'aceptada' });

                guardarBorrador();
            }}
        />

    {:else if !conectado}

        <p class="nota-offline">

            El asistente de inteligencia artificial
            necesita conexión a internet.
            Puedes completar el formulario manualmente.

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

    <label for="precio_obra">
        Precio de venta de la obra ($)
    </label>

    <input
        id="precio_obra"
        name="precio_obra"
        type="number"
        min="0"
        max="9999999999.99"
        step="0.01"
        bind:value={precioObra}
        aria-invalid={Boolean(errorPrecio)}
        aria-describedby={errorPrecio ? 'ayuda-precio error-precio' : 'ayuda-precio'}
        disabled={enviando}
    />

    <small id="ayuda-precio">
        Ingresa 0 si la obra no tiene precio de venta asignado.
    </small>

    {#if errorPrecio}
        <p id="error-precio" class="error-campo">
            {errorPrecio}
        </p>
    {/if}

    <label for="imagen">
        Imagen inicial del proyecto (opcional)
    </label>

    <input
        id="imagen"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onchange={seleccionarImagen}
        aria-describedby="ayuda-imagen"
        aria-invalid={Boolean(errorImagen)}
        disabled={enviando}
    />

    <small id="ayuda-imagen">
        JPG, PNG o WEBP. Máximo 5 MB.
        La imagen será pública.
    </small>

    {#if errorImagen}

        <p class="error-campo" role="alert">
            {errorImagen}
        </p>

        <button
            type="button"
            onclick={quitarImagen}
        >
            Continuar sin imagen
        </button>

    {/if}

    {#if vistaPrevia}

        <div class="vista-previa">

            <img
                src={vistaPrevia}
                alt="Vista previa de la obra artística"
            />

            <button
                type="button"
                onclick={quitarImagen}
                disabled={enviando}
            >
                Quitar imagen
            </button>

        </div>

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

        {#if hayBorrador || imagen}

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

    .vista-previa {
        margin: 12px 0;
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 10px;
    }

    .vista-previa img {
        width: 100%;
        max-width: 350px;
        max-height: 300px;
        object-fit: contain;
        border-radius: 8px;
        border: 1px solid #cbd5e1;
    }

</style>

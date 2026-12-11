<script lang="ts">
    import { onMount, untrack } from 'svelte';

    import { obtenerPendientes, sincronizarPendientes } from './lib/colaProyectos';

    import Encabezado from './components/Encabezado.svelte';
    import FiltroEstado from './components/FiltroEstado.svelte';
    import ListadoProyectos from './components/ListadoProyectos.svelte';
    import HistorialCompras from './components/HistorialCompras.svelte';

    import Formulario from './Formulario.svelte';
    import DetalleProyecto from './DetalleProyecto.svelte';
    import Login from './Login.svelte';
    import Registro from './Registro.svelte';
    import RecuperarContrasena from './RecuperarContrasena.svelte';
    import NuevaContrasena from './NuevaContrasena.svelte';

    import { recibirCupon, gastarCupon } from './lib/cupon';
    import { sesion } from './stores/sesion.svelte';
    import { estadoProyectos } from './stores/proyectos.svelte';

    import { obtenerConsentimiento, guardarConsentimiento, registrarPagina, registrarEvento } from './lib/analitica';

    let consentimiento = $state(obtenerConsentimiento());
    let preferencias = $state(obtenerConsentimiento() === null);
    let origenRegistrado = false;
    let usuarioAnterior: string | null | undefined;

    function medirRuta() {
        registrarPagina(ruta);
        if (proyectoSeleccionado !== null) registrarEvento('view_project');
        if (!origenRegistrado && cupon && consentimiento === 'aceptado' && navigator.onLine) {
            if (['instagram', 'facebook', 'tiktok'].includes(cupon.origen)) {
                registrarEvento('social_referral', { origen: cupon.origen });
                origenRegistrado = true;
            }
        }
    }

    function decidirAnalitica(aceptar: boolean) {
        guardarConsentimiento(aceptar);
        consentimiento = aceptar ? 'aceptado' : 'rechazado';
        preferencias = false;
        if (aceptar) medirRuta();
        else location.reload();
    }

    function actualizarCupon() {
        cupon = recibirCupon();
    }

    // Estado de la ruta actual
    let ruta = $state(location.hash || '#/');

    // Separar las partes de la ruta
    const partes = $derived(ruta.split('/'));

    // Obtener el identificador del proyecto
    const proyectoSeleccionado = $derived(
        partes[1] === 'proyectos' &&
        partes.length === 3 &&
        /^\d+$/.test(partes[2]) &&
        Number.isSafeInteger(Number(partes[2])) &&
        Number(partes[2]) > 0
            ? Number(partes[2])
            : null
    );

    let mostrarRecuperacion = $state(false);
    let tokenRecuperacion = $state('');
    let mostrarLogin = $state(false);
    let mostrarRegistro = $state(false);
    let avisoConfirmacion = $state('');
    let cupon = $state(recibirCupon());

    // Actualizar la ruta
    function actualizarRuta() {
        comprobarConfirmacion();
        ruta = location.hash || '#/';
        if (montado) {
            medirRuta();
            if (ruta === '#/') estadoProyectos.cargarProyectos();
        }
    }

    // Abrir detalle
    function abrirDetalle(id: number) {
        location.hash = `#/proyectos/${id}`;
    }

    // Cerrar detalle
    function cerrarDetalle() {
        location.hash = '#/';
    }

    // Abrir login
    function abrirLogin() {
        mostrarRecuperacion = false;
        mostrarRegistro = false;
        mostrarLogin = true;
    }

    // Cerrar login
    function cerrarLogin() {
        mostrarLogin = false;
    }

    // Abrir registro
    function abrirRegistro() {
        mostrarLogin = false;
        mostrarRegistro = true;
    }

    // Cerrar registro
    function cerrarRegistro() {
        mostrarRegistro = false;
    }

    // Procesar la redirección de Supabase
    function comprobarConfirmacion() {

        const parametros = new URLSearchParams(
            location.hash.slice(1)
        );

        if (parametros.get('type') === 'recovery') {
            const token = parametros.get('access_token');
            history.replaceState(null, '', '#/');
            ruta = '#/';
            sesion.cerrar();
            if (token && !parametros.has('error') && !parametros.has('error_code')) {
                tokenRecuperacion = token;
            } else {
                avisoConfirmacion = 'Enlace de recuperación inválido o vencido.';
            }
            return;
        }

        const error =
            parametros.has('error') ||
            parametros.has('error_code');

        const confirmado =
            parametros.has('access_token') &&
            parametros.get('type') === 'signup';

        if (error || confirmado) {

            // Limpiar los parámetros de autenticación
            history.replaceState(null, '', '#/');

            ruta = '#/';

            if (error) {

                avisoConfirmacion =
                    'El enlace de autenticación no es válido o ha vencido. Solicite uno nuevo.';

            } else {

                sesion.cerrar();

                avisoConfirmacion =
                    'Correo confirmado. Ya puedes iniciar sesión.';

                abrirLogin();
            }
        }
    }

    // Formatear fecha de la copia
    function formatearFecha(fecha: string | null): string {

        if (!fecha) {
            return 'Fecha no disponible';
        }

        const dato = new Date(fecha);

        if (Number.isNaN(dato.getTime())) {
            return 'Fecha no disponible';
        }

        return dato.toLocaleString('es-EC', {
            dateStyle: 'short',
            timeStyle: 'medium'
        });
    }

    // Estado de la cola local
    let pendientes = $state(0);
    let conectado = $state(navigator.onLine);
    let sincronizando = $state(false);
    let avisoCola = $state('');
    let montado = $state(false);

    async function actualizarPendientes() {
        const usuarioId = sesion.usuarioId;
        if (!usuarioId) {
            pendientes = 0;
            return;
        }
        try {
            const cola = await obtenerPendientes(usuarioId);
            if (sesion.usuarioId === usuarioId) {
                pendientes = cola.length;
            }
        } catch (error) {
            console.error('Error al consultar IndexedDB:', error);
            if (sesion.usuarioId === usuarioId) {
                avisoCola = 'No se pudo consultar la cola local.';
            }
        }
    }

    async function sincronizarCola() {
        const usuarioId = sesion.usuarioId;
        if (!usuarioId || sincronizando || !navigator.onLine) return;

        sincronizando = true;
        try {
            const registrados = await sincronizarPendientes();
            if (sesion.usuarioId === usuarioId && registrados > 0) {
                avisoCola = `Operaciones sincronizadas: ${registrados}.`;
                await estadoProyectos.cargarProyectos();
            }
        } catch (error) {
            console.error('Error de sincronización:', error);
            if (sesion.usuarioId === usuarioId) {
                avisoCola = 'No se pudo sincronizar. Intente nuevamente.';
            }
        } finally {
            sincronizando = false;
            await actualizarPendientes();
        }
    }

    // Actualizar listado y cola al cambiar la conexión
    function actualizarConexion() {
        conectado = navigator.onLine;
        estadoProyectos.cargarProyectos();
        actualizarPendientes();
        if (conectado) sincronizarCola();
    }

    // Reaccionar al inicio o cierre de sesión
    $effect(() => {
        const usuarioId = sesion.usuarioId;
        if (!montado) return;
        untrack(() => {
            if (usuarioAnterior && usuarioAnterior !== usuarioId) gastarCupon();
            if (usuarioAnterior !== usuarioId) estadoProyectos.cambiarAmbito('todos');
            usuarioAnterior = usuarioId;
            pendientes = 0;
            avisoCola = '';
            if (usuarioId) {
                actualizarPendientes();
                sincronizarCola();
            }
        });
    });

    onMount(() => {

        // Leer cupón si viene en la URL
        cupon = recibirCupon();

        // Comprobar confirmación del correo
        comprobarConfirmacion();

        // Recuperar sesión guardada
        sesion.sincronizar();

        // Cargar proyectos
        estadoProyectos.cargarProyectos();
        montado = true;
        usuarioAnterior = sesion.usuarioId;
        medirRuta();
        window.addEventListener('cupon-actualizado', actualizarCupon);

        // Actualizar el contador aunque el formulario guarde sin conexión.
        const intervalo = window.setInterval(() => {
            actualizarPendientes();
        }, 2000);

        window.addEventListener(
            'online',
            actualizarConexion
        );

        window.addEventListener(
            'offline',
            actualizarConexion
        );

        return () => {

            window.clearInterval(intervalo);
            window.removeEventListener('cupon-actualizado', actualizarCupon);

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

<svelte:window onhashchange={actualizarRuta} />

<Encabezado
    usuario={sesion.usuario}
    abrirLogin={abrirLogin}
    abrirRegistro={abrirRegistro}
/>

<main>
    {#if preferencias}
        <section class="preferencias" aria-labelledby="titulo-preferencias">
            <h2 id="titulo-preferencias">Preferencias de privacidad</h2>
            <p>Con tu permiso utilizamos Google Analytics para conocer el uso de Virtual Art. Puedes rechazarlo sin perder funcionalidades.</p>
            <p><a href="./privacidad.html">Aviso de privacidad</a></p>
            <div class="acciones-privacidad">
                <button type="button" onclick={() => decidirAnalitica(false)}>Rechazar</button>
                <button type="button" onclick={() => decidirAnalitica(true)}>Aceptar analítica</button>
            </div>
        </section>
    {/if}


    {#if sesion.autenticado && (pendientes > 0 || sincronizando || avisoCola)}
        <div class="aviso-cache">
            <p role="status">
                {#if sincronizando}
                    Sincronizando proyectos pendientes...
                {:else if pendientes > 0}
                    Proyectos pendientes de sincronización: {pendientes}.
                    {#if !conectado} Sin conexión a internet. {/if}
                {/if}
                {avisoCola}
            </p>
            {#if pendientes > 0 && conectado}
                <button type="button" onclick={sincronizarCola} disabled={sincronizando}>
                    Reintentar sincronización
                </button>
            {/if}
        </div>
    {/if}

    {#if avisoConfirmacion}

        <div class="aviso-confirmacion" role="status">

            <p>{avisoConfirmacion}</p>

            <button
                type="button"
                onclick={() => avisoConfirmacion = ''}
                aria-label="Cerrar aviso"
            >
                ×
            </button>

        </div>

    {/if}

    {#if cupon}

        <p class="cupon" data-cupon={cupon.codigo}>

            Llegó por nuestra publicación: tiene el cupón

            <strong>{cupon.codigo}</strong>,

            10% menos en su próximo pago de publicidad.

        </p>

    {/if}

    {#if proyectoSeleccionado !== null}

        {#key proyectoSeleccionado}

            <DetalleProyecto
                proyectoId={proyectoSeleccionado}
                cerrar={cerrarDetalle}
            />

        {/key}

    {:else if ruta === '#/mis-compras' || ruta === '#/mis-ventas'}

        {#if sesion.autenticado}
            {#key sesion.usuarioId}
                <HistorialCompras modo={ruta === '#/mis-compras' ? 'compras' : 'ventas'} />
            {/key}
        {:else}
            <h1>{ruta === '#/mis-compras' ? 'Mis compras' : 'Mis ventas'}</h1>
            <p>Debes iniciar sesión para consultar el historial.</p>
            <button type="button" onclick={abrirLogin}>Iniciar sesión</button>
            <a href="#/">Volver al catálogo</a>
        {/if}

    {:else if ruta === '#/crear'}

        {#if sesion.autenticado}

            <section id="formulario">

                <Formulario
                    alRegistrar={async () => {
                        await actualizarPendientes();
                        await estadoProyectos.cargarProyectos();
                    }}
                />

            </section>

        {:else}

            <h1>Crear proyecto artístico</h1>

            <p>
                Debes iniciar sesión para crear un proyecto.
            </p>

            <button
                type="button"
                onclick={abrirLogin}
            >
                Iniciar sesión
            </button>

            <button
                type="button"
                onclick={abrirRegistro}
            >
                Registrarse
            </button>

        {/if}

    {:else if ruta === '#/'}

        <h1 id="proyectos">
            Proyectos artísticos de la comunidad
        </h1>

        {#if estadoProyectos.aviso}

            <p id="aviso-listado" role="status">
                {estadoProyectos.aviso}
            </p>

        {/if}

        {#if estadoProyectos.cargando}

            <p role="status">
                Cargando proyectos artísticos...
            </p>

        {:else if estadoProyectos.error}

            <p role="alert">
                {estadoProyectos.error}
            </p>

            <button
                type="button"
                onclick={estadoProyectos.cargarProyectos}
            >
                Reintentar
            </button>

        {:else}

            {#if estadoProyectos.desdeCache}

                <div class="aviso-cache" role="status">

                    <strong>
                        Mostrando una copia de los proyectos.
                    </strong>

                    <p>
                        Datos guardados el
                        {formatearFecha(estadoProyectos.fechaCache)}.
                    </p>

                </div>

            {/if}

            <FiltroEstado
                filtro={estadoProyectos.filtro}
                alCambiar={estadoProyectos.cambiarFiltro}
                ambito={estadoProyectos.ambito}
                autenticado={sesion.autenticado}
                alCambiarAmbito={estadoProyectos.cambiarAmbito}
            />

            <ListadoProyectos
                proyectos={estadoProyectos.proyectosFiltrados}
                obrasVendidas={conectado ? estadoProyectos.obrasVendidas : null}
                totalProyectos={estadoProyectos.totalProyectos}
                alVer={abrirDetalle}
                alCambiarEstado={estadoProyectos.cambiarEstado}
            />

        {/if}

    {:else}

        <h1>Página no encontrada</h1>

        <p role="alert">
            La dirección ingresada no es válida.
        </p>

        <a href="#/">
            Volver al listado de proyectos
        </a>

    {/if}

</main>

<!-- Pie de página -->

<footer>
    <button type="button" onclick={() => preferencias = true}>Preferencias de privacidad</button>

    <p>Virtual Art · Comunidad artística</p>

    <p>
        <a
            class="enlace-privacidad"
            href="./privacidad.html"
            target="_blank"
            rel="noopener noreferrer"
        >
            Aviso de privacidad
        </a>
    </p>

</footer>

{#if tokenRecuperacion}
    <NuevaContrasena token={tokenRecuperacion} cerrar={() => { tokenRecuperacion = ''; }} alCompletar={() => {
        tokenRecuperacion = '';
        sesion.cerrar();
        avisoConfirmacion = 'Contraseña actualizada. Inicia sesión nuevamente.';
        abrirLogin();
    }} />
{:else if mostrarRecuperacion}
    <RecuperarContrasena cerrar={() => mostrarRecuperacion = false} volver={abrirLogin} />
{:else if mostrarLogin}
    <Login cerrar={cerrarLogin} abrirRecuperacion={() => { mostrarLogin = false; mostrarRecuperacion = true; }} />

{:else if mostrarRegistro}

    <Registro
        cerrar={cerrarRegistro}
        abrirLogin={abrirLogin}
    />

{/if}

<style>
    .preferencias {
        border: 1px solid #16655a;
        border-radius: 8px;
        padding: 16px;
        margin-bottom: 16px;
    }
    .acciones-privacidad {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
    }

    .cupon {
        background-color: #ddf5ed;
        border: 1px solid #168f84;
        border-left: 5px solid #168f84;
        border-radius: 8px;
        padding: 12px 16px;
        margin: 0 0 16px;
        color: #174f50;
    }

    .aviso-cache {
        background-color: #fff4dc;
        border: 1px solid #d6a54c;
        border-left: 5px solid #b7791f;
        border-radius: 8px;
        padding: 14px 18px;
        margin: 16px 0;
        color: #704b10;
    }

    .aviso-cache strong {
        display: block;
        margin-bottom: 5px;
    }

    .aviso-cache p {
        margin: 0;
        font-size: 0.9rem;
    }

    .aviso-confirmacion {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        background-color: #ddf5ed;
        border: 1px solid #168f84;
        border-left: 5px solid #168f84;
        border-radius: 8px;
        padding: 14px 18px;
        margin: 16px 0;
        color: #174f50;
    }

    .aviso-confirmacion p {
        margin: 0;
    }

    .aviso-confirmacion button {
        background: transparent;
        color: #174f50;
        border: none;
        font-size: 1.4rem;
        cursor: pointer;
        margin: 0;
        padding: 0 5px;
    }

    .enlace-privacidad {
        color: inherit;
        font-size: 0.9rem;
        text-decoration: underline;
    }

    .enlace-privacidad:focus-visible {
        outline: 2px solid currentColor;
        outline-offset: 4px;
    }
</style>

<script lang="ts">
    import { onMount } from 'svelte';
    import { URL_BASE, CLAVE_PUBLICA, guardarSesion, leerSesion } from './lib/rest';

    let {
        cerrar,
        alCambiarSesion = () => {}
    }: {
        cerrar: () => void;
        alCambiarSesion?: () => void;
    } = $props();

    let dialogo: HTMLDialogElement;

    let correo = $state('');
    let contrasena = $state('');
    let usuario = $state<string | null>(null);
    let cargando = $state(true);
    let procesando = $state(false);
    let mensaje = $state('');

    onMount(() => {
        dialogo.showModal();
        const guardada = leerSesion();
        usuario = guardada?.correo ?? null;
        cargando = false;
    });

    function cerrarVentana() {
        dialogo.close();
    }

    async function iniciarSesion(evento: SubmitEvent) {
        evento.preventDefault();
        mensaje = '';
        procesando = true;

        try {
            const respuesta = await fetch(`${URL_BASE}/auth/v1/token?grant_type=password`, {
                method: 'POST',
                headers: {
                    apikey: CLAVE_PUBLICA,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email: correo.trim(),
                    password: contrasena
                })
            });

            if (!respuesta.ok) {
                mensaje = 'Correo o contraseña incorrectos.';
                return;
            }

            const sesion = await respuesta.json();
            guardarSesion({
                token: sesion.access_token,
                correo: sesion.user.email
            });

            usuario = sesion.user.email;
            correo = '';
            contrasena = '';
            mensaje = 'Sesión iniciada correctamente.';
            alCambiarSesion();

        } catch (error) {
            console.error('Error de autenticación:', error);
            mensaje = 'No se pudo conectar con Supabase.';

        } finally {
            procesando = false;
        }
    }

    function cerrarSesion() {
        guardarSesion(null);
        usuario = null;
        correo = '';
        contrasena = '';
        mensaje = 'Sesión cerrada correctamente.';
        alCambiarSesion();
    }
</script>

<dialog
    bind:this={dialogo}
    class="modal-login"
    onclose={cerrar}
    aria-labelledby="titulo-login"
>
    <div class="modal-encabezado">
        <div>
            <p class="modal-marca">✦ VIRTUAL ART</p>
            <h2 id="titulo-login">
                {usuario ? 'Mi cuenta' : 'Bienvenido, artista'}
            </h2>
        </div>

        <button
            type="button"
            class="modal-cerrar"
            onclick={cerrarVentana}
            aria-label="Cerrar ventana"
        >
            ×
        </button>
    </div>

    {#if cargando}
        <p role="status">Comprobando sesión...</p>

    {:else if usuario}
        <p>Has iniciado sesión como:</p>
        <p><strong>{usuario}</strong></p>

        <button
            type="button"
            onclick={cerrarSesion}
            disabled={procesando}
        >
            Cerrar sesión
        </button>

    {:else}
        <p class="modal-descripcion">
            Inicia sesión para compartir tus proyectos artísticos.
        </p>

        <form onsubmit={iniciarSesion}>
            <label for="correo">Correo electrónico</label>
            <input
                id="correo"
                name="correo"
                type="email"
                bind:value={correo}
                autocomplete="username"
                required
            />

            <label for="contrasena">Contraseña</label>
            <input
                id="contrasena"
                name="contrasena"
                type="password"
                bind:value={contrasena}
                autocomplete="current-password"
                required
            />

            <button
                type="submit"
                class="modal-enviar"
                disabled={procesando}
            >
                {procesando ? 'Ingresando...' : 'Iniciar sesión'}
            </button>
        </form>
    {/if}

    {#if mensaje}
        <p role="status">{mensaje}</p>
    {/if}
</dialog>
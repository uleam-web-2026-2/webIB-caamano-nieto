<script lang="ts">
    import { onMount } from 'svelte';

    import {
        URL_BASE,
        CLAVE_PUBLICA
    } from './lib/rest';

    import { sesion } from './stores/sesion.svelte';

    let {
        cerrar
    }: {
        cerrar: () => void;
    } = $props();

    let dialogo: HTMLDialogElement;

    let correo = $state('');
    let contrasena = $state('');
    let procesando = $state(false);
    let mensaje = $state('');

    onMount(() => {
        dialogo.showModal();
        sesion.sincronizar();
    });

    function cerrarModal() {
        dialogo.close();
    }

    async function iniciarSesion(evento: SubmitEvent) {
        evento.preventDefault();

        if (procesando) return;

        procesando = true;
        mensaje = '';

        try {
            const respuesta = await fetch(
                `${URL_BASE}/auth/v1/token?grant_type=password`,
                {
                    method: 'POST',

                    headers: {
                        apikey: CLAVE_PUBLICA,
                        'Content-Type': 'application/json'
                    },

                    body: JSON.stringify({
                        email: correo.trim(),
                        password: contrasena
                    })
                }
            );

            if (!respuesta.ok) {
                mensaje = 'Correo o contraseña incorrectos.';
                return;
            }

            const datos = await respuesta.json();

            sesion.iniciar({
                token: datos.access_token,
                correo: datos.user.email
            });

            correo = '';
            contrasena = '';

            mensaje = 'Sesión iniciada correctamente.';

        } catch (error) {
            console.error(error);

            mensaje = 'No se pudo conectar con Supabase.';

        } finally {
            procesando = false;
        }
    }

    function cerrarSesion() {
        sesion.cerrar();

        correo = '';
        contrasena = '';

        mensaje = 'Sesión cerrada correctamente.';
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
                {sesion.autenticado
                    ? 'Mi cuenta'
                    : 'Bienvenido a Virtual Art'}
            </h2>
        </div>

        <button
            type="button"
            class="modal-cerrar"
            onclick={cerrarModal}
            aria-label="Cerrar ventana"
        >
            ×
        </button>

    </div>

    {#if sesion.autenticado}

        <p>Sesión iniciada como:</p>

        <p>
            <strong>{sesion.usuario}</strong>
        </p>

        <button
            type="button"
            onclick={cerrarSesion}
        >
            Cerrar sesión
        </button>

    {:else}

        <form onsubmit={iniciarSesion}>

            <label for="correo">
                Correo electrónico
            </label>

            <input
                id="correo"
                type="email"
                bind:value={correo}
                autocomplete="username"
                required
            />

            <label for="contrasena">
                Contraseña
            </label>

            <input
                id="contrasena"
                type="password"
                bind:value={contrasena}
                autocomplete="current-password"
                required
            />

            <button
                type="submit"
                disabled={procesando}
            >
                {procesando
                    ? 'Iniciando sesión...'
                    : 'Iniciar sesión'}
            </button>

        </form>

    {/if}

    {#if mensaje}

        <p role="status">
            {mensaje}
        </p>

    {/if}

</dialog>
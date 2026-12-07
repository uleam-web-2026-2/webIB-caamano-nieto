<script lang="ts">
    import { onMount } from 'svelte';
    import { registrarEvento } from './lib/analitica';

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
            // Autenticar al usuario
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
                mensaje = 'Correo o contraseña incorrectos, o cuenta sin confirmar.';
                return;
            }

            const datos = await respuesta.json();

            // Consultar el perfil del usuario
            const respuestaPerfil = await fetch(
                `${URL_BASE}/rest/v1/perfiles?select=nombre_usuario&id=eq.${encodeURIComponent(datos.user.id)}`,
                {
                    method: 'GET',

                    headers: {
                        apikey: CLAVE_PUBLICA,
                        Authorization: `Bearer ${datos.access_token}`
                    }
                }
            );

            if (!respuestaPerfil.ok) {
                mensaje = 'No se pudo consultar el perfil del usuario.';
                return;
            }

            const perfiles = await respuestaPerfil.json();

            if (
                perfiles.length === 0 ||
                typeof perfiles[0].nombre_usuario !== 'string'
            ) {
                mensaje = 'No se encontró el perfil del usuario.';
                return;
            }

            // Guardar los datos de la sesión
            sesion.iniciar({
                token: datos.access_token,
                correo: datos.user.email,
                usuarioId: datos.user.id,
                nombreUsuario: perfiles[0].nombre_usuario
            });

            correo = '';
            contrasena = '';

            mensaje = 'Sesión iniciada correctamente.';

            registrarEvento('login', { method: 'email' });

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

        <p>Nombre de usuario:</p>

        <p>
            <strong>{sesion.usuario}</strong>
        </p>

        <p>Correo electrónico:</p>

        <p>
            {sesion.correo}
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

<script lang="ts">
    import { onMount } from 'svelte';
    import { supabase } from './lib/supabase';

    let {
        cerrar
    }: {
        cerrar: () => void;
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

        supabase.auth.getSession().then(({ data }) => {
            usuario = data.session?.user.email ?? null;
            cargando = false;
        });

        const { data: { subscription } } =
            supabase.auth.onAuthStateChange((_evento, sesion) => {
                usuario = sesion?.user.email ?? null;
            });

        return () => subscription.unsubscribe();
    });

    function cerrarVentana() {
        dialogo.close();
    }

    async function iniciarSesion(evento: SubmitEvent) {
        evento.preventDefault();

        mensaje = '';
        procesando = true;

        try {
            const { error } = await supabase.auth.signInWithPassword({
                email: correo.trim(),
                password: contrasena
            });

            if (error) {
                mensaje = 'Correo o contraseña incorrectos.';
                return;
            }

            contrasena = '';
            mensaje = 'Sesión iniciada correctamente.';

        } catch (error) {
            console.error('Error de autenticación:', error);
            mensaje = 'No se pudo conectar con Supabase.';

        } finally {
            procesando = false;
        }
    }

    async function cerrarSesion() {
        mensaje = '';
        procesando = true;

        try {
            const { error } = await supabase.auth.signOut();

            if (error) {
                throw error;
            }

            usuario = null;
            correo = '';
            contrasena = '';
            mensaje = 'Sesión cerrada correctamente.';

        } catch (error) {
            console.error('Error al cerrar sesión:', error);
            mensaje = 'No se pudo cerrar la sesión.';

        } finally {
            procesando = false;
        }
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
            {procesando ? 'Cerrando sesión...' : 'Cerrar sesión'}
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
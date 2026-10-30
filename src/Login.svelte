<script lang="ts">
    import { onMount } from 'svelte';
    import { supabase } from './lib/supabase';

    let correo = $state('');
    let contrasena = $state('');
    let usuario = $state<string | null>(null);
    let cargando = $state(true);
    let procesando = $state(false);
    let mensaje = $state('');

    onMount(() => {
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
                mensaje = 'No se pudo iniciar sesión. Revisa el correo y la contraseña.';
                return;
            }

            contrasena = '';
            mensaje = 'Sesión iniciada correctamente.';

        } catch (error) {
            console.error('Error al iniciar sesión:', error);
            mensaje = 'Ocurrió un error de conexión al iniciar sesión.';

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

<section aria-labelledby="titulo-sesion">
    <h2 id="titulo-sesion">Acceso de artistas</h2>

    {#if cargando}
        <p role="status">Comprobando sesión...</p>

    {:else if usuario}
        <p>Sesión iniciada como: <strong>{usuario}</strong></p>

        <button
            type="button"
            onclick={cerrarSesion}
            disabled={procesando}
        >
            {procesando ? 'Cerrando...' : 'Cerrar sesión'}
        </button>

    {:else}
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

            <button type="submit" disabled={procesando}>
                {procesando ? 'Ingresando...' : 'Iniciar sesión'}
            </button>
        </form>
    {/if}

    {#if mensaje}
        <p role="status">{mensaje}</p>
    {/if}
</section>
<script lang="ts">
    let {
        usuario,
        abrirLogin
    }: {
        usuario: string | null;
        abrirLogin: () => void;
    } = $props();
</script>

<header>
    <p>Virtual Art</p>

    <nav aria-label="Navegación principal">
        <a href="#proyectos">Proyectos</a>
        <a href="#formulario">Crear proyecto</a>

        <button
            type="button"
            class="boton-acceso"
            onclick={abrirLogin}
        >
            {usuario ? `Mi cuenta (${usuario})` : 'Iniciar sesión'}
        </button>
    </nav>
</header>
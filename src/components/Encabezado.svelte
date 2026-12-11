<script lang="ts">
    let {
        usuario,
        abrirLogin,
        abrirRegistro
    }: {
        usuario: string | null;
        abrirLogin: () => void;
        abrirRegistro: () => void;
    } = $props();
</script>

<header>
    <p>Virtual Art</p>

    <nav aria-label="Navegación principal">

        <a href="#/">Explorar proyectos</a>

        {#if usuario}

            <a href="#/crear">Crear proyecto</a>
            <a href="#/mis-compras">Mis compras</a>
            <a href="#/mis-ventas">Mis ventas</a>

            <button
                type="button"
                class="boton-acceso"
                onclick={abrirLogin}
            >
                Mi cuenta ({usuario})
            </button>

        {:else}

            <button
                type="button"
                class="boton-acceso"
                onclick={abrirLogin}
            >
                Iniciar sesión
            </button>

            <button
                type="button"
                class="boton-registro"
                onclick={abrirRegistro}
            >
                Registrarse
            </button>

        {/if}

    </nav>
</header>

<style>
    nav {
        display: flex;
        align-items: center;
        gap: 12px;
        flex-wrap: wrap;
    }

    .boton-acceso,
    .boton-registro {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        background-color: #168f84;
        color: white;
        border: none;
        border-radius: 8px;
        padding: 10px 16px;
        height: 40px;
        margin: 0;
        font-size: 0.9rem;
        font-weight: bold;
        box-sizing: border-box;
        cursor: pointer;
    }

    .boton-acceso:hover,
    .boton-registro:hover {
        background-color: #11766d;
    }
</style>

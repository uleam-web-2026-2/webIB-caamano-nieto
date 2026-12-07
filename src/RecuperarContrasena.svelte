<script lang="ts">
    import { onMount } from 'svelte';
    import { URL_BASE, CLAVE_PUBLICA } from './lib/rest';
    let { cerrar, volver }: { cerrar: () => void; volver: () => void } = $props();
    let dialogo: HTMLDialogElement;
    let correo = $state('');
    let procesando = $state(false);
    let mensaje = $state('');
    onMount(() => { dialogo.showModal(); });
    async function solicitar(evento: SubmitEvent) {
        evento.preventDefault();
        if (procesando) return;
        procesando = true;
        mensaje = '';
        try {
            const respuesta = await fetch(`${URL_BASE}/auth/v1/recover?redirect_to=${encodeURIComponent(location.origin + '/')}`, {
                method: 'POST',
                headers: { apikey: CLAVE_PUBLICA, 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: correo.trim() })
            });
            mensaje = respuesta.status === 429 ? 'Espera unos minutos antes de volver a solicitar un enlace.' : respuesta.status >= 500 ? 'Servicio no disponible. Intenta más tarde.' : 'Si existe una cuenta con ese correo, recibirás un enlace de recuperación.';
        } catch {
            mensaje = 'No se pudo conectar. Intenta nuevamente.';
        } finally { procesando = false; }
    }
</script>
<dialog bind:this={dialogo} class="modal-login" onclose={cerrar} aria-labelledby="titulo-recuperar">
    <div class="modal-encabezado"><h2 id="titulo-recuperar">Recuperar contraseña</h2><button type="button" class="modal-cerrar" aria-label="Cerrar ventana" onclick={() => dialogo.close()}>×</button></div>
    <p>Ingresa tu correo para recibir un enlace de recuperación.</p>
    <form onsubmit={solicitar}>
        <label for="correo-recuperar">Correo electrónico</label>
        <input id="correo-recuperar" type="email" autocomplete="email" bind:value={correo} required />
        <button type="submit" disabled={procesando}>{procesando ? 'Enviando...' : 'Enviar enlace'}</button>
    </form>
    {#if mensaje}<p role="status">{mensaje}</p>{/if}
    <button type="button" onclick={volver}>Volver a iniciar sesión</button>
</dialog>

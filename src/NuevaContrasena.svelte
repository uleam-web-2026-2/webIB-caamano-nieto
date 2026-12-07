<script lang="ts">
    import { onMount } from 'svelte';
    import { URL_BASE, CLAVE_PUBLICA } from './lib/rest';
    let { token, cerrar, alCompletar }: { token: string; cerrar: () => void; alCompletar: () => void } = $props();
    let dialogo: HTMLDialogElement;
    let contrasena = $state('');
    let confirmar = $state('');
    let visible = $state(false);
    let procesando = $state(false);
    let mensaje = $state('');
    onMount(() => { dialogo.showModal(); });
    async function actualizar(evento: SubmitEvent) {
        evento.preventDefault();
        if (procesando) return;
        if (contrasena.length < 8) { mensaje = 'La contraseña debe tener al menos 8 caracteres.'; return; }
        if (contrasena !== confirmar) { mensaje = 'Las contraseñas no coinciden.'; return; }
        procesando = true;
        mensaje = '';
        const headers = { apikey: CLAVE_PUBLICA, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
        try {
            const respuesta = await fetch(`${URL_BASE}/auth/v1/user`, {
                method: 'PUT', headers, body: JSON.stringify({ password: contrasena })
            });
            if (!respuesta.ok) {
                mensaje = respuesta.status === 401 || respuesta.status === 403 ? 'El enlace no es válido o ha vencido. Solicita otro.' : 'No se pudo cambiar la contraseña. Comprueba que sea segura y distinta de la anterior.';
                return;
            }
            contrasena = ''; confirmar = '';
            try { await fetch(`${URL_BASE}/auth/v1/logout?scope=global`, { method: 'POST', headers }); } catch { /* La contraseña ya fue actualizada. */ }
            alCompletar();
        } catch { mensaje = 'No se pudo conectar. Intenta nuevamente.'; }
        finally { procesando = false; }
    }
</script>
<dialog bind:this={dialogo} class="modal-login" onclose={cerrar} aria-labelledby="titulo-nueva">
    <div class="modal-encabezado"><h2 id="titulo-nueva">Nueva contraseña</h2><button type="button" class="modal-cerrar" aria-label="Cerrar ventana" disabled={procesando} onclick={() => dialogo.close()}>×</button></div>
    <form onsubmit={actualizar}>
        <label for="nueva-contrasena">Nueva contraseña</label>
        <input id="nueva-contrasena" type={visible ? 'text' : 'password'} autocomplete="new-password" minlength="8" bind:value={contrasena} required />
        <label for="confirmar-nueva">Confirmar contraseña</label>
        <input id="confirmar-nueva" type={visible ? 'text' : 'password'} autocomplete="new-password" minlength="8" bind:value={confirmar} required />
        <button type="button" onclick={() => visible = !visible}>{visible ? 'Ocultar contraseñas' : 'Mostrar contraseñas'}</button>
        <button type="submit" disabled={procesando}>{procesando ? 'Guardando...' : 'Guardar contraseña'}</button>
    </form>
    {#if mensaje}<p role="status">{mensaje}</p>{/if}
</dialog>

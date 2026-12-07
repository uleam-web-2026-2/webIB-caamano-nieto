<script lang="ts">
    import { URL_BASE, CLAVE_PUBLICA } from './lib/rest';
    import { sesion } from './stores/sesion.svelte';

    let { cancelar, alCompletar }: { cancelar: () => void; alCompletar: () => void } = $props();
    let actual = $state('');
    let nueva = $state('');
    let confirmar = $state('');
    let verActual = $state(false);
    let verNueva = $state(false);
    let verConfirmar = $state(false);
    let procesando = $state(false);
    let mensaje = $state('');

    async function guardar(evento: SubmitEvent) {
        evento.preventDefault();
        if (procesando) return;
        mensaje = '';
        if (!actual || nueva.length < 8) {
            mensaje = 'Ingresa la contraseña actual y una nueva de al menos 8 caracteres.';
            return;
        }
        if (nueva !== confirmar || nueva === actual) {
            mensaje = nueva !== confirmar ? 'Las contraseñas no coinciden.' : 'La nueva contraseña debe ser diferente de la actual.';
            return;
        }
        const correo = sesion.correo;
        const usuarioId = sesion.usuarioId;
        const tokenOriginal = sesion.token;
        if (!correo || !usuarioId || !tokenOriginal) {
            mensaje = 'Inicia sesión nuevamente.';
            return;
        }
        procesando = true;
        const base = { apikey: CLAVE_PUBLICA, 'Content-Type': 'application/json' };
        let tokenTemporal = '';
        let actualizado = false;
        try {
            const respuesta = await fetch(`${URL_BASE}/auth/v1/token?grant_type=password`, {
                method: 'POST', headers: base,
                body: JSON.stringify({ email: correo, password: actual })
            });
            if (!respuesta.ok) {
                mensaje = respuesta.status === 400 || respuesta.status === 401 ? 'No se pudo verificar la contraseña actual.' : 'No se pudo verificar la cuenta. Intenta nuevamente más tarde.';
                return;
            }
            const datos = await respuesta.json();
            if (typeof datos.access_token === 'string') tokenTemporal = datos.access_token;
            if (!tokenTemporal || datos.user?.id !== usuarioId || sesion.token !== tokenOriginal) {
                mensaje = 'La sesión cambió. Inicia sesión nuevamente.';
                return;
            }
            const headers = { ...base, Authorization: `Bearer ${tokenTemporal}` };
            const cambio = await fetch(`${URL_BASE}/auth/v1/user`, {
                method: 'PUT', headers, body: JSON.stringify({ password: nueva })
            });
            if (!cambio.ok) {
                mensaje = 'No se pudo cambiar la contraseña. Revisa los requisitos de seguridad.';
                return;
            }
            actualizado = true;
            actual = ''; nueva = ''; confirmar = '';
        } catch {
            mensaje = 'No se pudo completar la solicitud. Comprueba tu conexión.';
        } finally {
            if (tokenTemporal) {
                try {
                    await fetch(`${URL_BASE}/auth/v1/logout?scope=${actualizado ? 'global' : 'local'}`, {
                        method: 'POST', headers: { ...base, Authorization: `Bearer ${tokenTemporal}` }
                    });
                } catch { /* La actualización puede haber concluido. */ }
            }
            procesando = false;
            if (actualizado && sesion.token === tokenOriginal) alCompletar();
        }
    }
</script>

<form onsubmit={guardar}>
    <h3>Cambiar contraseña</h3>
    <label for="cambio-actual">Contraseña actual</label>
    <input id="cambio-actual" type={verActual ? 'text' : 'password'} autocomplete="current-password" bind:value={actual} disabled={procesando} required />
    <button type="button" onclick={() => verActual = !verActual}>{verActual ? 'Ocultar' : 'Mostrar'} contraseña actual</button>
    <label for="cambio-nueva">Nueva contraseña</label>
    <input id="cambio-nueva" type={verNueva ? 'text' : 'password'} autocomplete="new-password" bind:value={nueva} minlength="8" disabled={procesando} required />
    <button type="button" onclick={() => verNueva = !verNueva}>{verNueva ? 'Ocultar' : 'Mostrar'} nueva contraseña</button>
    <label for="cambio-confirmar">Confirmar nueva contraseña</label>
    <input id="cambio-confirmar" type={verConfirmar ? 'text' : 'password'} autocomplete="new-password" bind:value={confirmar} minlength="8" disabled={procesando} required />
    <button type="button" onclick={() => verConfirmar = !verConfirmar}>{verConfirmar ? 'Ocultar' : 'Mostrar'} confirmación</button>
    <p>La nueva contraseña debe tener al menos 8 caracteres.</p>
    <button type="submit" disabled={procesando}>{procesando ? 'Guardando...' : 'Guardar nueva contraseña'}</button>
    <button type="button" onclick={cancelar} disabled={procesando}>Cancelar</button>
    {#if mensaje}<p role="status">{mensaje}</p>{/if}
</form>

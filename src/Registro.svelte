<script lang="ts">
    import { onMount } from 'svelte';
    import { registrarEvento } from './lib/analitica';

    import {
        URL_BASE,
        CLAVE_PUBLICA
    } from './lib/rest';

    let {
        cerrar,
        abrirLogin
    }: {
        cerrar: () => void;
        abrirLogin: () => void;
    } = $props();

    let dialogo: HTMLDialogElement;

    let nombreUsuario = $state('');
    let correo = $state('');
    let contrasena = $state('');
    let visible = $state(false);
    let confirmarContrasena = $state('');

    let procesando = $state(false);
    let mensaje = $state('');
    let registroExitoso = $state(false);

    onMount(() => {
        dialogo.showModal();
    });

    function cerrarModal() {
        dialogo.close();
    }

    function validar(): boolean {
        const nombre = nombreUsuario.trim();

        if (nombre.length < 3 || nombre.length > 30) {
            mensaje = 'El nombre de usuario debe tener entre 3 y 30 caracteres.';
            return false;
        }

        if (correo.trim() === '') {
            mensaje = 'Ingrese su correo electrónico.';
            return false;
        }

        if (contrasena.length < 8) {
            mensaje = 'La contraseña debe tener al menos 8 caracteres.';
            return false;
        }

        if (contrasena !== confirmarContrasena) {
            mensaje = 'Las contraseñas no coinciden.';
            return false;
        }

        return true;
    }

    async function registrarUsuario(evento: SubmitEvent) {
        evento.preventDefault();

        if (procesando || registroExitoso) return;

        mensaje = '';

        if (!validar()) return;

        procesando = true;

        try {
            const respuesta = await fetch(
                `${URL_BASE}/auth/v1/signup?redirect_to=${encodeURIComponent(window.location.origin + '/')}`,
                {
                    method: 'POST',

                    headers: {
                        apikey: CLAVE_PUBLICA,
                        'Content-Type': 'application/json'
                    },

                    body: JSON.stringify({
                        email: correo.trim(),
                        password: contrasena,

                        data: {
                            nombre_usuario: nombreUsuario.trim()
                        }
                    })
                }
            );

            const datos = await respuesta.json();

            if (!respuesta.ok) {
                if (datos.code === 'user_already_exists') {

                    mensaje = 'El correo electrónico ya está registrado.';

                } else if (datos.code === 'weak_password') {

                    mensaje = 'La contraseña no cumple los requisitos de seguridad.';

                } else if (datos.code === 'unexpected_failure') {

                    mensaje = 'No se pudo crear la cuenta. El nombre de usuario podría estar ocupado.';

                } else {

                    mensaje = 'No se pudo completar el registro. Intente nuevamente.';
                }

                return;
            }

            registroExitoso = true;

            registrarEvento('sign_up', { method: 'email' });

            if (datos.access_token) {

                mensaje = 'Registro completado. Ya puede iniciar sesión.';

            } else {

                mensaje = 'Solicitud de registro recibida. Revise su correo electrónico para confirmar la cuenta.';
            }

            nombreUsuario = '';
            correo = '';
            contrasena = '';
            confirmarContrasena = '';

        } catch (error) {

            console.error(error);

            mensaje = 'No se pudo conectar con Supabase.';

        } finally {

            procesando = false;
        }
    }
</script>

<dialog
    bind:this={dialogo}
    class="modal-login"
    onclose={cerrar}
    aria-labelledby="titulo-registro"
>

    <div class="modal-encabezado">

        <div>

            <p class="modal-marca">✦ VIRTUAL ART</p>

            <h2 id="titulo-registro">
                Crear una cuenta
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

    {#if !registroExitoso}

        <form onsubmit={registrarUsuario}>

            <label for="nombre-registro">
                Nombre de usuario
            </label>

            <input
                id="nombre-registro"
                type="text"
                bind:value={nombreUsuario}
                autocomplete="username"
                minlength="3"
                maxlength="30"
                required
            />

            <label for="correo-registro">
                Correo electrónico
            </label>

            <input
                id="correo-registro"
                type="email"
                bind:value={correo}
                autocomplete="email"
                required
            />

            <label for="contrasena-registro">
                Contraseña
            </label>

            <input
                id="contrasena-registro"
                type={visible ? 'text' : 'password'}
                bind:value={contrasena}
                autocomplete="new-password"
                minlength="8"
                required
            />

            <label for="confirmar-registro">
                Confirmar contraseña
            </label>

            <input
                id="confirmar-registro"
                type={visible ? 'text' : 'password'}
                bind:value={confirmarContrasena}
                autocomplete="new-password"
                minlength="8"
                required
            />

            <button type="button" onclick={() => visible = !visible}>{visible ? 'Ocultar contraseñas' : 'Mostrar contraseñas'}</button>

            <!-- Aviso de privacidad -->

            <p class="aviso-privacidad">

                Consulta nuestro

                <a
                    href="./privacidad.html"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    Aviso de privacidad
                </a>

                para conocer cómo tratamos tus datos personales.

            </p>

            <button
                type="submit"
                disabled={procesando}
            >
                {procesando
                    ? 'Registrando...'
                    : 'Registrarse'}
            </button>

        </form>

    {/if}

    {#if mensaje}

        <p role="status">
            {mensaje}
        </p>

    {/if}

    <p class="enlace-registro">

        ¿Ya tienes una cuenta?

        <button
            type="button"
            class="boton-enlace"
            onclick={abrirLogin}
            disabled={procesando}
        >
            Iniciar sesión
        </button>

    </p>

</dialog>

<style>
    .enlace-registro {
        margin-top: 18px;
        text-align: center;
        font-size: 0.9rem;
    }

    .boton-enlace {
        background: transparent;
        color: #168f84;
        border: none;
        padding: 5px;
        font-weight: bold;
        cursor: pointer;
        text-decoration: underline;
    }

    .aviso-privacidad {
        font-size: 0.85rem;
        line-height: 1.5;
        color: #475569;
        margin: 14px 0;
    }

    .aviso-privacidad a {
        color: #0f766e;
        font-weight: bold;
        text-decoration: underline;
    }

    .aviso-privacidad a:focus-visible {
        outline: 3px solid #0f766e;
        outline-offset: 3px;
    }
</style>

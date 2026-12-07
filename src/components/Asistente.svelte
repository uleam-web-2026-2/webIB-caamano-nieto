<script lang="ts">
    import { registrarEvento } from '../lib/analitica';
    import {
        pedirSugerenciaProyecto,
        type SugerenciaProyecto
    } from '../lib/asistente';

    let {
        titulo = '',
        tipoArte = '',
        alAplicar
    }: {
        titulo?: string;
        tipoArte?: string;
        alAplicar: (propuesta: SugerenciaProyecto) => void;
    } = $props();

    let abierto = $state(false);
    let idea = $state('');
    let sugerencia = $state<SugerenciaProyecto | null>(null);
    let cargando = $state(false);
    let error = $state('');

    async function generar() {
        error = '';
        sugerencia = null;
        cargando = true;

        try {
            sugerencia = await pedirSugerenciaProyecto(
                idea,
                titulo,
                tipoArte
            );
            registrarEvento('ai_suggestion', { accion: 'generada' });
        } catch (e) {
            error = e instanceof Error
                ? e.message
                : 'Error al consultar el asistente.';
        } finally {
            cargando = false;
        }
    }

    function aplicar() {
        if (!sugerencia) return;

        alAplicar(sugerencia);

        sugerencia = null;
        idea = '';
        abierto = false;
    }

    function descartar() {
        sugerencia = null;
        error = '';
    }
</script>

<div class="asistente-ia">

    <button
        type="button"
        class="btn-secundario"
        aria-expanded={abierto}
        onclick={() => (abierto = !abierto)}
    >
        {abierto
            ? 'Cerrar asistente de redacción'
            : '✨ Generar título y descripción con IA'}
    </button>

    {#if abierto}

        <div
            class="panel-ia"
            role="region"
            aria-label="Asistente de redacción con inteligencia artificial"
        >

            <p class="nota-ia">
                Describe brevemente tu obra.
                El texto se enviará a Google Gemini
                para generar un título y una descripción.
                No incluyas datos personales.

                <a
                    href="./privacidad.html"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    Aviso de privacidad
                </a>
            </p>

            <label for="idea-ia">
                Tu idea breve
            </label>

            <input
                id="idea-ia"
                type="text"
                bind:value={idea}
                maxlength="500"
                placeholder="Ej. Pintura al óleo sobre los paisajes costeros de Manabí"
                disabled={cargando}
            />

            <button
                type="button"
                onclick={generar}
                disabled={cargando || idea.trim().length < 5}
            >
                {cargando
                    ? 'Generando propuesta...'
                    : 'Pedir sugerencia'}
            </button>

            {#if error}

                <p role="alert" class="error-ia">
                    {error}
                    Puedes completar el formulario manualmente.
                </p>

            {/if}

            {#if sugerencia}

                <div class="resultado-ia">

                    <div role="status">

                        <strong>Propuesta generada por IA</strong>

                        <p>
                            <strong>Título:</strong>
                            {sugerencia.titulo}
                        </p>

                        <p>
                            <strong>Descripción:</strong>
                            {sugerencia.descripcion}
                        </p>

                    </div>

                    <p class="nota-ia">
                        Puedes editar ambos campos después de aceptar.
                        No se guardará el proyecto automáticamente.
                    </p>

                    <div class="acciones-ia">

                        <button
                            type="button"
                            onclick={aplicar}
                        >
                            Usar esta sugerencia
                        </button>

                        <button
                            type="button"
                            class="btn-secundario"
                            onclick={descartar}
                        >
                            Descartar
                        </button>

                    </div>

                </div>

            {/if}

        </div>

    {/if}

</div>

<style>
    .asistente-ia {
        margin: 10px 0 14px;
    }

    .panel-ia {
        margin-top: 10px;
        padding: 14px;
        border: 1px solid var(--borde, #cbd5e1);
        border-radius: 8px;
        background-color: #f8fafc;
    }

    .nota-ia {
        font-size: 0.88rem;
        color: #475569;
        margin-top: 0;
    }

    .nota-ia a {
        color: #0f766e;
        text-decoration: underline;
    }

    .error-ia {
        color: #b91c1c;
        margin-top: 8px;
    }

    .resultado-ia {
        margin-top: 12px;
        padding: 12px;
        background: #ecfdf5;
        border: 1px solid #10b981;
        border-radius: 6px;
    }

    .acciones-ia {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 8px;
    }

    .btn-secundario {
        background: #ffffff;
        color: #0f766e;
        border: 1px solid #0f766e;
    }
</style>

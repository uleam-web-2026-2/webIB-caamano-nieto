<script lang="ts">
    import { onMount } from 'svelte';
    import { supabase } from './lib/supabase';

    interface Dinamica {
        id: number;
        nombre: string;
    }

    let {
        alRegistrar = () => {}
    }: {
        alRegistrar?: () => void;
    } = $props();

    let titulo = $state('');
    let tipoArte = $state('');
    let dinamicaId = $state('');
    let descripcion = $state('');

    let dinamicas = $state<Dinamica[]>([]);
    let errores = $state<Record<string, string>>({});
    let enviando = $state(false);
    let mensaje = $state('');

    onMount(async () => {
        const { data, error } = await supabase
            .from('dinamicas')
            .select('id, nombre')
            .order('id');

        if (error) {
            console.error('Error al cargar dinámicas:', error);
            mensaje = 'No se pudieron cargar las dinámicas creativas.';
        } else {
            dinamicas = data ?? [];
        }
    });

    function validar(): boolean {
        const nuevosErrores: Record<string, string> = {};

        if (!titulo.trim()) {
            nuevosErrores.titulo = 'Escriba el título del proyecto.';
        } else if (titulo.trim().length < 3) {
            nuevosErrores.titulo = 'El título debe tener al menos 3 caracteres.';
        } else if (titulo.trim().length > 100) {
            nuevosErrores.titulo = 'El título no puede superar los 100 caracteres.';
        }

        if (!tipoArte) {
            nuevosErrores.tipoArte = 'Seleccione un tipo de arte.';
        }

        if (descripcion.length > 500) {
            nuevosErrores.descripcion = 'La descripción no puede superar los 500 caracteres.';
        }

        errores = nuevosErrores;

        return Object.keys(nuevosErrores).length === 0;
    }

    async function registrarProyecto(evento: SubmitEvent) {
        evento.preventDefault();
        mensaje = '';

        if (!validar()) {
            return;
        }

        enviando = true;

        try {
            const { error } = await supabase
                .from('proyectos')
                .insert({
                    titulo: titulo.trim(),
                    tipo_arte: tipoArte,
                    descripcion: descripcion.trim() || null,
                    dinamica_id: dinamicaId ? Number(dinamicaId) : null,
                    estado: 'borrador'
                });

            if (error) {
                if (
                    error.code === '42501' ||
                    error.message.toLowerCase().includes('row-level security')
                ) {
                    mensaje = 'No tienes permiso para registrar proyectos. Inicia sesión.';
                } else {
                    throw error;
                }

                return;
            }

            mensaje = 'Proyecto artístico registrado correctamente.';

            titulo = '';
            tipoArte = '';
            dinamicaId = '';
            descripcion = '';
            errores = {};

            alRegistrar();

        } catch (error) {
            console.error('Error al registrar proyecto:', error);
            mensaje = 'Ocurrió un error al guardar el proyecto.';

        } finally {
            enviando = false;
        }
    }
</script>

<section aria-labelledby="titulo-nuevo">
    <h2 id="titulo-nuevo">Nuevo proyecto artístico</h2>

    <form onsubmit={registrarProyecto} novalidate>
        <label for="titulo">Título del proyecto</label>
        <input
            type="text"
            id="titulo"
            name="titulo"
            bind:value={titulo}
            required
            aria-invalid={Boolean(errores.titulo)}
            aria-describedby={errores.titulo ? 'titulo-error' : undefined}
        />

        {#if errores.titulo}
            <p id="titulo-error" class="mensaje-error">
                {errores.titulo}
            </p>
        {/if}

        <label for="tipo-arte">Tipo de arte</label>
        <select
            id="tipo-arte"
            name="tipo-arte"
            bind:value={tipoArte}
            required
            aria-invalid={Boolean(errores.tipoArte)}
            aria-describedby={errores.tipoArte ? 'tipo-arte-error' : undefined}
        >
            <option value="">Seleccione un tipo de arte</option>
            <option value="Ilustración digital">Ilustración digital</option>
            <option value="Fotografía">Fotografía</option>
            <option value="Pintura">Pintura</option>
        </select>

        {#if errores.tipoArte}
            <p id="tipo-arte-error" class="mensaje-error">
                {errores.tipoArte}
            </p>
        {/if}

        <label for="dinamica">Dinámica creativa</label>
        <select
            id="dinamica"
            name="dinamica"
            bind:value={dinamicaId}
        >
            <option value="">Sin dinámica</option>

            {#each dinamicas as dinamica (dinamica.id)}
                <option value={String(dinamica.id)}>
                    {dinamica.nombre}
                </option>
            {/each}
        </select>

        <label for="descripcion">Descripción del proyecto</label>
        <textarea
            id="descripcion"
            name="descripcion"
            bind:value={descripcion}
            aria-invalid={Boolean(errores.descripcion)}
            aria-describedby={errores.descripcion ? 'descripcion-error' : undefined}
        ></textarea>

        {#if errores.descripcion}
            <p id="descripcion-error" class="mensaje-error">
                {errores.descripcion}
            </p>
        {/if}

        <button type="submit" disabled={enviando}>
            {enviando ? 'Registrando...' : 'Registrar proyecto'}
        </button>

        {#if mensaje}
            <p role="status">{mensaje}</p>
        {/if}
    </form>
</section>
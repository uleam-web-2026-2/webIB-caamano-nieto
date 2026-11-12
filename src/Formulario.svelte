<script lang="ts">
    import { onMount } from 'svelte';
    import { URL_BASE, cabeceras, leerSesion } from './lib/rest';

    interface Dinamica {
        id: number;
        nombre: string;
    }

    interface Borrador {
        titulo: string;
        tipoArte: string;
        descripcion: string;
        dinamicaId: string;
    }

    const CLAVE_BORRADOR = 'virtualart.borrador';

    let {
        alRegistrar = () => {}
    }: {
        alRegistrar?: () => void | Promise<void>;
    } = $props();

    let dinamicas = $state<Dinamica[]>([]);
    let cargandoDinamicas = $state(true);

    let titulo = $state('');
    let tipoArte = $state('');
    let descripcion = $state('');
    let dinamicaId = $state('');

    let enviando = $state(false);
    let mensaje = $state('');
    let esError = $state(false);
    let hayBorrador = $state(false);

    function leerBorrador() {
        const guardado = sessionStorage.getItem(CLAVE_BORRADOR);
        if (guardado === null) return;

        try {
            const dato = JSON.parse(guardado) as Partial<Borrador>;
            titulo = typeof dato.titulo === 'string' ? dato.titulo : '';
            tipoArte = typeof dato.tipoArte === 'string' ? dato.tipoArte : '';
            descripcion = typeof dato.descripcion === 'string' ? dato.descripcion : '';
            dinamicaId = typeof dato.dinamicaId === 'string' ? dato.dinamicaId : '';
            hayBorrador = Boolean(titulo || tipoArte || descripcion || dinamicaId);
        } catch (error) {
            console.error('Borrador corrupto en sessionStorage:', error);
            sessionStorage.removeItem(CLAVE_BORRADOR);
        }
    }

    function guardarBorrador() {
        const vacio =
            titulo.trim() === '' &&
            tipoArte.trim() === '' &&
            descripcion.trim() === '' &&
            dinamicaId === '';

        if (vacio) {
            sessionStorage.removeItem(CLAVE_BORRADOR);
            hayBorrador = false;
            return;
        }

        const borrador: Borrador = {
            titulo,
            tipoArte,
            descripcion,
            dinamicaId
        };
        sessionStorage.setItem(CLAVE_BORRADOR, JSON.stringify(borrador));
        hayBorrador = true;
    }

    function limpiarBorrador() {
        sessionStorage.removeItem(CLAVE_BORRADOR);
        titulo = '';
        tipoArte = '';
        descripcion = '';
        dinamicaId = '';
        hayBorrador = false;
        mensaje = '';
        esError = false;
    }

    async function cargarDinamicas() {
        cargandoDinamicas = true;
        try {
            const respuesta = await fetch(
                `${URL_BASE}/rest/v1/dinamicas?select=id,nombre&order=nombre.asc`,
                { headers: cabeceras() }
            );
            if (respuesta.ok) {
                dinamicas = await respuesta.json();
            }
        } catch (error) {
            console.error('Error al cargar dinámicas:', error);
        } finally {
            cargandoDinamicas = false;
        }
    }

    async function registrarProyecto(evento: SubmitEvent) {
        evento.preventDefault();
        mensaje = '';
        esError = false;

        if (!leerSesion()) {
            esError = true;
            mensaje = 'Debes iniciar sesión para registrar un proyecto.';
            return;
        }

        enviando = true;
        try {
            const respuesta = await fetch(`${URL_BASE}/rest/v1/proyectos`, {
                method: 'POST',
                headers: {
                    ...cabeceras(),
                    Prefer: 'return=representation'
                },
                body: JSON.stringify({
                    titulo: titulo.trim(),
                    tipo_arte: tipoArte.trim(),
                    descripcion: descripcion.trim() || null,
                    estado: 'borrador',
                    dinamica_id: dinamicaId ? Number(dinamicaId) : null
                })
            });

            if (!respuesta.ok) {
                esError = true;
                mensaje = `No se pudo registrar el proyecto (respondió ${respuesta.status}).`;
                return;
            }

            const filas = await respuesta.json();
            if (!Array.isArray(filas) || filas.length === 0) {
                esError = true;
                mensaje = 'No tienes permiso para crear proyectos.';
                return;
            }

            limpiarBorrador();
            mensaje = 'Proyecto registrado correctamente.';
            await alRegistrar();
        } catch (error) {
            console.error('Error al registrar proyecto:', error);
            esError = true;
            mensaje = 'Error de conexión al guardar el proyecto.';
        } finally {
            enviando = false;
        }
    }

    onMount(() => {
        leerBorrador();
        cargarDinamicas();
    });
</script>

<h2>Registrar nuevo proyecto</h2>

<form onsubmit={registrarProyecto} oninput={guardarBorrador} onchange={guardarBorrador}>
    <label for="titulo">Título del proyecto</label>
    <input
        id="titulo"
        name="titulo"
        type="text"
        bind:value={titulo}
        required
    />

    <label for="tipo_arte">Tipo de arte</label>
    <input
        id="tipo_arte"
        name="tipo_arte"
        type="text"
        placeholder="Ej. Ilustración digital, Fotografía, Pintura"
        bind:value={tipoArte}
        required
    />

    <label for="dinamica">Dinámica artística</label>
    <select id="dinamica" name="dinamica" bind:value={dinamicaId} disabled={cargandoDinamicas}>
        <option value="">Sin dinámica</option>
        {#each dinamicas as d (d.id)}
            <option value={String(d.id)}>{d.nombre}</option>
        {/each}
    </select>

    <label for="descripcion">Descripción</label>
    <textarea
        id="descripcion"
        name="descripcion"
        rows="3"
        bind:value={descripcion}
    ></textarea>

    <div style="display: flex; gap: 10px; align-items: center; margin-top: 12px;">
        <button type="submit" disabled={enviando}>
            {enviando ? 'Guardando...' : 'Guardar proyecto'}
        </button>

        {#if hayBorrador}
            <button type="button" onclick={limpiarBorrador} disabled={enviando}>
                Descartar borrador
            </button>
        {/if}
    </div>
</form>

{#if mensaje}
    <p role={esError ? 'alert' : 'status'}>{mensaje}</p>
{/if}
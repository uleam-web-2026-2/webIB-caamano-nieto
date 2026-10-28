<script lang="ts">
    import Formulario from './Formulario.svelte';
</script>
<header>
    <p>Virtual Art</p>

    <nav>
        <a href="#">Proyectos</a>
        <a href="#">Dinámicas</a>
    </nav>
</header>

<main>
    <h1>Mis proyectos artísticos</h1>

    <table>
        <caption>Listado de mis proyectos artísticos</caption>

        <thead>
            <tr>
                <th scope="col">Proyecto</th>
                <th scope="col">Tipo de arte</th>
                <th scope="col">Dinámica</th>
                <th scope="col">Estado</th>
                <th scope="col">Acción</th>
            </tr>
        </thead>

        <tbody>
            <tr>
                <td>Atardecer en Manta</td>
                <td>Ilustración digital</td>
                <td>Colores del océano</td>
                <td>Borrador</td>
                <td><a href="#">Ver</a></td>
            </tr>

            <tr>
                <td>Naturaleza urbana</td>
                <td>Fotografía</td>
                <td>Ciudad en verde</td>
                <td>Publicado</td>
                <td><a href="#">Ver</a></td>
            </tr>

            <tr>
                <td>Raíces del Ecuador</td>
                <td>Pintura</td>
                <td>Colores de mi tierra</td>
                <td>Finalizado</td>
                <td><a href="#">Ver</a></td>
            </tr>
        </tbody>
    </table>

    <Formulario />
</main>

<footer>
    <p>Virtual Art · Comunidad artística</p>
</footer>
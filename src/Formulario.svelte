<section aria-labelledby="titulo-nuevo">
    <h2 id="titulo-nuevo">Nuevo proyecto artístico</h2>

    <form action="#" method="post">
        <!-- Título del proyecto -->
        <label for="titulo">Título del proyecto</label>
        <input
            type="text"
            id="titulo"
            name="titulo"
            required
            aria-invalid="true"
            aria-describedby="titulo-error"
        />
        <p id="titulo-error" class="mensaje-error">
            Error: Escriba un título para identificar su proyecto artístico.
        </p>

        <!-- Tipo de arte -->
        <label for="tipo-arte">Tipo de arte</label>
        <select
            id="tipo-arte"
            name="tipo-arte"
            required
            aria-invalid="true"
            aria-describedby="tipo-arte-error"
        >
            <option value="">Seleccione un tipo de arte</option>
            <option value="ilustracion">Ilustración digital</option>
            <option value="fotografia">Fotografía</option>
            <option value="pintura">Pintura</option>
        </select>
        <p id="tipo-arte-error" class="mensaje-error">
            Error: Seleccione un tipo de arte para continuar.
        </p>

        <!-- Dinámica creativa -->
        <label for="dinamica">Dinámica creativa</label>
        <select id="dinamica" name="dinamica">
            <option value="">Sin dinámica</option>
            <option value="oceano">Colores del océano</option>
            <option value="verde">Ciudad en verde</option>
            <option value="ecuador">Colores de mi tierra</option>
        </select>

        <!-- Descripción del proyecto -->
        <label for="descripcion">Descripción del proyecto</label>
        <textarea
            id="descripcion"
            name="descripcion"
        ></textarea>

        <!-- Botón de envío -->
        <button type="submit">Registrar proyecto</button>
    </form>
</section>

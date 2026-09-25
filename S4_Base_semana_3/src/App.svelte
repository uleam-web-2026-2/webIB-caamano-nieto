<script lang="ts">
  // Listado de la semana 3 — caso docente: mesa de ayuda.
  // El estado se muestra SOLO con un punto de color: eso es lo que se corrige el viernes.
  type Estado = 'abierto' | 'en-proceso' | 'resuelto';
  type Ticket = { id: number; asunto: string; aula: string; estado: Estado };

  const tickets: Ticket[] = [
    { id: 1042, asunto: 'Proyector del aula 309 sin señal', aula: 'Aula 309', estado: 'abierto' },
    { id: 1039, asunto: 'Sin acceso al aula virtual', aula: 'Decanato', estado: 'en-proceso' },
    { id: 1031, asunto: 'Impresora del decanato atascada', aula: 'Decanato', estado: 'resuelto' },
    { id: 1028, asunto: 'Teclado dañado en el laboratorio 2', aula: 'Lab. 2', estado: 'abierto' },
  ];
</script>

<main>
  <h1>Mesa de ayuda · FCVT</h1>

  <section aria-labelledby="titulo-listado">
    <h2 id="titulo-listado">Tickets asignados a usted</h2>
    <table>
      <thead>
        <tr>
          <th scope="col">N.º</th>
          <th scope="col">Asunto</th>
          <th scope="col">Aula o dependencia</th>
          <th scope="col">Estado</th>
        </tr>
      </thead>
      <tbody>
        {#each tickets as t (t.id)}
          <tr>
            <td>{t.id}</td>
            <td>{t.asunto}</td>
            <td>{t.aula}</td>
            <td><span class="punto {t.estado}"></span></td>
          </tr>
        {/each}
      </tbody>
    </table>
  </section>
</main>

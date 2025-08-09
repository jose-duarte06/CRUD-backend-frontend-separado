document.addEventListener("DOMContentLoaded", () => {
  console.log("[DOMContentLoaded] Iniciando app.js");

  const API = "http://127.0.0.1:4000";
  const tabla = document.getElementById("tabla-alumnos");
  const formulario = document.getElementById("form-alumno");
  const btnSubmit = document.getElementById("btn-submit");
  const btnCancelar = document.getElementById("btn-cancelar");

  if (!tabla) console.error("No existe #tabla-alumnos");
  if (!formulario) console.error("No existe #form-alumno");
  if (!btnSubmit) console.error("No existe #btn-submit");

  let modoEdicion = false;
  let idEditando = null;

  const cargarAlumnos = () => {
    console.log("[cargarAlumnos] GET /alumnos");
    fetch(`${API}/alumnos`)
      .then(res => {
        console.log("[cargarAlumnos] status:", res.status);
        if (!res.ok) throw new Error(`GET /alumnos ${res.status}`);
        return res.json();
      })
      .then(data => {
        console.log("[cargarAlumnos] data:", data);
        tabla.innerHTML = "";
        data.forEach(alumno => {
          const fila = document.createElement("tr");
          fila.innerHTML = `
            <td>${alumno.id}</td>
            <td>${alumno.nombre}</td>
            <td>${alumno.apellido}</td>
            <td>${alumno.edad}</td>
            <td>${alumno.curso}</td>
            <td>
              <button class="btn-editar"
                data-id="${alumno.id}"
                data-nombre="${alumno.nombre}"
                data-apellido="${alumno.apellido}"
                data-edad="${alumno.edad}"
                data-curso="${alumno.curso}">
                Editar
              </button>
              <button class="btn-eliminar" data-id="${alumno.id}">
                Eliminar
              </button>
            </td>
          `;
          tabla.appendChild(fila);
        });

        document.querySelectorAll(".btn-editar").forEach(btn => {
          btn.addEventListener("click", () => {
            const { id, nombre, apellido, edad, curso } = btn.dataset;
            document.getElementById("nombre").value = nombre;
            document.getElementById("apellido").value = apellido;
            document.getElementById("edad").value = edad;
            document.getElementById("curso").value = curso;
            idEditando = id;
            modoEdicion = true;
            btnSubmit.textContent = "Guardar Cambios";
            btnCancelar.style.display = "inline-block";
          });
        });

        document.querySelectorAll(".btn-eliminar").forEach(btn => {
          btn.addEventListener("click", () => {
            const id = btn.dataset.id;
            if (!confirm("¿Seguro que quieres eliminar este alumno?")) return;

            console.log("[eliminar] DELETE /eliminar/", id);
            fetch(`${API}/eliminar/${id}`, { method: "DELETE" })
              .then(async res => {
                console.log("[eliminar] status:", res.status);
                if (!res.ok) {
                  const t = await res.text();
                  throw new Error(`DELETE /eliminar ${res.status} - ${t}`);
                }
                return res.json();
              })
              .then(data => {
                alert(data.mensaje);
                cargarAlumnos();
              })
              .catch(err => {
                console.error(err);
                alert("No se pudo eliminar");
              });
          });
        });
      })
      .catch(err => console.error("Error al obtener alumnos:", err));
  };

  cargarAlumnos();

  // SUBMIT AGREGAR / ACTUALIZAR
  formulario.addEventListener("submit", (e) => {
    e.preventDefault();
    console.log("[submit] disparado. modoEdicion=", modoEdicion, " idEditando=", idEditando);

    const datos = {
      nombre: document.getElementById("nombre").value.trim(),
      apellido: document.getElementById("apellido").value.trim(),
      edad: parseInt(document.getElementById("edad").value, 10),
      curso: document.getElementById("curso").value.trim()
    };
    console.log("[submit] datos:", datos);

    if (!datos.nombre || !datos.apellido || isNaN(datos.edad) || !datos.curso) {
      alert("Completa todos los campos correctamente.");
      return;
    }

    if (modoEdicion) {
      console.log("[actualizar] PUT /actualizar/", idEditando);
      fetch(`${API}/actualizar/${idEditando}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datos),
      })
        .then(async res => {
          console.log("[actualizar] status:", res.status);
          if (!res.ok) {
            const t = await res.text();
            throw new Error(`PUT /actualizar ${res.status} - ${t}`);
          }
          return res.json();
        })
        .then(data => {
          alert(data.mensaje);
          modoEdicion = false;
          idEditando = null;
          formulario.reset();
          btnSubmit.textContent = "Agregar Alumno";
          btnCancelar.style.display = "none";
          cargarAlumnos();
        })
        .catch(err => {
          console.error(err);
          alert("No se pudo actualizar");
        });

    } else {
      console.log("[agregar] POST /agregar");
      fetch(`${API}/agregar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datos),
      })
        .then(async res => {
          console.log("[agregar] status:", res.status);
          if (!res.ok) {
            const t = await res.text();
            throw new Error(`POST /agregar ${res.status} - ${t}`);
          }
          return res.json();
        })
        .then(data => {
          alert(data.mensaje);
          formulario.reset();
          cargarAlumnos();
        })
        .catch(err => {
          console.error(err);
          alert("No se pudo agregar");
        });
    }
  });

  btnCancelar.addEventListener("click", () => {
    modoEdicion = false;
    idEditando = null;
    formulario.reset();
    btnSubmit.textContent = "Agregar Alumno";
    btnCancelar.style.display = "none";
  });
});

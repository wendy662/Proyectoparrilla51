(() => {
  const $ = (id) => document.getElementById(id);

 
  const sidebar = $('sidebar');
  const menuIcon = document.querySelector('.btn i.bi-list');
  if (menuIcon && sidebar) {
    menuIcon.addEventListener('click', () => { sidebar.style.width = '250px'; });
    document.addEventListener('click', (e) => {
      const inside = sidebar.contains(e.target);
      const isBtn = e.target.closest('.btn');
      if (!inside && !isBtn) sidebar.style.width = '0';
    });
  }

  
  const show = (id) => { const el = $(id); if (el) el.style.display = 'block'; };
  const hide = (id) => { const el = $(id); if (el) el.style.display = 'none'; };

  $('btn-menu')?.addEventListener('click', (e) => {
    e.preventDefault();
    show('Carta_menu'); hide('form-reservas'); hide('seccion-pedidos'); hide('confirmacion-reserva'); hide('seccion-hero'); hide('seccion-inicio');
    if (sidebar) sidebar.style.width = '0';
  });

  $('btn-reservas')?.addEventListener('click', (e) => {
    e.preventDefault();
    show('form-reservas'); hide('Carta_menu'); hide('seccion-pedidos'); hide('confirmacion-reserva'); hide('seccion-hero'); hide('seccion-inicio');
    if (sidebar) sidebar.style.width = '0';
  });

  $('btn-pedidos')?.addEventListener('click', (e) => {
    e.preventDefault();
    show('seccion-pedidos'); hide('Carta_menu'); hide('form-reservas'); hide('confirmacion-reserva'); hide('seccion-hero'); hide('seccion-inicio');
    if (sidebar) sidebar.style.width = '0';
  });

  $('btn-inicio')?.addEventListener('click', (e) => {
    e.preventDefault();
    show('seccion-inicio'); show('seccion-hero'); hide('Carta_menu'); hide('form-reservas'); hide('seccion-pedidos'); hide('confirmacion-reserva'); 
    if (sidebar) sidebar.style.width = '0';
  });

 
  const form = $('formulario-reservas');
  const selectPersonas = $('personas');
  const selectEvento = $('evento');

  if (form) {
   
    let extraPersonas = $('personas-extra');
    if (!extraPersonas) {
      extraPersonas = document.createElement("input");
      extraPersonas.type = "number";
      extraPersonas.id = "personas-extra";
      extraPersonas.min = "5";
      extraPersonas.max = "10";
      extraPersonas.placeholder = "Escribe el número de personas (5-10)";
      extraPersonas.style.display = "none";
      selectPersonas.insertAdjacentElement("afterend", extraPersonas);
    }

    let extraEvento = $('evento-extra');
    if (!extraEvento) {
      extraEvento = document.createElement("input");
      extraEvento.type = "text";
      extraEvento.id = "evento-extra";
      extraEvento.placeholder = "Escribe el tipo de evento";
      extraEvento.style.display = "none";
      selectEvento.insertAdjacentElement("afterend", extraEvento);
    }

    
    selectPersonas.addEventListener("change", function () {
      if (selectPersonas.value === "5 o más") {
        extraPersonas.style.display = "block";
        extraPersonas.required = true;
      } else {
        extraPersonas.style.display = "none";
        extraPersonas.required = false;
        extraPersonas.value = "";
        quitarErrorCampo(extraPersonas);
      }
    });

    selectEvento.addEventListener("change", function () {
      if (selectEvento.value === "Otro") {
        extraEvento.style.display = "block";
        extraEvento.required = true;
      } else {
        extraEvento.style.display = "none";
        extraEvento.required = false;
        extraEvento.value = "";
        quitarErrorCampo(extraEvento);
      }
    });

    
    function marcarErrorCampo(campo) {
      campo.classList.add("error");
      const lbl = campo.previousElementSibling;
      if (lbl && lbl.tagName.toLowerCase() === "label") lbl.classList.add("error-label");
    }

    function quitarErrorCampo(campo) {
      campo.classList.remove("error");
      const lbl = campo.previousElementSibling;
      if (lbl && lbl.tagName.toLowerCase() === "label") lbl.classList.remove("error-label");
    }

    function attachClearListeners(campo) {
      campo.addEventListener("input", () => {
        if (campo.checkValidity()) quitarErrorCampo(campo);
      });
      campo.addEventListener("change", () => {
        if (campo.checkValidity()) quitarErrorCampo(campo);
      });
    }

    form.querySelectorAll("input, select, textarea").forEach(attachClearListeners);

    
    form.addEventListener("submit", function (e) {
      let valido = true;

      form.querySelectorAll("input, select, textarea").forEach(campo => {
        if (campo.offsetParent !== null && campo.required && !campo.checkValidity()) {
          marcarErrorCampo(campo);
          valido = false;
        } else {
          quitarErrorCampo(campo);
        }
      });

      if (selectPersonas.value === "5 o más") {
        const cantidad = parseInt(extraPersonas.value);
        if (isNaN(cantidad) || cantidad < 5 || cantidad > 10) {
          marcarErrorCampo(extraPersonas);
          valido = false;
        }
      }

      if (selectEvento.value === "Otro" && extraEvento.value.trim() === "") {
        marcarErrorCampo(extraEvento);
        valido = false;
      }

      if (!valido) {
        e.preventDefault();
        const primerError = form.querySelector(".error");
        if (primerError) primerError.focus();
      }
    });
  }

  
  const state = { carrito: [] };

  function agregarProducto(nombre, precio) {
    const item = state.carrito.find(p => p.nombre === nombre);
    if (item) item.cantidad += 1;
    else state.carrito.push({ nombre, precio: Number(precio), cantidad: 1 });
    actualizarCarrito();
  }
  window.agregarProducto = agregarProducto;

  function cambiarCantidad(i, delta) {
    const it = state.carrito[i];
    if (!it) return;
    it.cantidad += delta;
    if (it.cantidad <= 0) state.carrito.splice(i, 1);
    actualizarCarrito();
  }
  window.cambiarCantidad = cambiarCantidad;

  function eliminarProducto(i) {
    state.carrito.splice(i, 1);
    actualizarCarrito();
  }
  window.eliminarProducto = eliminarProducto;

  function actualizarCarrito() {
    const tbody = $('carrito-body');
    const totalEl = $('total-carrito');
    if (!tbody || !totalEl) return;

    tbody.innerHTML = '';
    let total = 0;

    state.carrito.forEach((p, i) => {
      const sub = p.precio * p.cantidad;
      total += sub;

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${p.nombre}</td>
        <td>
          <button class="btn btn-sm btn-outline-secondary" onclick="cambiarCantidad(${i}, -1)">-</button>
          <span class="mx-2">${p.cantidad}</span>
          <button class="btn btn-sm btn-outline-secondary" onclick="cambiarCantidad(${i}, 1)">+</button>
        </td>
        <td>${p.precio.toLocaleString()} COP</td>
        <td>${sub.toLocaleString()} COP</td>
        <td><button class="btn btn-danger btn-sm" onclick="eliminarProducto(${i})">❌</button></td>
      `;
      tbody.appendChild(tr);
    });

    totalEl.textContent = total.toLocaleString();

    const lista = $('lista-carrito');
    const totalViejo = $('total');
    if (lista && totalViejo) {
      lista.innerHTML = '';
      state.carrito.forEach(p => {
        const li = document.createElement('li');
        li.textContent = `${p.nombre} x${p.cantidad} - ${(p.precio * p.cantidad).toLocaleString()} COP`;
        lista.appendChild(li);
      });
      totalViejo.textContent = total.toLocaleString();
    }
  }

  document.querySelector('#carritoModal .btn.btn-success')?.addEventListener('click', () => {
    if (state.carrito.length === 0) { alert('Tu carrito está vacío ❌'); return; }
    const total = state.carrito.reduce((s, p) => s + p.precio * p.cantidad, 0);
    alert('✅ Pedido confirmado. Total: ' + total.toLocaleString() + ' COP');
    state.carrito = [];
    actualizarCarrito();
  });


document.getElementById('btn-confirmar').textContent = 'Agregar al carrito';


function irAlCarrito() {
  const carritoModal = new bootstrap.Modal(document.getElementById('carritoModal'));
  carritoModal.show();
}
window.irAlCarrito = irAlCarrito; 



document.addEventListener('DOMContentLoaded', () => {
  const logoPerfil = document.getElementById('logo-perfil');
  const menuPerfil = document.getElementById('menu-perfil');

  logoPerfil.addEventListener('click', (e) => {
    e.stopPropagation();
    menuPerfil.style.display = menuPerfil.style.display === 'block' ? 'none' : 'block';
  });

  document.addEventListener('click', () => {
    menuPerfil.style.display = 'none';
  });
});



})();

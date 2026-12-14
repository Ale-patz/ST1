const productosCompra = [
  { id: 1, clave: "tortilla_maiz", nombre: "Tortilla de maíz", unidad: "kg", precio: 22, cantidadId: "cantidad-1", subtotalId: "subtotal-1" },
  { id: 2, clave: "tortilla_harina", nombre: "Tortilla de harina", unidad: "kg", precio: 38, cantidadId: "cantidad-2", subtotalId: "subtotal-2" },
  { id: 3, clave: "tostadas", nombre: "Tostadas", unidad: "paquete", precio: 25, cantidadId: "cantidad-3", subtotalId: "subtotal-3" },
  { id: 4, clave: "masa", nombre: "Masa", unidad: "kg", precio: 18, cantidadId: "cantidad-4", subtotalId: "subtotal-4" }
];

function claveCantidad(prod) {
  return "tortilleria:" + prod.cantidadId;
}

function activarGuardadoPedido() {
  for (const prod of productosCompra) {
    const campo = document.getElementById(prod.cantidadId);
    if (!campo) continue;
    campo.addEventListener("input", () => {
      const clave = claveCantidad(prod);
      if (campo.value === "" || !campo.validity.valid) {
        localStorage.removeItem(clave);
        return;
      }
      localStorage.setItem(clave, campo.value);
    });
  }
}

function calcularCompra() {
  let total = 0;
  for (const prod of productosCompra) {
    const campo = document.getElementById(prod.cantidadId);
    if (!campo) continue;
    const cant = Number(campo.value);
    if (campo.value.trim() === "" || !Number.isInteger(cant) || cant < 0) {
      alert("Escribe cantidades enteras iguales o mayores que cero.");
      campo.focus();
      return null;
    }
    const subtotal = prod.precio * cant;
    const subEl = document.getElementById(prod.subtotalId);
    if (subEl) subEl.textContent = subtotal.toFixed(2);
    total += subtotal;
  }
  return total;
}

function actualizarResumenCompra() {
  const importe = calcularCompra();
  if (importe === null) return;
  let descuento = 0;
  if (importe >= 300) {
    descuento = importe * 0.10;
  }
  const totalPagar = importe - descuento;
  const impEl = document.getElementById("importe-compra");
  const descEl = document.getElementById("descuento-compra");
  const totEl = document.getElementById("total-compra");
  if (impEl) impEl.textContent = importe.toFixed(2);
  if (descEl) descEl.textContent = descuento.toFixed(2);
  if (totEl) totEl.textContent = totalPagar.toFixed(2);
}

function recuperarPedido() {
  for (const prod of productosCompra) {
    const campo = document.getElementById(prod.cantidadId);
    if (!campo) continue;
    const guardada = localStorage.getItem(claveCantidad(prod));
    campo.value = guardada ?? "0";
    if (campo.value === "" || !campo.validity.valid) {
      campo.value = "0";
    }
  }
  actualizarResumenCompra();
}

function vaciarPedido() {
  for (const prod of productosCompra) {
    localStorage.removeItem(claveCantidad(prod));
  }
  recuperarPedido();
}

const botonCalcularPedido = document.getElementById("calcular-compra");
const botonVaciarPedido = document.getElementById("vaciar-pedido");

if (botonCalcularPedido || document.getElementById("cantidad-1")) {
  activarGuardadoPedido();
  recuperarPedido();
}
if (botonCalcularPedido) {
  botonCalcularPedido.addEventListener("click", actualizarResumenCompra);
}
if (botonVaciarPedido) {
  botonVaciarPedido.addEventListener("click", vaciarPedido);
}

/* Tipo de entrega (guarda en localStorage como en script_2.js) */
const radiosTipo = document.querySelectorAll('input[name="tipo"]');
const cajaDomicilio = document.getElementById("caja-domicilio");
const cajaSucursal = document.getElementById("caja-sucursal");

function mostrarCajasEntrega() {
  const marcada = document.querySelector('input[name="tipo"]:checked');
  const tipo = marcada ? marcada.value : "";
  if (cajaDomicilio) cajaDomicilio.hidden = tipo !== "domicilio";
  if (cajaSucursal) cajaSucursal.hidden = tipo !== "sucursal";
}

if (radiosTipo.length > 0) {
  radiosTipo.forEach((r) => r.addEventListener("change", mostrarCajasEntrega));
  const guardadaEntrega = JSON.parse(localStorage.getItem("tortilleria:entrega") || "{}");
  if (guardadaEntrega.tipo) {
    const radio = document.querySelector('input[name="tipo"][value="' + guardadaEntrega.tipo + '"]');
    if (radio) radio.checked = true;
    const dir = document.getElementById("direccion");
    const tel = document.getElementById("telefono");
    const suc = document.getElementById("sucursal");
    const hor = document.getElementById("hora");
    if (dir) dir.value = guardadaEntrega.direccion || "";
    if (tel) tel.value = guardadaEntrega.telefono || "";
    if (suc && guardadaEntrega.sucursal) suc.value = guardadaEntrega.sucursal;
    if (hor) hor.value = guardadaEntrega.hora || "";
  }
  mostrarCajasEntrega();
}

const formularioEntrega = document.getElementById("form-entrega");
const avisoEntrega = document.getElementById("aviso-entrega");

if (formularioEntrega) {
  formularioEntrega.addEventListener("submit", function (evento) {
    const marcada = document.querySelector('input[name="tipo"]:checked');
    if (!marcada) {
      evento.preventDefault();
      if (avisoEntrega) avisoEntrega.textContent = "Elige cómo quieres recibir tu pedido.";
      return;
    }
    const entrega = { tipo: marcada.value };
    if (entrega.tipo === "domicilio") {
      entrega.direccion = document.getElementById("direccion").value.trim();
      entrega.telefono = document.getElementById("telefono").value.trim();
      if (!entrega.direccion || !entrega.telefono) {
        evento.preventDefault();
        if (avisoEntrega) avisoEntrega.textContent = "Escribe tu dirección y teléfono.";
        return;
      }
    } else {
      entrega.sucursal = document.getElementById("sucursal").value;
      entrega.hora = document.getElementById("hora").value;
      if (!entrega.sucursal || !entrega.hora) {
        evento.preventDefault();
        if (avisoEntrega) avisoEntrega.textContent = "Elige sucursal y hora de recogida.";
        return;
      }
    }
    localStorage.setItem("tortilleria:entrega", JSON.stringify(entrega));
    if (avisoEntrega) avisoEntrega.textContent = "";
  });
}

/* Resumen y envío real por POST a recibir_pedido.php (igual que en script_2.js) */
const formularioPedido = document.getElementById("form-confirmar");
const mensajePedido = document.getElementById("mensaje-pedido");

function mostrarMensajePedido(texto, estado) {
  if (mensajePedido) {
    mensajePedido.textContent = texto;
    mensajePedido.className = estado;
  }
}

function llenarResumenDesdeStorage() {
  const cuerpo = document.getElementById("tabla-resumen");
  if (!cuerpo) return;
  cuerpo.innerHTML = "";
  let subtotal = 0;

  for (const prod of productosCompra) {
    const cant = Number(localStorage.getItem(claveCantidad(prod)) || "0");
    if (cant <= 0) continue;
    const imp = prod.precio * cant;
    subtotal += imp;
    const tr = document.createElement("tr");
    tr.innerHTML =
      "<td>" + prod.nombre + "</td>" +
      "<td>" + cant + " " + prod.unidad + "</td>" +
      "<td>$" + imp.toFixed(2) + "</td>";
    cuerpo.appendChild(tr);
  }

  const descuento = subtotal >= 300 ? subtotal * 0.10 : 0;
  const total = subtotal - descuento;
  const subEl = document.getElementById("resumen-subtotal");
  const descEl = document.getElementById("resumen-descuento");
  const totEl = document.getElementById("resumen-total");
  const entEl = document.getElementById("resumen-entrega");
  const inpSub = document.getElementById("input-subtotal");
  const inpDesc = document.getElementById("input-descuento");
  const inpTot = document.getElementById("input-total");
  const inpEnt = document.getElementById("input-entrega");

  if (subEl) subEl.textContent = "$" + subtotal.toFixed(2);
  if (descEl) descEl.textContent = "$" + descuento.toFixed(2);
  if (totEl) totEl.textContent = "$" + total.toFixed(2);
  if (inpSub) inpSub.value = subtotal.toFixed(2);
  if (inpDesc) inpDesc.value = descuento.toFixed(2);
  if (inpTot) inpTot.value = total.toFixed(2);

  const entrega = JSON.parse(localStorage.getItem("tortilleria:entrega") || "{}");
  let textoEnt = "No especificada";
  if (entrega.tipo === "domicilio") {
    textoEnt = "A domicilio: " + entrega.direccion + " (tel. " + entrega.telefono + ")";
  } else if (entrega.tipo === "sucursal") {
    textoEnt = "Pasar a " + entrega.sucursal + ", a las " + entrega.hora;
  }
  if (entEl) entEl.textContent = textoEnt;
  if (inpEnt) inpEnt.value = textoEnt;

  for (const prod of productosCompra) {
    const oculto = document.getElementById("pedido-" + prod.clave);
    if (oculto) oculto.value = localStorage.getItem(claveCantidad(prod)) || "0";
  }
}

if (document.getElementById("tabla-resumen")) {
  llenarResumenDesdeStorage();
}

if (formularioPedido) {
  formularioPedido.addEventListener("submit", function (evento) {
    const cliente = document.getElementById("cliente-pedido");
    const totalCantidades = productosCompra.reduce(
      (suma, p) => suma + Number(localStorage.getItem(claveCantidad(p)) || "0"),
      0
    );

    if (!cliente || !cliente.value.trim()) {
      evento.preventDefault();
      mostrarMensajePedido("Escribe tu nombre.", "pedido-error");
      if (cliente) cliente.focus();
      return;
    }
    if (totalCantidades <= 0) {
      evento.preventDefault();
      mostrarMensajePedido("Agrega al menos un producto.", "pedido-error");
      return;
    }
    mostrarMensajePedido("", "");
  });
}

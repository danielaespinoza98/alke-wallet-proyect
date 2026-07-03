var usuarioCorrecto = "usuario@wallet.com";
var claveCorrecta = "1234";
var saldoInicial = 126500;
var versionDatos = "2";

var contactoElegido = "";
var cbuElegido = "";
var aliasElegido = "";
var bancoElegido = "";

var contactosIniciales = [
  {
    nombre: "Ana Perez",
    cbu: "1234567890123456789012",
    alias: "ana.wallet",
    banco: "Banco Estado"
  },
  {
    nombre: "Carlos Diaz",
    cbu: "9876543210987654321098",
    alias: "carlos.mp",
    banco: "Mercado Pago"
  },
  {
    nombre: "Maria Lopez",
    cbu: "1111222233334444555566",
    alias: "maria.cuenta",
    banco: "Banco Santander"
  }
];

var movimientosIniciales = [
  {
    titulo: "Deposito inicial",
    detalle: "Carga inicial de la cuenta",
    monto: 125000,
    tipo: "deposito"
  },
  {
    titulo: "Transferencia recibida",
    detalle: "De Ana Perez - Alias: ana.wallet",
    monto: 25000,
    tipo: "transferencia_recibida"
  },
  {
    titulo: "Envio a Carlos Diaz",
    detalle: "Banco: Mercado Pago - Alias: carlos.mp",
    monto: -15000,
    tipo: "envio"
  },
  {
    titulo: "Pago de servicio",
    detalle: "Compra realizada desde la wallet",
    monto: -8500,
    tipo: "compra"
  }
];

$(document).ready(function () {
  prepararLocalStorage();

  if (protegerPaginasPrivadas() === false) {
    return;
  }

  actualizarSaldoPantalla();
  mostrarUsuario();
  mostrarMensajeGuardado();

  $("#sendMoneyButton").hide();

  $("#loginForm").submit(function (evento) {
    evento.preventDefault();

    var email = $("#email").val().trim();
    var password = $("#password").val().trim();

    if (email === "" || password === "") {
      mostrarMensaje("Completa todos los campos.", "danger");
    } else if (email === usuarioCorrecto && password === claveCorrecta) {
      localStorage.setItem("usuario", email);
      mostrarMensaje("Inicio de sesion correcto. Redirigiendo al menu principal...", "success");

      setTimeout(function () {
        window.location.href = "menu.html";
      }, 1000);
    } else {
      mostrarMensaje("Credenciales incorrectas.", "danger");
    }
  });

  $("#btnDepositar").click(function (evento) {
    evento.preventDefault();
    redirigirDesdeMenu("deposito", "deposit.html");
  });

  $("#btnEnviar").click(function (evento) {
    evento.preventDefault();
    redirigirDesdeMenu("enviar dinero", "sendmoney.html");
  });

  $("#btnMovimientos").click(function (evento) {
    evento.preventDefault();
    redirigirDesdeMenu("ultimos movimientos", "transactions.html");
  });

  $("#logoutButton").click(function (evento) {
    evento.preventDefault();
    localStorage.removeItem("usuario");
    guardarMensaje("Sesion cerrada correctamente.", "info");
    window.location.href = "login.html";
  });

  $("#depositForm").submit(function (evento) {
    evento.preventDefault();

    var monto = Number($("#amount").val());
    var saldoActual = Number(localStorage.getItem("saldo"));

    if (monto <= 0) {
      mostrarMensaje("El monto debe ser mayor a cero.", "danger");
    } else {
      var nuevoSaldo = saldoActual + monto;

      localStorage.setItem("saldo", nuevoSaldo);
      agregarMovimiento("Deposito realizado", "Ingreso de dinero a la cuenta", monto, "deposito");
      actualizarSaldoPantalla();

      $("#depositLegend").text("Depositaste " + formatoDinero(monto) + ".").removeClass("d-none");
      $("#amount").val("");
      mostrarAlerta("#alert-container", "Deposito realizado correctamente.", "success");
    }
  });

  $("#withdrawForm").submit(function (evento) {
    evento.preventDefault();

    var monto = Number($("#withdrawAmount").val());
    var saldoActual = Number(localStorage.getItem("saldo"));

    if (monto <= 0) {
      mostrarMensaje("El monto debe ser mayor a cero.", "danger");
    } else if (monto > saldoActual) {
      mostrarMensaje("No tienes saldo suficiente para retirar.", "danger");
    } else {
      var nuevoSaldo = saldoActual - monto;

      localStorage.setItem("saldo", nuevoSaldo);
      agregarMovimiento("Retiro realizado", "Retiro de fondos de la cuenta", -monto, "retiro");
      actualizarSaldoPantalla();
      $("#withdrawAmount").val("");
      mostrarAlerta("#alert-container", "Retiro realizado correctamente.", "success");
    }
  });

  $("#receiveForm").submit(function (evento) {
    evento.preventDefault();

    var nombre = $("#senderName").val().trim();
    var monto = Number($("#receiveAmount").val());
    var saldoActual = Number(localStorage.getItem("saldo"));

    if (nombre === "") {
      mostrarMensaje("Escribe el nombre de quien envia.", "danger");
    } else if (monto <= 0) {
      mostrarMensaje("El monto debe ser mayor a cero.", "danger");
    } else {
      var nuevoSaldo = saldoActual + monto;

      localStorage.setItem("saldo", nuevoSaldo);
      agregarMovimiento("Transferencia recibida", "De " + nombre, monto, "transferencia_recibida");
      actualizarSaldoPantalla();
      $("#senderName").val("");
      $("#receiveAmount").val("");
      mostrarAlerta("#alert-container", "Dinero recibido correctamente.", "success");
    }
  });

  $("#openContactButton").click(function (evento) {
    evento.preventDefault();
    abrirFormularioContacto();
  });

  $("#closeContactButton").click(function (evento) {
    evento.preventDefault();
    cerrarFormularioContacto();
  });

  $("#cancelContactButton").click(function () {
    cerrarFormularioContacto();
  });

  $("#contactForm").submit(function (evento) {
    evento.preventDefault();

    var nombre = $("#name").val().trim();
    var cbu = $("#cbu").val().trim();
    var alias = $("#alias").val().trim();
    var banco = $("#bank").val().trim();

    if (nombre === "" || cbu === "" || alias === "" || banco === "") {
      mostrarMensajeContacto("Completa todos los datos del contacto.", "danger");
    } else if (nombre.indexOf(" ") === -1) {
      mostrarMensajeContacto("Escribe nombre y apellido.", "danger");
    } else if (cbu.length !== 22 || soloNumeros(cbu) === false) {
      mostrarMensajeContacto("El CBU debe tener 22 numeros.", "danger");
    } else {
      var contactos = JSON.parse(localStorage.getItem("contactos"));

      contactos.push({
        nombre: nombre,
        cbu: cbu,
        alias: alias,
        banco: banco
      });

      localStorage.setItem("contactos", JSON.stringify(contactos));

      contactoElegido = nombre;
      cbuElegido = cbu;
      aliasElegido = alias;
      bancoElegido = banco;

      $("#selectedContactText").text(nombre + " - " + banco);
      $("#sendMoneyButton").show();
      $("#contactForm")[0].reset();
      $("#searchContact").val("");
      cerrarFormularioContacto();
      mostrarMensaje("Contacto guardado y elegido.", "success");
      mostrarContactos("");
    }
  });

  $("#searchForm").submit(function (evento) {
    evento.preventDefault();
    mostrarContactos($("#searchContact").val());
  });

  $("#searchContact").keyup(function () {
    mostrarContactos($("#searchContact").val());
  });

  $("#sendForm").submit(function (evento) {
    evento.preventDefault();

    var monto = Number($("#money").val());
    var saldoActual = Number(localStorage.getItem("saldo"));

    if (contactoElegido === "") {
      mostrarMensaje("Primero elige un contacto.", "danger");
    } else if (monto <= 0) {
      mostrarMensaje("El monto debe ser mayor a cero.", "danger");
    } else if (monto > saldoActual) {
      mostrarMensaje("No tienes saldo suficiente.", "danger");
    } else {
      var nuevoSaldo = saldoActual - monto;
      var detalle = "Banco: " + bancoElegido + " - Alias: " + aliasElegido + " - CBU: " + cbuElegido;

      localStorage.setItem("saldo", nuevoSaldo);
      agregarMovimiento("Envio a " + contactoElegido, detalle, -monto, "envio");
      actualizarSaldoPantalla();

      $("#sendConfirmation").text("Envio realizado correctamente a " + contactoElegido + " por " + formatoDinero(monto) + ".").removeClass("d-none");
      guardarMensaje("Dinero enviado correctamente.", "success");

      setTimeout(function () {
        window.location.href = "menu.html";
      }, 2000);
    }
  });

  $("#filtroTipo").change(function () {
    mostrarUltimosMovimientos($("#filtroTipo").val());
  });

  mostrarContactos("");
  mostrarMovimientos("movimientosMenu", 3, "todos");
  mostrarUltimosMovimientos("todos");
});

function prepararLocalStorage() {
  if (localStorage.getItem("versionDatos") !== versionDatos) {
    localStorage.setItem("saldo", saldoInicial);
    localStorage.setItem("contactos", JSON.stringify(contactosIniciales));
    localStorage.setItem("movimientos", JSON.stringify(movimientosIniciales));
    localStorage.setItem("versionDatos", versionDatos);
  }

  if (localStorage.getItem("saldo") === null) {
    localStorage.setItem("saldo", saldoInicial);
  }

  if (localStorage.getItem("contactos") === null) {
    localStorage.setItem("contactos", JSON.stringify(contactosIniciales));
  }

  if (localStorage.getItem("movimientos") === null) {
    localStorage.setItem("movimientos", JSON.stringify(movimientosIniciales));
  }

  completarTipoDeMovimientos();
}

function protegerPaginasPrivadas() {
  var pagina = obtenerPaginaActual();
  var paginasPublicas = pagina === "" || pagina === "index.html" || pagina === "login.html";

  if (paginasPublicas) {
    return true;
  }

  if (localStorage.getItem("usuario") === null) {
    guardarMensaje("Debes iniciar sesion para ingresar.", "danger");
    window.location.href = "login.html";
    return false;
  }

  return true;
}

function obtenerPaginaActual() {
  var partesRuta = window.location.pathname.split("/");
  return partesRuta[partesRuta.length - 1];
}

function completarTipoDeMovimientos() {
  var movimientos = JSON.parse(localStorage.getItem("movimientos"));

  for (var i = 0; i < movimientos.length; i++) {
    if (movimientos[i].tipo === undefined) {
      if (movimientos[i].monto > 0) {
        movimientos[i].tipo = "deposito";
      } else if (movimientos[i].titulo.toLowerCase().indexOf("envio") !== -1) {
        movimientos[i].tipo = "envio";
      } else {
        movimientos[i].tipo = "compra";
      }
    }
  }

  localStorage.setItem("movimientos", JSON.stringify(movimientos));
}

function actualizarSaldoPantalla() {
  if ($("#saldoTexto").length > 0) {
    $("#saldoTexto").text(formatoDinero(localStorage.getItem("saldo")));
  }
}

function mostrarUsuario() {
  if ($("#userEmail").length > 0) {
    var usuarioGuardado = localStorage.getItem("usuario");

    if (usuarioGuardado !== null) {
      $("#userEmail").text(usuarioGuardado);
    }
  }
}

function mostrarMensajeGuardado() {
  var mensajeGuardado = localStorage.getItem("mensaje");
  var tipoMensaje = localStorage.getItem("mensajeTipo") || "success";

  if (mensajeGuardado !== null) {
    mostrarMensaje(mensajeGuardado, tipoMensaje);
    localStorage.removeItem("mensaje");
    localStorage.removeItem("mensajeTipo");
  }
}

function guardarMensaje(texto, tipo) {
  localStorage.setItem("mensaje", texto);
  localStorage.setItem("mensajeTipo", tipo);
}

function redirigirDesdeMenu(nombrePantalla, pagina) {
  mostrarMensaje("Redirigiendo a " + nombrePantalla + "...", "info");

  setTimeout(function () {
    window.location.href = pagina;
  }, 900);
}

function cerrarFormularioContacto() {
  var modal = document.getElementById("contactModal");

  if (modal !== null && typeof bootstrap !== "undefined") {
    bootstrap.Modal.getOrCreateInstance(modal).hide();
  }
}

function abrirFormularioContacto() {
  var modal = document.getElementById("contactModal");

  $("#contactMessage").attr("class", "alert d-none").text("");

  if (modal !== null && typeof bootstrap !== "undefined") {
    bootstrap.Modal.getOrCreateInstance(modal).show();
  }
}

function mostrarMensaje(texto, tipo) {
  if ($("#message").length > 0) {
    $("#message").text(texto);
    $("#message").attr("class", "alert alert-" + tipo);
  }
}

function mostrarMensajeContacto(texto, tipo) {
  if ($("#contactMessage").length > 0) {
    $("#contactMessage").text(texto);
    $("#contactMessage").attr("class", "alert alert-" + tipo);
  } else {
    mostrarMensaje(texto, tipo);
  }
}

function mostrarAlerta(contenedor, texto, tipo) {
  if ($(contenedor).length > 0) {
    $(contenedor).html('<div class="alert alert-' + tipo + '" role="alert"></div>');
    $(contenedor).find(".alert").text(texto);
  } else {
    mostrarMensaje(texto, tipo);
  }
}

function formatoDinero(monto) {
  return "$" + Number(monto).toLocaleString("es-AR");
}

function soloNumeros(texto) {
  return /^[0-9]+$/.test(texto);
}

function textoSeguro(texto) {
  return $("<div>").text(texto).html();
}

function mostrarContactos(filtro) {
  var lista = $("#contactsList");

  if (lista.length > 0) {
    var contactos = JSON.parse(localStorage.getItem("contactos"));
    var textoBuscado = filtro.toLowerCase();
    var html = "";

    for (var i = 0; i < contactos.length; i++) {
      var textoContacto = contactos[i].nombre + " " + contactos[i].alias;
      textoContacto = textoContacto.toLowerCase();

      if (textoBuscado === "" || textoContacto.indexOf(textoBuscado) !== -1) {
        var claseActiva = "";
        var nombreSeguro = textoSeguro(contactos[i].nombre);
        var bancoSeguro = textoSeguro(contactos[i].banco);
        var aliasSeguro = textoSeguro(contactos[i].alias);

        if (contactos[i].nombre === contactoElegido) {
          claseActiva = " active";
        }

        html +=
          '<button type="button" id="contacto-' + i + '" class="contact-button list-group-item list-group-item-action d-flex justify-content-between align-items-center gap-3' + claseActiva + '" onclick="elegirContacto(' + i + ')">' +
          "<span>" +
          "<strong>" + nombreSeguro + "</strong>" +
          '<small class="text-muted d-block">' + bancoSeguro + " - Alias: " + aliasSeguro + "</small>" +
          "</span>" +
          '<span class="badge text-bg-primary">Elegir</span>' +
          "</button>";
      }
    }

    if (html === "") {
      html = '<div class="empty-message">No se encontraron contactos.</div>';
    }

    lista.html(html);
  }
}

function elegirContacto(numeroContacto) {
  var contactos = JSON.parse(localStorage.getItem("contactos"));
  var contacto = contactos[numeroContacto];

  contactoElegido = contacto.nombre;
  cbuElegido = contacto.cbu;
  aliasElegido = contacto.alias;
  bancoElegido = contacto.banco;

  $("#selectedContactText").text(contacto.nombre + " - " + contacto.banco);
  $(".contact-button").removeClass("active");
  $("#contacto-" + numeroContacto).addClass("active");
  $("#sendMoneyButton").show();
  mostrarMensaje("Contacto elegido correctamente.", "success");
}

function agregarMovimiento(titulo, detalle, monto, tipo) {
  var movimientos = JSON.parse(localStorage.getItem("movimientos"));

  movimientos.unshift({
    titulo: titulo,
    detalle: detalle,
    monto: monto,
    tipo: tipo
  });

  localStorage.setItem("movimientos", JSON.stringify(movimientos));
}

function mostrarUltimosMovimientos(filtro) {
  mostrarMovimientos("transactionsList", 0, filtro);
}

function mostrarMovimientos(idLista, limite, filtro) {
  var lista = $("#" + idLista);

  if (lista.length > 0) {
    var movimientos = JSON.parse(localStorage.getItem("movimientos"));
    var html = "";
    var cantidadMostrada = 0;

    for (var i = 0; i < movimientos.length; i++) {
      if (filtro === "todos" || movimientos[i].tipo === filtro) {
        var color = "text-success";
        var signo = "+";
        var monto = movimientos[i].monto;

        if (monto < 0) {
          color = "text-danger";
          signo = "-";
          monto = monto * -1;
        }

        html +=
          '<li class="list-group-item d-flex justify-content-between gap-3">' +
          '<span class="movement-detail">' +
          "<strong>" + textoSeguro(movimientos[i].titulo) + "</strong>" +
          '<small class="text-muted d-block">' + textoSeguro(movimientos[i].detalle) + "</small>" +
          '<small class="text-primary d-block">' + getTipoTransaccion(movimientos[i].tipo) + "</small>" +
          "</span>" +
          '<strong class="' + color + '">' + signo + formatoDinero(monto) + "</strong>" +
          "</li>";

        cantidadMostrada++;

        if (limite > 0 && cantidadMostrada === limite) {
          break;
        }
      }
    }

    if (html === "") {
      html = '<li class="list-group-item text-muted">No hay movimientos para mostrar.</li>';
    }

    lista.html(html);
  }
}

function getTipoTransaccion(tipo) {
  if (tipo === "compra") {
    return "Compra";
  } else if (tipo === "deposito") {
    return "Deposito";
  } else if (tipo === "transferencia_recibida") {
    return "Transferencia recibida";
  } else if (tipo === "envio") {
    return "Envio de dinero";
  } else if (tipo === "retiro") {
    return "Retiro de fondos";
  } else {
    return "Movimiento";
  }
}

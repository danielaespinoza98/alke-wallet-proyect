# Alke Wallet

Alke Wallet es un proyecto front-end de una billetera digital simple.

## Tecnologias usadas

- HTML
- CSS
- Bootstrap
- JavaScript
- jQuery
- LocalStorage

## Como abrir el proyecto


1. Abrir la carpeta del proyecto.
2. Abrir `login.html` en el navegador.
3. Iniciar sesion con el usuario de prueba.

## Usuario de prueba

- Correo: `usuario@wallet.com`
- Clave: `1234`

## Paginas del proyecto

- `index.html`: redirige al inicio de sesion.
- `login.html`: permite iniciar sesion.
- `menu.html`: muestra el saldo, accesos principales y ultimos movimientos.
- `deposit.html`: permite depositar, retirar y registrar dinero recibido.
- `sendmoney.html`: permite enviar dinero a contactos.
- `transactions.html`: muestra el historial de movimientos y permite filtrar por tipo.

## Funciones principales

- Inicio de sesion con credenciales de prueba.
- Proteccion basica de paginas privadas.
- Visualizacion del saldo actual.
- Deposito de fondos.
- Retiro de fondos.
- Recepcion simulada de dinero.
- Envio de dinero a contactos.
- Agregar contactos nuevos.
- Buscar contactos por nombre o alias.
- Historial de movimientos.
- Filtro de movimientos por tipo.
- Cierre de sesion.

## Datos guardados

El proyecto usa `localStorage` para guardar:

- Usuario conectado.
- Saldo disponible.
- Contactos.
- Movimientos.
- Mensajes temporales entre paginas.

Los datos quedan guardados en el navegador. Si se limpia el almacenamiento local, el proyecto vuelve a cargar los datos iniciales.

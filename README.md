# 🚵 Ruta Sur Bike Lab · Landing de taller MTB

Landing page para un taller de bicicletas de montaña (**negocio ficticio**), pensada para convertir visitas en reservas.

**🔗 Demo:** https://sebastianmelianx-2323.github.io/taller-mtb/

## Qué incluye

- Hero con ilustración hecha en **SVG** (sin imágenes externas)
- Servicios, planes de precios y pasos del proceso
- Preguntas frecuentes con `<details>` (acordeón sin JavaScript)
- **Formulario de reserva con validación propia**: mensajes en español, fecha mínima automática y preselección del plan desde las tarjetas de precios
- Diseño **responsive** con menú móvil
- **Conectada a un backend real**: [reservas-api](https://github.com/sebastianmelianx-2323/reservas-api) (FastAPI + PostgreSQL, publicada en Render). El formulario muestra los cupos libres del día, registra la reserva y entrega un código de seguimiento. Si `data-api` está vacío, funciona en modo demostración

## Tecnologías

HTML5 semántico · CSS3 (Grid, Flexbox, variables, contadores) · JavaScript (Constraint Validation API, `FormData`, `fetch`)

## Ejecutar en local

```bash
python3 -m http.server 5500
```

Abrir http://localhost:5500 (modo demostración).

Para usarla con el backend, levanta [reservas-api](https://github.com/sebastianmelianx-2323/reservas-api) en el puerto 8000 y abre http://localhost:5500/?api=http://localhost:8000. En producción, la URL de la API se define en el atributo `data-api` del formulario.

---
Proyecto de portafolio de [Sebastián Melián](https://sebastianmelianx-2323.github.io).

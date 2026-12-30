# Kiger Drones · propuesta de sitio y aula virtual

Demostración para revisión del cliente. No reemplaza al sitio oficial, https://kigerdrones.cl/

- **Sitio:** https://ayam-arias.github.io/kiger-drones/
- **Aula virtual:** https://ayam-arias.github.io/kiger-drones/aula/

| Carpeta | Contenido |
|---|---|
| `index.html`, `assets/` | Portada: servicios, asesor, cursos, simulador, catálogo y contacto |
| `aula/` | Curso de fotogrametría: módulos, laboratorios, evaluaciones y paneles |

## Alcance de la demostración

- Los perfiles y el avance se guardan en el navegador (`localStorage`). No hay contraseñas ni servidor, y el contenido no está protegido.
- Antes de usarla con alumnos hay que conectar un servicio con autenticación y base de datos.
- Los drones se cotizan por WhatsApp. No hay carro de compras ni precios.

Sitio estático, sin dependencias. Para verlo en local: `python -m http.server`.

## Créditos

Contenidos y desarrollo: Ian Arias Carrasco. Marca, logotipo y fotografías: Kiger Drones. Ortofoto del simulador: Möller Ermell (2024), CC BY-SA 4.0. three.js: MIT. Tipografías: SIL OFL.

Parte del código y de los textos se desarrolló con asistencia de Claude (Anthropic).

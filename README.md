# Kiger Drones · propuesta de sitio y aula virtual

Demostración para revisión del cliente. No reemplaza al sitio oficial, https://kigerdrones.cl/

- **Sitio:** https://ayam-arias.github.io/kiger-drones/
- **Aula virtual:** https://ayam-arias.github.io/kiger-drones/aula/

| Carpeta | Contenido |
|---|---|
| `index.html`, `assets/` | Portada: servicios, asesor, cursos, simulador, catálogo y contacto |
| `aula/` | Curso de fotogrametría: módulos, laboratorios, evaluaciones y paneles |

## Cuentas y datos

- El aula usa Supabase: ingreso con correo y contraseña, avance por alumno y avisos del relator.
- Para crear una cuenta se necesita un código del curso. Hay uno para alumnos y otro para relatores. En la base solo se guarda su hash.
- Cada alumno ve solo su avance y el relator ve el de todos. Las reglas están en `supabase/migrations/` y la creación de cuentas en `supabase/functions/cuenta/`.
- La clave `sb_publishable_` del código es pública por diseño.
- El sitio es estático: las páginas de los módulos y las guías se pueden abrir con su dirección directa, aunque el aula pida ingresar.
- Falta la recuperación de contraseña por correo, que requiere un servidor de correo propio.
- Los drones se cotizan por WhatsApp. No hay carro de compras ni precios.

Para verlo en local: `python -m http.server`.

## Créditos

Contenidos y desarrollo: Ian Arias Carrasco. Marca, logotipo y fotografías: Kiger Drones. Ortofoto del simulador: Möller Ermell (2024), CC BY-SA 4.0. three.js: MIT. Tipografías: SIL OFL.

Parte del código y de los textos se desarrolló con asistencia de Claude (Anthropic).

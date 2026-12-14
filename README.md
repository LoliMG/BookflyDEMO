# 📚 Bookfly

**Tu biblioteca bajo las estrellas.** Una red social de lectura: guarda lo que lees, subraya tus citas favoritas, mira tus estadísticas y comparte libros con otros lectores en el muro, el foro y los mensajes.

<p align="center">
  <a href="https://bookfly-demo.vercel.app"><img src="docs/img/inicio.webp" alt="Página de inicio de Bookfly" width="100%" /></a>
</p>

<p align="left">
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express" />
  <img src="https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white" alt="MySQL" />
</p>

---

## 🚀 Live demo

👉 **[bookfly-demo.vercel.app](https://bookfly-demo.vercel.app)**

La demo funciona solo con el frontend, sin servidor ni base de datos. Entras directamente como **Alba**, una lectora de ejemplo (sin permisos de administración), con un catálogo de 282 libros y cuatro lectores inventados.

Es **de solo lectura**: puedes recorrerlo y probarlo todo, pero nada se guarda. Al intentar un cambio sale un aviso.

> 🔒 Bookfly es un proyecto personal. Este repositorio solo contiene la interfaz de la demo: el servidor y la base de datos no están publicados.

## ✨ Qué puedes hacer

- 📖 **Tu colección:** estados de lectura, progreso, reseñas, notas y estanterías propias.
- 🔭 **Explorar:** 282 libros con búsqueda, géneros, sagas, autores y lo más leído.
- ❝ **Citas:** tu cuaderno de frases favoritas, con ♥ y para compartir con tus amistades.
- 📊 **Estadísticas:** páginas leídas, géneros, valoraciones y sagas a medias.
- 👥 **Comunidad:** perfiles, muro con fotos y comentarios, amistades y mensajes privados.
- 💬 **Foro:** hilos sobre libros con ♥, citas, spoilers ocultos y avisos de los hilos que sigues.
- 📱 **Móvil:** barra inferior tipo app y filas que se deslizan con el dedo.

Todas las funcionalidades, pantalla a pantalla, en **[Funcionalidades](docs/FUNCIONALIDADES.md)**.

## 📸 Capturas

| | |
| :---: | :---: |
| <img src="docs/img/ficha.webp" alt="Ficha de libro" /> | <img src="docs/img/coleccion.webp" alt="Mi colección" /> |
| **Ficha de libro** | **Mi colección** |
| <img src="docs/img/foro.webp" alt="Hilo del foro" /> | <img src="docs/img/citas.webp" alt="Citas de la comunidad" /> |
| **Foro** | **Citas** |
| <img src="docs/img/muro.webp" alt="Muro y novedades de amistades" /> | <img src="docs/img/estadisticas.webp" alt="Estadísticas" /> |
| **Muro** | **Estadísticas** |
| <img src="docs/img/mensajes.webp" alt="Mensajes privados" /> | <img src="docs/img/inicio.webp" alt="Inicio" /> |
| **Mensajes** | **Inicio** |

## 🛡️ Seguridad y privacidad

- Sesión segura en cookie `httpOnly`, contraseñas cifradas con bcrypt y entrada opcional con Google.
- Todas las entradas se validan y hay límites de peticiones contra la fuerza bruta y el spam.
- Las fotos se comprueban por su contenido real, no por la extensión, y se borran al borrar lo que las contiene.
- Perfiles públicos o privados, control de quién puede escribirte, bloqueos y denuncias.
- Cuentas que se pueden desactivar o borrar, con plazo para arrepentirse.

## 📚 Documentación

| Documento | Descripción |
| :--- | :--- |
| 🧭 **[Funcionalidades](docs/FUNCIONALIDADES.md)** | Todo lo que se puede hacer en Bookfly: colección, ficha de libro, explorar, citas, estadísticas, comunidad, foro y cuenta. |

---

<p align="center">Hecho con 🌙 por <a href="https://loli-mariscal.vercel.app">Loli Mariscal</a></p>

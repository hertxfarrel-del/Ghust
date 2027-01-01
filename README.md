# Ghust — Elemental Realm

<!-- omgithub:readme:start -->
## 🚀 Build, play, and remix with OMGithub

**Remixed using [OMGithub.com](https://go.ondev.store/).**

[![OMGithub](https://img.shields.io/badge/OMGithub-Open%20project-orange?style=for-the-badge)](https://go.ondev.store/hertxfarrel-del/Ghust)
[![GitHub](https://img.shields.io/badge/GitHub-Source-181717?logo=github&style=for-the-badge)](https://github.com/hertxfarrel-del/Ghust)

- 🎮 [Open the project](https://go.ondev.store/hertxfarrel-del/Ghust).
- ✨ [Remix this project](https://go.ondev.store/hertxfarrel-del/Ghust?remix=1).
- 💻 [Explore the source](https://github.com/hertxfarrel-del/Ghust).
- 🛠️ [Check build runs](https://github.com/hertxfarrel-del/Ghust/actions).
- 🐛 [Report an issue](https://github.com/hertxfarrel-del/Ghust/issues).
- 👤 [Explore the creator's projects](https://go.ondev.store/hertxfarrel-del).
- 🌍 [Create with OMGithub](https://go.ondev.store/).
- 🧬 [Explore the remix source](https://github.com/hertxfarrel-del/Ghust).
<!-- omgithub:readme:end -->

**ELEMENTAL REALM** es un RPG de aventuras 3D en el navegador, en español, construido con Three.js. Todo el juego (personajes, monstruos, jefes, escenarios y efectos) se renderiza en 3D puro y los modelos se generan por código desde cero.

## Cómo jugar

1. Pulsa **Start** en la portada.
2. Crea tu héroe: elige **Guerrero** o **Guerrera**, escribe un nombre y escoge **un** elemento inicial: **Fuego**, **Agua** o **Planta**.
3. Empiezas con **50 esencias** y **0 gemas**. Desde el refugio puedes acceder a:

| Botón | Qué hace |
| --- | --- |
| **Mapa** | Viaja al **Bosque Eutanio** y recorre sus 15 niveles. |
| **Codex** | Consulta inventario, elementos poseídos, esencias, gemas, nivel y barra de XP. |
| **The Avther** | Compra elementos por esencias y gemas según su rareza. |
| **The Alquinst** | Laboratorio de fusión: combina dos elementos poseídos para descubrir uno nuevo sin perder a los padres. |
| **Entrenamiento** | Mejora Vida y Poder, desbloquea las ranuras de ataque 4–6 (Técnica secreta) y el hechizo de curación. |
| **Battlegrounds** | Invoca al azar o desafía directamente a 25 jefes únicos con recompensas propias. |

### Controles

- **Mapa:** muévete con **WASD** / flechas o el **joystick** táctil; pulsa **E** / **Enter** / **Espacio** o el botón **Luchar** junto al nodo para combatir.
- **Combate:** muévete con **WASD** o el joystick para esquivar; **1** ataque básico, **2–7** ataques elementales, **H** curación; **M** silencia el sonido. En pantallas táctiles usa los botones de la parte inferior.
- Los niveles del mapa se desbloquean en orden: supera el nivel anterior para abrir el siguiente.

### Progresión

- **Bosque Eutanio (15 niveles):** 1–5 Deadpis (20 esencias, 5 XP), 6–10 Deadtouchers (30 esencias, 10 XP), 11–14 Delpidos (35 esencias **o** 1 gema, 20 XP) y el jefe final 15 **Regilous Mantis Cromoplante** (50 esencias, 3 gemas, 60 XP).
- La primera victoria de cada nivel otorga XP extra y un trofeo que se guarda en el inventario; puedes repetir niveles para farmear recursos.
- **300 elementos:** 29 originales (comprables en The Avther) y 271 resultados de fusión. Cada elemento tiene 3 ataques base, 3 ataques desbloqueables y algunos poseen hechizo de curación.
- **Rareza en Battlegrounds:** cuanto más raro es un jefe, más difícil y espectacular es. Los 11 jefes comunes/raro tempranos dan esencias; desde el jefe 12 las recompensas incluyen también gemas. **AEA** y **ONO** son trascendentales y solo aparecen con un **0.1%** de probabilidad cada uno.
- El progreso se guarda automáticamente en el navegador (`localStorage`, clave `elemental-realm-save-v1`, versión 2). Puedes continuar tu partida desde la portada o empezar una nueva.

## Ejecutar en local

El juego es una aplicación estática (sin bundler). Sirve la carpeta raíz con cualquier servidor HTTP:

```bash
python3 -m http.server 3000
# abre http://localhost:3000/
```

También puedes usar los scripts del entorno:

```bash
./start.sh      # servidor de desarrollo/preview por defecto
./capture.sh    # capturas automáticas de escritorio y móvil
```

## Estructura del proyecto

- `index.html` — documento base, capas del canvas/UI e import map de Three.js.
- `styles.css` — tema visual completo y diseño responsive (escritorio y móvil).
- `src/main.js` — estado y guardado, bucle de combate, recompensas y manejadores de UI.
- `src/content.js` — niveles, 25 jefes, rarezas, entrenamiento, estadísticas y XP.
- `src/data.js` — catálogo de 300 elementos, tienda, recetas de fusión y ataques.
- `src/battle.js` — lógica pura de combate y habilidades.
- `src/ui.js`, `src/ui_panels.js` — pantallas, paneles y modales.
- `src/three/` — motor y escenarios 3D (intro, refugio, mapa, arena, combate), héroes, monstruos y jefes generados por código.
- `vendor/` — Three.js r160 y fuentes locales; no requiere conexión externa.

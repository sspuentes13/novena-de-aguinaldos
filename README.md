<div align="center">

# ✦ Novena de Aguinaldos

**La novena colombiana para rezar en familia, del 16 al 24 de diciembre.**
Las oraciones de siempre, las nueve consideraciones, los gozos con el estribillo cantado y villancicos para terminar.

### [▶ Abrir la novena en línea](https://sspuentes13.github.io/novena-de-aguinaldos/)

`https://sspuentes13.github.io/novena-de-aguinaldos/`

[![Abrir la novena](https://img.shields.io/badge/Abrir_la_novena-en_l%C3%ADnea-e9b949?style=for-the-badge&labelColor=0f1428)](https://sspuentes13.github.io/novena-de-aguinaldos/)
![GitHub Pages](https://img.shields.io/badge/publicada_en-GitHub_Pages-2f5d46?style=for-the-badge&labelColor=0f1428)
![Sin instalar nada](https://img.shields.io/badge/funciona_en-celular_·_tablet_·_computador-8c2433?style=for-the-badge&labelColor=0f1428)

<a href="https://sspuentes13.github.io/novena-de-aguinaldos/"><img src="captura.jpg" alt="Portada de la Novena de Aguinaldos: el pesebre con la estrella de Belén y las nueve velas de los días" width="900"></a>

</div>

---

## Qué tiene

| | |
|---|---|
| **Los nueve días** | Cada día con su consideración (16 al 24 de diciembre). Abre sola en el día que toca. Con `?dia=5` se abre un día concreto. |
| **Oraciones completas** | Señal de la Cruz, Acto de contrición, Oración para todos los días, a la Santísima Virgen, a San José y al Niño Jesús, con contadores para los Glorias, Avemarías y Padrenuestros. |
| **Gozos cantados con voz real** | Después de cada gozo suena **solo el pedacito del estribillo** (unos 10 a 14 segundos), no la canción completa. Se puede escoger «Dulce Jesús mío», «Ven, ven, ven», la voz grabada de la propia familia o una versión instrumental sin internet. |
| **Modo guiado** | Recorre los gozos uno por uno y canta el estribillo en cada pausa. |
| **Villancicos** | Once villancicos cantados para escuchar uno a uno o todos seguidos. |
| **Letra grande** | Tipografía pensada para leer a distancia y para los abuelos, con botones para agrandarla o achicarla. |
| **Lectura en voz alta** | Cada oración y consideración se puede escuchar. |
| **Hecha para el celular** | Se ajusta a celular, tablet y computador. Se puede instalar como app, deja la pantalla encendida mientras se reza y los textos funcionan sin internet. |

## Cómo usarla

1. Abran el enlace en el celular, la tablet o el televisor: **https://sspuentes13.github.io/novena-de-aguinaldos/**
2. Toquen **«Empezar la novena»** para activar el sonido.
3. Escojan el día con las velas y bajen siguiendo los pasos numerados de la barra de arriba.
4. En los gozos, una persona lee y todos cantan el estribillo cuando suene.

> **¿En iPhone no suena?** Revisen que la pestaña de Safari no esté silenciada (menú «aA» → «Activar sonido de esta pestaña»). Si aparece «Toque el video para que empiece a cantar», basta tocarlo una vez.

## Créditos y recursos

**Desarrollada por [Spuentes](https://github.com/sspuentes13).**

**Textos**
- *Novena de Aguinaldos* de fray Fernando de Jesús Larrea (siglo XVIII), con los gozos y adiciones de la madre María Ignacia (Bertilda Samper Acosta).
- Cotejados con las versiones publicadas por Radio Nacional de Colombia, Vanguardia y el folleto impreso de la novena.

**Música** (se reproduce con el reproductor oficial de YouTube; los derechos son de sus autores)
- Estribillo «Dulce Jesús mío»: Deleit Music.
- Estribillo «Ven a nuestras almas (Ven, ven, ven)»: Fuentes Kids.
- Villancicos: Los Niños Cantores de Navidad y Fuentes Kids (Discos Fuentes).
- Versión instrumental: compuesta en el navegador con Web Audio, sin archivos de audio.

**Diseño**
- Tipografías [Fraunces](https://fonts.google.com/specimen/Fraunces) y [Atkinson Hyperlegible](https://fonts.google.com/specimen/Atkinson+Hyperlegible), de Google Fonts.
- Pesebre, guirnalda, velas e íconos dibujados en SVG para este proyecto.

**Tecnología**
- HTML, CSS y JavaScript, sin frameworks ni pasos de compilación.
- [YouTube IFrame Player API](https://developers.google.com/youtube/iframe_api_reference) para los cantos, recortados al fragmento del estribillo.
- Web Audio API (versión instrumental), MediaRecorder e IndexedDB (grabación de la familia), Web Speech API (lectura en voz alta), Screen Wake Lock API (pantalla encendida), Service Worker y Web App Manifest (uso sin internet e instalación).
- Publicada con GitHub Pages.

## Estructura

```
index.html            página
estilos.css           diseño y adaptación a pantallas
textos.js             oraciones, consideraciones y gozos
app.js                construcción de la novena, navegación, gozos y villancicos
canto.js              reproductor de los cantos y grabación de la familia
musica.js             versión instrumental (Web Audio)
sw.js                 funcionamiento sin internet
manifest.webmanifest  instalación como app
```

Para probarla en el computador: `python -m http.server` dentro de la carpeta y abrir `http://localhost:8000`.

---

<div align="center">

**¡Feliz Navidad!** · Hecha con cariño en Colombia por [Spuentes](https://github.com/sspuentes13)

</div>

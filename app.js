/* =========================================================
   Novena de Aguinaldos — lógica de la página
   ========================================================= */
(function () {
  'use strict';
  const T = window.TEXTOS;
  const M = window.Musica;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const el = (tag, attrs = {}, html) => {
    const e = document.createElement(tag);
    for (const k in attrs) {
      if (k === 'class') e.className = attrs[k];
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), attrs[k]);
      else e.setAttribute(k, attrs[k]);
    }
    if (html != null) e.innerHTML = html;
    return e;
  };
  const ico = (n) => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const guardar = (k, v) => { try { localStorage.setItem('novena.' + k, JSON.stringify(v)); } catch (e) {} };
  const leer = (k, d) => { try { const v = localStorage.getItem('novena.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };

  /* ---------------- Canciones ---------------- */
  // Notación: [nota, duración en pulsos, sílaba]. 'R' = silencio.
  const CANCIONES = {
    dulce: {
      id: 'dulce', titulo: 'Dulce Jesús mío', sub: 'Ven a nuestras almas · estribillo de los gozos', ico: '⭐',
      bpm: 104, compas: 3, estilo: 'vals', silabas: true,
      lineas: [
        { n: [['R', 3], ['G4', 1, 'Dul'], ['G4', .5, 'ce '], ['A4', .5, 'Je'], ['B4', 1, 'sús '], ['C5', 2, 'mí'], ['G4', 1, 'o, ']] },
        { n: [['A4', 1, 'mi '], ['A4', .5, 'Ni'], ['B4', .5, 'ño a'], ['C5', 1, 'do'], ['D5', 2, 'ra'], ['B4', 1, 'do, ']] },
        { n: [['E5', 1, '¡ven '], ['E5', .5, 'a '], ['D5', .5, 'nues'], ['C5', 1, 'tras '], ['B4', 2, 'al'], ['A4', 1, 'mas! ']] },
        { n: [['G4', 1, '¡Ven, '], ['G4', .5, 'no '], ['A4', .5, 'tar'], ['B4', 1, 'des '], ['D5', 2, 'tan'], ['C5', 4, 'to!']] },
      ],
      acordes: [['G7', 3], ['C', 3], ['C', 3], ['Am', 3], ['G', 3], ['C', 3], ['G', 3], ['C', 3], ['G7', 3], ['C', 3]],
    },
  };
  /* Formas de cantar el estribillo después de cada gozo */
  const LETRA_DULCE = ['Dulce Jesús mío,', 'mi Niño adorado,', '¡ven a nuestras almas!', '¡Ven, no tardes tanto!'];
  const LETRA_VEN = ['¡Ven, ven, ven, ven a nuestras almas!', '¡Ven, ven, ven, ven a nuestras almas!', '¡No tardes tanto, no tardes tanto!'];
  // `inicio` y `fin` (segundos) recortan solo el pedacito cantado del estribillo.
  // `tiempos`: segundo del video en que empieza cada línea de la letra, y
  // `finVoz`: cuando termina de cantarse. Medidos sobre el audio y los subtítulos
  // de cada video, para que la letra se ilumine justo cuando se canta.
  const OPCIONES_CANTO = [
    { id: 'dulce', tipo: 'yt', video: 'tReJt39fJMQ', inicio: 0, fin: 10.3, tiempos: [0.1, 2.5, 4.95, 7.45], finVoz: 10.0, nombre: '«Dulce Jesús mío» cantado', detalle: 'Voz real, una sola vez, unos 10 segundos', letra: LETRA_DULCE },
    { id: 'venven', tipo: 'yt', video: '3QRCOx0nUcs', inicio: 1, fin: 15.3, tiempos: [1.2, 5.5, 12.5], finVoz: 15.1, nombre: '«Ven, ven, ven» cantado', detalle: 'Coro de Fuentes Kids, unos 14 segundos', letra: LETRA_VEN },
    { id: 'familia', tipo: 'familia', nombre: 'Con nuestra propia voz', detalle: 'Graben una vez a la familia y se repite en cada gozo', letra: LETRA_DULCE },
    { id: 'instrumental', tipo: 'instrumental', nombre: 'Solo música, sin voz', detalle: 'Funciona sin internet', letra: LETRA_DULCE },
  ];

  /* Villancicos cantados (videos oficiales de Discos Fuentes / Fuentes Kids) */
  const NCN = 'Los Niños Cantores de Navidad';
  const VILLANCICOS = [
    // Los de la novena, los que se cantan frente al pesebre
    { grupo: 'De la novena', titulo: 'Dulce Jesús mío', sub: NCN, video: 'FedA9fdjwy4', dur: '2:34' },
    { titulo: 'Tutaina', sub: NCN, video: '0LkaKKh1RCg', dur: '2:55' },
    { titulo: 'Los peces en el río', sub: NCN, video: 'goZ6wIKE58Q', dur: '2:13' },
    { titulo: 'Vamos, vamos, pastorcitos', sub: NCN, video: 'op-Qn4N-ApE', dur: '2:29' },
    { titulo: 'Zagalillo', sub: NCN, video: 'jsDL158WeRQ', dur: '2:21' },
    { titulo: 'Ya viene el Niñito', sub: NCN, video: '-SzEO5hIcok', dur: '2:13' },
    { titulo: 'Hacia Belén va una burra', sub: NCN, video: 'PmG5xz3ZGX8', dur: '2:38' },
    { titulo: 'Antón tiruliruliru', sub: NCN, video: '9GJNw4hXNhk', dur: '1:52' },
    { titulo: 'A la nanita nana', sub: NCN, video: 'U00-74vbcBI', dur: '2:44' },
    { titulo: 'A Belén, pastores', sub: NCN, video: 'bPWITa5uadE', dur: '2:19' },
    { titulo: 'Adeste fideles (Ya vamos triunfantes)', sub: NCN, video: 'f-AkzWroR6Y', dur: '3:18' },
    { titulo: 'Pastores, venid', sub: 'Fuentes Kids', video: 'yMPhoFLNNhE', dur: '1:40' },
    { titulo: 'Ven a nuestras almas', sub: 'Fuentes Kids', video: '3QRCOx0nUcs', dur: '0:22' },
    // Los de siempre, para seguir la fiesta
    { grupo: 'Para seguir la fiesta', titulo: 'Mi burrito sabanero', sub: NCN, video: 'Hn-bxxoAvc4', dur: '3:10' },
    { titulo: 'Campana sobre campana', sub: NCN, video: 'HefqDlURayo', dur: '2:44' },
    { titulo: 'El tamborilero', sub: 'Fuentes Kids', video: '4J86shEjqQU', dur: '2:37' },
    { titulo: 'Arre, borriquito', sub: 'Fuentes Kids', video: 'g7fa3TTXblk', dur: '2:17' },
    { titulo: 'Rodolfo, el reno', sub: NCN, video: 'NPQNWH44ioI', dur: '2:52' },
    { titulo: 'Feliz Navidad', sub: NCN, video: 'f281Y5AIhdA', dur: '2:49' },
    { titulo: 'Blanca Navidad', sub: 'Fuentes Kids', video: 'vhu2ON69mrU', dur: '1:52' },
    { titulo: 'Noche de paz', sub: 'Fuentes Kids', video: 'eEKd8rM0qf0', dur: '3:12' },
    { titulo: 'Cascabel', sub: 'Fuentes Kids', video: 'fvZfJk-8SGQ', dur: '2:31' },
    { titulo: 'La marimorena', sub: 'CantaJuego', video: 'CSaoK1Aceb0', dur: '2:48' },
    { titulo: 'Ya viene la vieja', sub: 'Los Niños Cantores', video: 'B0bwYeEARAE', dur: '2:46' },
    // La parranda decembrina colombiana, para los grandes
    { grupo: 'Parranda decembrina', titulo: 'Víspera de Año Nuevo', sub: 'Guillermo Buitrago', video: 'YMgctIGkcVY', dur: '2:53' },
    { titulo: 'El año viejo', sub: 'Tony Camargo', video: 'OrEKkDwlXaM', dur: '3:04' },
    { titulo: "Faltan cinco pa' las doce", sub: 'Néstor Zavarce', video: '6oRKtaK6pNY', dur: '3:09' },
    { titulo: 'Sabor navideño', sub: 'Afrosound', video: '_7wemrsScO4', dur: '3:27' },
    { titulo: 'Navidad negra', sub: 'Los Fabulosos Fin de Año', video: 'kIcS6n_eoCo', dur: '3:14' },
    { titulo: 'Aires de Navidad', sub: 'Willie Colón y Héctor Lavoe', video: 'vCkgfY58qpA', dur: '4:12' },
  ];

  /* ---------------- Estado ---------------- */
  const hoy = new Date();
  let diaInicial = 1;
  if (hoy.getMonth() === 11 && hoy.getDate() >= 16 && hoy.getDate() <= 24) diaInicial = hoy.getDate() - 15;
  const params = new URLSearchParams(location.search);
  if (params.get('dia')) diaInicial = Math.min(9, Math.max(1, parseInt(params.get('dia'), 10) || 1));

  const estado = {
    dia: diaInicial,
    escala: leer('escala', 1),
    auto: leer('auto', true),
    rezados: leer('rezados', []),
    sonido: false,
    guiado: false,
    canto: leer('canto', 'dulce'),
  };
  const C = window.Canto;
  const opcionCanto = () => OPCIONES_CANTO.find((o) => o.id === estado.canto) || OPCIONES_CANTO[0];

  const prepararYT = () => C.yt.preparar(OPCIONES_CANTO[0].video);

  // Video en pantalla completa; en iPhone se usa el botón propio del video
  C.yt.alFalloCompleta = () => avisar('No se pudo abrir en pantalla completa. Usen el botón de pantalla completa de la esquina del video.');
  function verPantallaCompleta() {
    if (!C.yt.sonando) return;
    if (!C.yt.pantallaCompleta()) avisar('En el iPhone, toquen el ícono de pantalla completa en la esquina del video.');
  }

  /* ---------------- Control general del sonido ---------------- */
  function algoSonando() {
    return M.sonando || C.yt.sonando || C.familia.sonando;
  }
  function detenerTodo() {
    M.detener();
    C.yt.detener();
    C.familia.detener();
  }
  let avisoTimer;
  function avisar(texto) {
    const t = $('#mensaje');
    t.textContent = texto;
    t.classList.add('visible');
    clearTimeout(avisoTimer);
    avisoTimer = setTimeout(() => t.classList.remove('visible'), 4500);
  }

  /* ---------------- Utilidades de texto ---------------- */
  const parrafos = (lista, clase = '') => lista.map((p, i) => `<p class="${i === 0 ? clase : ''}">${p}</p>`).join('');
  const textoPlano = (html) => { const d = document.createElement('div'); d.innerHTML = html; return d.textContent.replace(/\s+/g, ' ').trim(); };

  /* ---------------- Lectura en voz alta ---------------- */
  let vozES = null;
  function cargarVoces() {
    if (!('speechSynthesis' in window)) return;
    const vs = speechSynthesis.getVoices();
    vozES = vs.find((v) => /es[-_]CO/i.test(v.lang)) || vs.find((v) => /es[-_](419|MX|US)/i.test(v.lang)) || vs.find((v) => /^es/i.test(v.lang)) || null;
  }
  if ('speechSynthesis' in window) { cargarVoces(); speechSynthesis.onvoiceschanged = cargarVoces; }
  let botonLeyendo = null;
  function pararLectura() {
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    if (botonLeyendo) { botonLeyendo.classList.remove('leyendo'); botonLeyendo.innerHTML = ico('voz') + ' Leer en voz alta'; botonLeyendo = null; }
  }
  function leerEnVoz(texto, boton) {
    if (!('speechSynthesis' in window)) { avisar('Este navegador no permite la lectura en voz alta.'); return; }
    const mismo = botonLeyendo === boton;
    pararLectura();
    if (mismo) return;
    detenerTodo();
    // se divide en frases para evitar cortes en algunos navegadores
    const frases = texto.match(/[^.!?;:]+[.!?;:»]*/g) || [texto];
    frases.forEach((f, i) => {
      const u = new SpeechSynthesisUtterance(f.trim());
      u.lang = vozES ? vozES.lang : 'es-ES';
      if (vozES) u.voice = vozES;
      u.rate = 0.9;
      u.pitch = 1;
      if (i === frases.length - 1) u.onend = () => { if (botonLeyendo === boton) pararLectura(); };
      speechSynthesis.speak(u);
    });
    botonLeyendo = boton;
    boton.classList.add('leyendo');
    boton.innerHTML = ico('stop') + ' Detener lectura';
  }
  function botonLeer(obtenerTexto) {
    const b = el('button', { class: 'btn', type: 'button' }, ico('voz') + ' Leer en voz alta');
    b.addEventListener('click', () => leerEnVoz(obtenerTexto(), b));
    return b;
  }

  /* ---------------- Contadores de oraciones ---------------- */
  function cuentas(titulo, cantidad, textoOracion) {
    const caja = el('div', { class: 'cuentas' });
    caja.appendChild(el('div', { class: 'cuentas-tit' }, titulo));
    const fila = el('div', { class: 'cuentas-fila' });
    const ok = el('span', { class: 'cuentas-ok' }, '');
    for (let i = 1; i <= cantidad; i++) {
      const c = el('button', { class: 'cuenta', type: 'button', 'aria-label': `${titulo} ${i}` }, i);
      c.addEventListener('click', () => {
        // marca hasta esta cuenta (o desmarca si ya estaba)
        const hecha = c.classList.contains('hecha') && !(fila.children[i] && fila.children[i].classList.contains('hecha'));
        Array.from(fila.children).forEach((x, j) => x.classList.toggle('hecha', hecha ? j < i - 1 : j < i));
        const n = $$('.cuenta.hecha', fila).length;
        ok.innerHTML = n === cantidad ? ico('check') + ' ¡Listo!' : '';
        if (n === cantidad && estado.sonido) M.campanita();
      });
      fila.appendChild(c);
    }
    caja.appendChild(fila);
    caja.appendChild(ok);
    if (textoOracion) {
      textoOracion.forEach(([nombre, texto]) => {
        const d = el('details', { class: 'oracion-base' });
        d.innerHTML = `<summary>Ver el ${nombre}</summary><p>${texto}</p>`;
        caja.appendChild(d);
      });
    }
    return caja;
  }

  /* ---------------- Karaoke ---------------- */
  function crearKaraoke(cancion) {
    const k = el('div', { class: 'karaoke' });
    cancion.lineas.forEach((linea, li) => {
      const div = el('div', { class: 'k-linea', 'data-li': li });
      if (cancion.silabas) {
        linea.n.forEach(([nota, , sil], ni) => {
          if (nota === 'R') return;
          const s = el('span', { class: 's', 'data-ni': ni });
          s.textContent = sil;
          div.appendChild(s);
        });
      } else {
        div.textContent = linea.t;
      }
      k.appendChild(div);
    });
    return k;
  }
  function limpiarKaraoke(k) {
    $$('.k-linea', k).forEach((x) => x.classList.remove('activa'));
    $$('.s', k).forEach((x) => x.classList.remove('cantada'));
  }
  function tocarConKaraoke(cancion, karaoke, alTerminar) {
    limpiarKaraoke(karaoke);
    pararLectura();
    return M.tocar(cancion, {
      alLinea: (li) => {
        $$('.k-linea', karaoke).forEach((x, i) => x.classList.toggle('activa', i === li));
      },
      alSilaba: (li, ni) => {
        const s = $(`.k-linea[data-li="${li}"] .s[data-ni="${ni}"]`, karaoke);
        if (s) s.classList.add('cantada');
      },
      alTerminar: (completo) => {
        setTimeout(() => limpiarKaraoke(karaoke), completo ? 1200 : 0);
        alTerminar && alTerminar(completo);
      },
    });
  }

  /* ---------------- Estribillo de los gozos ---------------- */
  let estribilloActivo = null;
  const TXT_CANTAR = () => ico('play') + ' Cantar';
  function crearEstribillo(indice) {
    const caja = el('div', { class: 'estribillo revelar', 'data-estribillo': indice });
    caja.appendChild(el('div', { class: 'estribillo-cab' }, '<span class="ondas" aria-hidden="true"><i></i><i></i><i></i><i></i></span> Todos cantan'));
    letraEstribillo(caja);
    const b = el('button', { class: 'btn btn-cantar', type: 'button' }, TXT_CANTAR());
    b.addEventListener('click', () => {
      if (estribilloActivo === caja && caja.classList.contains('sonando')) {
        // segundo toque: detener (también si todavía se estaba preparando)
        caja._turno = (caja._turno || 0) + 1;
        detenerTodo();
        if (!algoSonando()) { estribilloActivo = null; caja.classList.remove('sonando'); b.innerHTML = TXT_CANTAR(); }
        return;
      }
      activarSonido();
      cantarEstribillo(caja);
    });
    caja.appendChild(b);
    caja.appendChild(el('div', { class: 'avance', 'aria-hidden': 'true' }, '<span></span>'));
    return caja;
  }
  function letraEstribillo(caja, instrumental) {
    const op = opcionCanto();
    const viejo = $('.karaoke', caja);
    // la versión instrumental conserva la letra sílaba por sílaba
    const nuevo = instrumental || op.tipo === 'instrumental' ? crearKaraoke(CANCIONES.dulce) : el('div', { class: 'karaoke' }, op.letra.map((l) => `<div class="k-linea">${l}</div>`).join(''));
    if (viejo) viejo.replaceWith(nuevo); else caja.appendChild(nuevo);
  }
  // En celulares el reproductor tapa la parte de abajo: se sube la tarjeta para que la letra se vea
  function mostrarSobreReproductor(caja) {
    setTimeout(() => {
      const rf = $('#reproductor-flotante');
      if (!rf.classList.contains('visible')) return;
      const r = caja.getBoundingClientRect();
      const rp = rf.getBoundingClientRect(); // left/right son finales; la altura se calcula sin la animación
      // se mira dónde está la letra misma (centrada), no toda la tarjeta
      const rango = document.createRange();
      rango.selectNodeContents($('.karaoke', caja));
      const rl = rango.getBoundingClientRect();
      const tapa = rp.left < rl.right + 12 && rp.right > rl.left - 12;
      if (!tapa) return;
      const arriba = innerHeight - (parseFloat(getComputedStyle(rf).bottom) || 0) - rf.offsetHeight;
      const limite = arriba - 12;
      if (r.bottom <= limite) return;
      const tope = $('#barra').getBoundingClientRect().bottom + 8;
      const mover = Math.min(r.bottom - limite, r.top - tope);
      if (mover > 4) window.scrollBy({ top: mover, behavior: 'smooth' });
    }, 120);
  }
  async function cantarEstribillo(caja) {
    const b = $('.btn-cantar', caja);
    const k = $('.karaoke', caja);
    const barra = $('.avance span', caja);
    if (estribilloActivo && estribilloActivo !== caja) {
      estribilloActivo.classList.remove('sonando');
      $('.btn-cantar', estribilloActivo).innerHTML = TXT_CANTAR();
    }
    detenerTodo();
    pararLectura();
    estribilloActivo = caja;
    const turno = caja._turno = (caja._turno || 0) + 1;
    caja.dataset.cantado = '1';
    caja.classList.add('sonando');
    b.innerHTML = ico('stop') + ' Detener';
    barra.style.width = '0';
    const lineas = $$('.k-linea', k);
    lineas.forEach((x) => x.classList.remove('activa', 'pasada'));

    const op = opcionCanto();
    let r;
    // Si el reproductor todavía está cargando, se le dan unos segundos
    if (op.tipo === 'yt' && !C.yt.listo && !C.yt.fallo) {
      b.innerHTML = ico('nota') + ' Preparando el canto…';
      await Promise.race([prepararYT(), esperar(6000)]);
      if (estribilloActivo !== caja || caja._turno !== turno) return false;
      b.innerHTML = ico('stop') + ' Detener';
    }
    if (op.tipo === 'yt' && C.yt.listo) {
      // la letra avanza con el canto: cada línea se ilumina en su turno
      C.yt.alSiguiente = null;
      const promesa = C.yt.reproducir(op.video, op.nombre, {
        inicio: op.inicio, fin: op.fin, sub: 'Estribillo de los gozos',
        alProgreso: (p, t) => {
          barra.style.width = (p * 100).toFixed(1) + '%';
          // línea que se está cantando en este segundo, y cuánto de ella ya se cantó
          const ts = op.tiempos || lineas.map((_, i) => op.inicio + (i * (op.fin - op.inicio)) / lineas.length);
          let n = -1;
          ts.forEach((ini, i) => { if (t >= ini - 0.05) n = i; });
          n = Math.min(n, lineas.length - 1);
          const ini = ts[n], fin = n + 1 < ts.length ? ts[n + 1] : (op.finVoz || op.fin);
          const llenado = n < 0 ? 0 : Math.min(100, Math.max(0, ((t - ini) / Math.max(0.3, fin - ini)) * 100));
          lineas.forEach((x, i) => {
            x.classList.toggle('activa', i === n);
            x.classList.toggle('pasada', i < n);
            x.style.setProperty('--llenado', (i < n ? 100 : i === n ? llenado : 0).toFixed(1) + '%');
          });
        },
      });
      mostrarSobreReproductor(caja);
      r = await promesa;
      if (r === 'error' && estribilloActivo === caja) {
        // respaldo inmediato: si el video no carga, suena la versión instrumental
        avisar('El video no cargó. Sonará la versión instrumental.');
        letraEstribillo(caja, true);
        r = (await tocarConKaraoke(CANCIONES.dulce, $('.karaoke', caja))) ? 'completo' : 'detenido';
        letraEstribillo(caja);
      }
    } else if (op.tipo === 'familia' && C.familia.existe) {
      lineas.forEach((x) => x.classList.add('activa'));
      r = await C.familia.reproducir();
    } else {
      if (op.tipo === 'yt') avisar('La versión cantada necesita internet. Sonará la versión instrumental.');
      if (op.tipo === 'familia') avisar('Todavía no han grabado su canto. Usen el botón «Grabar nuestro canto».');
      if (op.tipo !== 'instrumental') letraEstribillo(caja, true);
      r = (await tocarConKaraoke(CANCIONES.dulce, $('.karaoke', caja))) ? 'completo' : 'detenido';
      if (op.tipo !== 'instrumental') letraEstribillo(caja);
    }
    if (estribilloActivo === caja) estribilloActivo = null;
    caja.classList.remove('sonando');
    $$('.k-linea', caja).forEach((x) => { x.classList.remove('activa', 'pasada'); x.style.removeProperty('--llenado'); });
    b.innerHTML = ico('play') + ' Cantar otra vez';
    return r === 'completo';
  }

  /* Panel para elegir la forma de cantar y grabar a la familia */
  function panelCanto() {
    // Plegado: lo normal es no tocar nada; quien quiera, cambia aquí la forma de cantar
    const caja = el('details', { class: 'panel-canto' });
    const resumen = el('summary');
    const pintarResumen = () => { resumen.innerHTML = `${ico('nota')}<span>Canto: <b>${opcionCanto().nombre}</b></span><span class="cambiar">Cambiar</span>`; };
    pintarResumen();
    caja.appendChild(resumen);
    caja.appendChild(el('div', { class: 'cuentas-tit' }, '¿Cómo quieren cantar el estribillo?'));
    const grupo = el('div', { class: 'opciones-canto', role: 'radiogroup' });
    OPCIONES_CANTO.forEach((op) => {
      const lab = el('label', { class: 'opcion-canto' });
      lab.innerHTML = `<input type="radio" name="canto" value="${op.id}"${op.id === estado.canto ? ' checked' : ''}><span>${op.nombre}</span><small>${op.detalle}</small>`;
      $('input', lab).addEventListener('change', () => {
        estado.canto = op.id;
        guardar('canto', op.id);
        detenerTodo();
        $$('.estribillo').forEach((x) => letraEstribillo(x));
        pintarGrabar();
        pintarResumen();
        if (op.tipo === 'yt' && C.yt.fallo) avisar('Sin conexión a internet: la versión cantada no está disponible ahora.');
      });
      grupo.appendChild(lab);
    });
    caja.appendChild(grupo);

    const g = el('div', { class: 'grabar' });
    g.innerHTML = `<p class="grabar-ayuda">Graben una vez a la familia cantando «Dulce Jesús mío, mi Niño adorado…» y la página lo repetirá después de cada gozo. La grabación queda guardada solo en este equipo.</p>
      <div class="acciones">
        <button class="btn lleno" type="button" data-a="grabar">${ico('mic')} Grabar nuestro canto</button>
        <button class="btn" type="button" data-a="oir">${ico('play')} Escuchar</button>
        <button class="btn" type="button" data-a="borrar">${ico('borrar')} Borrar</button>
      </div>
      <div class="nivel" aria-hidden="true"><span></span></div>
      <p class="grabar-estado" aria-live="polite"></p>`;
    caja.appendChild(g);

    const bGrabar = $('[data-a="grabar"]', g), bOir = $('[data-a="oir"]', g), bBorrar = $('[data-a="borrar"]', g);
    const nivel = $('.nivel span', g), est = $('.grabar-estado', g);
    let reloj = null, segundos = 0;
    function pintarGrabar() {
      g.hidden = opcionCanto().tipo !== 'familia';
      bOir.hidden = bBorrar.hidden = !C.familia.existe;
      if (!C.familia.disponible) { bGrabar.disabled = true; est.textContent = 'Este navegador no permite grabar audio.'; }
      else if (!C.familia.grabador) est.textContent = C.familia.existe ? 'Ya tienen un canto grabado.' : 'Todavía no hay ningún canto grabado.';
    }
    async function terminar() {
      clearInterval(reloj);
      const ok = await C.familia.terminarGrabacion();
      bGrabar.innerHTML = ico('mic') + ' Grabar otra vez';
      bGrabar.classList.remove('grabando');
      nivel.style.width = '0';
      pintarGrabar();
      est.textContent = ok ? '¡Canto guardado! Sonará después de cada gozo.' : 'La grabación quedó vacía. Inténtenlo de nuevo.';
      if (ok) { estado.canto = 'familia'; guardar('canto', 'familia'); pintarResumen(); }
    }
    bGrabar.addEventListener('click', async () => {
      if (C.familia.grabador) return terminar();
      detenerTodo();
      try {
        await C.familia.grabar((v) => { nivel.style.width = Math.min(100, v * 160) + '%'; });
      } catch (e) {
        est.textContent = 'No se pudo usar el micrófono. Permitan el acceso al micrófono para esta página e inténtenlo de nuevo.';
        return;
      }
      bGrabar.innerHTML = ico('stop') + ' Terminar grabación';
      bGrabar.classList.add('grabando');
      segundos = 0;
      est.textContent = 'Grabando… ¡canten ahora! (0 s)';
      reloj = setInterval(() => {
        segundos++;
        est.textContent = `Grabando… ¡canten ahora! (${segundos} s)`;
        if (segundos >= 45) terminar();
      }, 1000);
    });
    bOir.addEventListener('click', () => { detenerTodo(); C.familia.reproducir(); });
    bBorrar.addEventListener('click', async () => {
      await C.familia.borrar();
      pintarGrabar();
      est.textContent = 'Grabación borrada.';
    });
    C.familia.cargar().then(pintarGrabar);
    pintarGrabar();
    return caja;
  }

  /* ---------------- Construcción de la novena ---------------- */
  const SECCIONES = [];
  function seccion(id, nombreCorto, num, titulo) {
    const s = el('section', { class: 'seccion', id, 'aria-labelledby': 'h-' + id });
    s.appendChild(el('div', { class: 'seccion-cab' }, `<p class="paso">${num}</p><h2 id="h-${id}">${titulo}</h2>`));
    SECCIONES.push({ id, nombreCorto });
    return s;
  }

  function construir() {
    const main = $('#novena');
    main.innerHTML = '';
    SECCIONES.length = 0;

    // 1. Inicio
    {
      const s = seccion('inicio', 'Inicio', 'Para comenzar', 'Señal de la Cruz');
      const t = el('div', { class: 'tarjeta revelar' });
      t.innerHTML = `<p class="indicacion">Nos reunimos frente al pesebre, de pie o de rodillas.</p>
        <p>${T.senal}</p>
        <h3>Acto de contrición</h3>
        <p class="indicacion">Es opcional: muchas familias lo rezan antes de empezar.</p>
        ${parrafos(T.contricion)}`;
      const acc = el('div', { class: 'acciones' });
      acc.appendChild(botonLeer(() => [T.senal, 'Acto de contrición.', ...T.contricion].join(' ')));
      t.appendChild(acc);
      s.appendChild(t);
      main.appendChild(s);
    }

    // 2. Oración para todos los días
    {
      const s = seccion('oracion-dias', 'Oración diaria', 'Paso 1', 'Oración para todos los días');
      const t = el('div', { class: 'tarjeta revelar' });
      t.innerHTML = parrafos(T.oracionTodosLosDias, 'capital') + `<p class="indicacion">${T.indicaciones.todosLosDias}</p>`;
      t.appendChild(cuentas('Gloria al Padre (3 veces)', 3, [['Gloria', T.gloria]]));
      const acc = el('div', { class: 'acciones' });
      acc.appendChild(botonLeer(() => T.oracionTodosLosDias.map(textoPlano).join(' ')));
      t.appendChild(acc);
      s.appendChild(t);
      main.appendChild(s);
    }

    // 4. Oración a la Virgen
    {
      const s = seccion('virgen', 'Virgen María', 'Paso 2', 'Oración a la Santísima Virgen');
      const t = el('div', { class: 'tarjeta revelar' });
      t.innerHTML = parrafos(T.oracionVirgen, 'capital') + `<p class="indicacion">${T.indicaciones.virgen}</p>`;
      t.appendChild(cuentas('Avemarías (3 veces)', 3, [['Avemaría', T.aveMaria]]));
      const acc = el('div', { class: 'acciones' });
      acc.appendChild(botonLeer(() => T.oracionVirgen.map(textoPlano).join(' ')));
      t.appendChild(acc);
      s.appendChild(t);
      main.appendChild(s);
    }

    // 5. Oración a San José
    {
      const s = seccion('sanjose', 'San José', 'Paso 3', 'Oración a San José');
      const t = el('div', { class: 'tarjeta revelar' });
      t.innerHTML = parrafos(T.oracionSanJose, 'capital') + `<p class="indicacion">${T.indicaciones.sanJose}</p>`;
      t.appendChild(cuentas('Padrenuestro, Avemaría y Gloria', 3, [['Padrenuestro', T.padreNuestro], ['Avemaría', T.aveMaria], ['Gloria', T.gloria]]));
      const acc = el('div', { class: 'acciones' });
      acc.appendChild(botonLeer(() => T.oracionSanJose.map(textoPlano).join(' ')));
      t.appendChild(acc);
      s.appendChild(t);
      main.appendChild(s);
    }

    // 3. Consideración del día
    {
      const c = T.consideraciones[estado.dia - 1];
      const s = seccion('consideracion', 'Consideración', `Paso 4 · Día ${estado.dia} · ${c.fecha}`, 'Consideración del día');
      const t = el('div', { class: 'tarjeta revelar' });
      t.innerHTML = parrafos(c.parrafos, 'capital');
      const acc = el('div', { class: 'acciones' });
      acc.appendChild(botonLeer(() => c.parrafos.map(textoPlano).join(' ')));
      if (estado.dia < 9) acc.appendChild(el('button', { class: 'btn', type: 'button', onclick: () => cambiarDia(estado.dia + 1) }, `Ver el día ${estado.dia + 1} ${ico('flecha')}`));
      t.appendChild(acc);
      s.appendChild(t);
      main.appendChild(s);
    }

    // 6. Gozos
    {
      const s = seccion('gozos', 'Gozos', 'Paso 5', 'Gozos · Aspiraciones para la venida del Niño Dios');
      const intro = el('div', { class: 'tarjeta revelar' });
      intro.innerHTML = `<p class="indicacion">Una persona lee cada gozo y todos responden cantando el estribillo.</p>
        <p class="nota-suave">Con el modo guiado la página pasa sola de gozo en gozo y canta cada estribillo. También pueden tocar «Cantar» en cada uno.</p>`;
      const acc = el('div', { class: 'acciones' });
      const bGuiado = el('button', { class: 'btn lleno', type: 'button', id: 'btn-guiado' }, ico('play') + ' Rezar los gozos de forma guiada');
      bGuiado.addEventListener('click', () => (estado.guiado ? pararGuiado() : gozosGuiados()));
      acc.appendChild(bGuiado);
      intro.appendChild(acc);
      intro.appendChild(panelCanto());
      s.appendChild(intro);

      s.appendChild(crearEstribillo(0));
      T.gozos.forEach((g, i) => {
        const t = el('div', { class: 'tarjeta gozo revelar', 'data-gozo': i });
        t.innerHTML = `<span class="gozo-num">${i === T.gozos.length - 1 ? 'Gozo final' : 'Gozo ' + (i + 1)}</span>` + g.map((v) => `<p class="verso">${v}</p>`).join('');
        s.appendChild(t);
        s.appendChild(crearEstribillo(i + 1));
      });
      main.appendChild(s);
    }

    // 7. Oración al Niño Jesús
    {
      const s = seccion('nino', 'Niño Jesús', 'Paso 6', 'Oración al Niño Jesús');
      const t = el('div', { class: 'tarjeta revelar' });
      t.innerHTML = parrafos(T.oracionNinoJesus, 'capital') + `<p class="indicacion">${T.indicaciones.final}</p>`;
      t.appendChild(cuentas('Padrenuestro, Avemaría y Gloria', 3, [['Padrenuestro', T.padreNuestro], ['Avemaría', T.aveMaria], ['Gloria', T.gloria]]));
      const acc = el('div', { class: 'acciones' });
      acc.appendChild(botonLeer(() => T.oracionNinoJesus.map(textoPlano).join(' ')));
      const bRezado = el('button', { class: 'btn oro', type: 'button' }, `${ico('check')} Terminamos el día ${estado.dia}`);
      bRezado.addEventListener('click', () => {
        if (!estado.rezados.includes(estado.dia)) estado.rezados.push(estado.dia);
        guardar('rezados', estado.rezados);
        pintarVelas();
        bRezado.innerHTML = ico('check') + ' ¡Día rezado! Ahora, a cantar villancicos';
        if (estado.sonido) M.campanita();
        setTimeout(() => $('#villancicos').scrollIntoView({ behavior: 'smooth' }), 900);
      });
      acc.appendChild(bRezado);
      t.appendChild(acc);
      s.appendChild(t);
      main.appendChild(s);
    }

    // 8. Villancicos (versiones cantadas)
    {
      const s = seccion('villancicos', 'Villancicos', 'Para terminar', 'Villancicos');
      const rep = el('div', { class: 'reproductor revelar' });
      const VACIO = `<div class="vacio">${VILLANCICOS.length} villancicos para cantar en familia. Escojan uno, tóquenlos todos seguidos o al azar.</div>`;
      const escenario = el('div', { class: 'escenario' }, VACIO);
      rep.appendChild(escenario);
      const lista = el('div', { class: 'lista-villancicos' });
      const botones = [];
      let cola = [];          // lo que falta por sonar cuando se tocan seguidos
      let enLista = false;
      let turnoVillancico = 0;
      const fmt = (x) => { x = Math.max(0, Math.round(x)); return Math.floor(x / 60) + ':' + String(x % 60).padStart(2, '0'); };

      function marcar(i) {
        botones.forEach((b, j) => {
          b.classList.toggle('sonando', j === i);
          if (j === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
        });
      }
      function pintarEscenario(v, i) {
        const sigue = enLista && cola.length ? `<div class="despues">Después: <b>${VILLANCICOS[cola[0]].titulo}</b></div>` : '';
        escenario.innerHTML = `<div class="sonando-ahora">
          <div class="k-titulo"><span class="ondas" aria-hidden="true"><i></i><i></i><i></i><i></i></span> Sonando ahora · ${String(i + 1).padStart(2, '0')}</div>
          <div class="ahora">${v.titulo}</div><div class="vacio">${v.sub}</div>
          <div class="esc-tiempo"><span class="esc-actual">0:00</span><div class="esc-linea"><span></span></div><span class="esc-total">${v.dur}</span></div>
          <div class="esc-ctrl">
            <button class="btn" type="button" data-a="pausa">${ico('pausa')} Pausar</button>
            ${enLista ? `<button class="btn" type="button" data-a="sig">${ico('siguiente')} Siguiente</button>` : ''}
            <button class="btn" type="button" data-a="completa">${ico('completa')} Pantalla completa</button>
            <button class="btn" type="button" data-a="parar">${ico('stop')} Detener</button>
          </div>${sigue}</div>`;
        $('[data-a="pausa"]', escenario).addEventListener('click', () => C.yt.alternarPausa());
        const bs = $('[data-a="sig"]', escenario);
        if (bs) bs.addEventListener('click', () => C.yt.saltar());
        $('[data-a="parar"]', escenario).addEventListener('click', () => { enLista = false; cola = []; detenerTodo(); });
        $('[data-a="completa"]', escenario).addEventListener('click', verPantallaCompleta);
      }
      // el botón de pausa del escenario refleja lo que pase en el reproductor
      C.yt.alCambiar = () => {
        const b = $('[data-a="pausa"]', escenario);
        if (b) b.innerHTML = C.yt.pausado ? ico('play') + ' Continuar' : ico('pausa') + ' Pausar';
        escenario.classList.toggle('en-pausa', C.yt.pausado);
      };
      async function tocarVillancico(i) {
        const v = VILLANCICOS[i];
        const turno = ++turnoVillancico;
        detenerTodo();
        pararLectura();
        marcar(i);
        pintarEscenario(v, i);
        if (!C.yt.listo) {
          if (!C.yt.fallo) await Promise.race([prepararYT(), esperar(6000)]);
          if (turno !== turnoVillancico) return 'detenido';
          if (!C.yt.listo) {
            marcar(-1);
            escenario.innerHTML = VACIO;
            avisar('Los villancicos cantados necesitan internet.');
            return 'sin-internet';
          }
        }
        C.yt.alSiguiente = enLista ? () => C.yt.saltar() : null;
        const r = await C.yt.reproducir(v.video, v.titulo, {
          sub: v.sub,
          alProgreso: (p, t) => {
            const linea = $('.esc-linea span', escenario);
            if (!linea || turno !== turnoVillancico) return;
            linea.style.width = (p * 100).toFixed(2) + '%';
            $('.esc-actual', escenario).textContent = fmt(t);
            if (C.yt.ultimoTiempo) $('.esc-total', escenario).textContent = fmt(C.yt.ultimoTiempo.total);
          },
        });
        // si mientras tanto se escogió otro villancico, ese manda en la pantalla
        if (turno === turnoVillancico) {
          marcar(-1);
          if (!enLista) escenario.innerHTML = VACIO;
        }
        return r;
      }
      async function tocarCola(indices) {
        enLista = true;
        cola = indices.slice();
        while (cola.length && enLista) {
          const i = cola.shift();
          const r = await tocarVillancico(i);
          // si un video no carga, se salta al siguiente; si la familia lo detuvo, se para
          if (r === 'detenido' || r === 'sin-internet') break;
          if (r === 'error') avisar(`«${VILLANCICOS[i].titulo}» no cargó. Sigue el próximo.`);
        }
        enLista = false;
        cola = [];
        C.yt.alSiguiente = null;
        if (!C.yt.sonando) { marcar(-1); escenario.innerHTML = VACIO; }
      }

      let columna = null;
      VILLANCICOS.forEach((v, i) => {
        if (v.grupo) {
          columna = el('div', { class: 'grupo-villancicos' }, `<h3 class="grupo-tit">${v.grupo}</h3>`);
          lista.appendChild(columna);
        }
        const b = el('button', { class: 'villancico', type: 'button' }, `<span class="num"><b>${String(i + 1).padStart(2, '0')}</b>${ico('play')}</span><span class="nombre">${v.titulo}<small>${v.sub}</small></span><span class="dur">${v.dur}</span>`);
        b.addEventListener('click', () => {
          if (b.classList.contains('sonando')) { enLista = false; cola = []; detenerTodo(); return; }
          // dentro de una lista, escoger otro sigue la lista desde ese
          if (enLista) { const orden = VILLANCICOS.map((_, k) => k); cola = orden.slice(i + 1); turnoVillancico++; C.yt.detener(); setTimeout(() => tocarCola([i, ...cola]), 0); return; }
          C.yt.alSiguiente = null;
          tocarVillancico(i);
        });
        botones.push(b);
        columna.appendChild(b);
      });
      rep.appendChild(lista);

      const fila = el('div', { class: 'fila-botones' });
      const bTodos = el('button', { class: 'btn oro', type: 'button' }, ico('play') + ' Tocar todos seguidos');
      bTodos.addEventListener('click', () => tocarCola(VILLANCICOS.map((_, k) => k)));
      const bAzar = el('button', { class: 'btn', type: 'button' }, ico('azar') + ' Al azar');
      bAzar.addEventListener('click', () => {
        const orden = VILLANCICOS.map((_, k) => k);
        for (let k = orden.length - 1; k > 0; k--) { const r = Math.floor(Math.random() * (k + 1)); [orden[k], orden[r]] = [orden[r], orden[k]]; }
        tocarCola(orden);
      });
      fila.appendChild(bTodos);
      fila.appendChild(bAzar);
      rep.appendChild(fila);
      s.appendChild(rep);

      const fin = el('div', { class: 'tarjeta fin revelar' });
      fin.innerHTML = `<p class="bendicion">${T.senalFinal}</p>`;
      const accFin = el('div', { class: 'acciones' });
      if (estado.dia < 9) accFin.appendChild(el('button', { class: 'btn lleno', type: 'button', onclick: () => cambiarDia(estado.dia + 1) }, `Ir al día ${estado.dia + 1} ${ico('flecha')}`));
      accFin.appendChild(el('button', { class: 'btn', type: 'button', onclick: () => window.scrollTo({ top: 0, behavior: 'smooth' }) }, ico('arriba') + ' Volver arriba'));
      fin.appendChild(accFin);
      s.appendChild(fin);
      main.appendChild(s);
    }

    pintarNav();
    observar();
    aplicarTV();
  }

  /* ---------------- Gozos guiados ---------------- */
  const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
  async function gozosGuiados() {
    activarSonido();
    estado.guiado = true;
    const b = $('#btn-guiado');
    b.innerHTML = ico('stop') + ' Detener el modo guiado';
    const estribillos = $$('.estribillo');
    const gozos = $$('.gozo');
    try {
      estribillos[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
      await esperar(900);
      if (!estado.guiado) return;
      if (!(await cantarEstribillo(estribillos[0]))) return;
      for (let i = 0; i < gozos.length && estado.guiado; i++) {
        const g = gozos[i];
        g.scrollIntoView({ behavior: 'smooth', block: 'center' });
        await esperarLectura(g);
        if (!estado.guiado) break;
        estribillos[i + 1].scrollIntoView({ behavior: 'smooth', block: 'center' });
        await esperar(700);
        if (!estado.guiado) break;
        const ok = await cantarEstribillo(estribillos[i + 1]);
        if (!ok) break;
        await esperar(500);
      }
      if (estado.guiado) $('#nino').scrollIntoView({ behavior: 'smooth' });
    } finally {
      pararGuiado(false);
    }
  }
  // Tiempo para leer el gozo en voz alta, con calma (unas 2,2 palabras por segundo,
  // como lee una familia frente al pesebre). Se ve una barrita y se puede seguir antes.
  function esperarLectura(g) {
    const verso = $$('.verso', g).map((x) => x.textContent).join(' ');
    const palabras = verso.split(/\s+/).filter(Boolean).length;
    const ms = Math.round(Math.max(6000, (palabras / 2.2) * 1000 + 1500));
    g.classList.add('leyendo');
    const pie = el('div', { class: 'lectura' }, `<div class="lectura-barra"><span></span></div>`);
    const seguir = el('button', { class: 'btn', type: 'button' }, `${ico('flecha')} Ya lo leímos: cantar`);
    pie.appendChild(seguir);
    g.appendChild(pie);
    const relleno = $('.lectura-barra span', pie);
    relleno.style.transitionDuration = ms + 'ms';
    requestAnimationFrame(() => requestAnimationFrame(() => { relleno.style.width = '100%'; }));
    return new Promise((listo) => {
      let hecho = false;
      const terminar = () => {
        if (hecho) return;
        hecho = true;
        clearTimeout(reloj);
        clearInterval(vigia);
        g.classList.remove('leyendo');
        pie.remove();
        listo();
      };
      const reloj = setTimeout(terminar, ms);
      const vigia = setInterval(() => { if (!estado.guiado) terminar(); }, 200);
      seguir.addEventListener('click', terminar);
    });
  }

  function pararGuiado(detenerMusica = true) {
    const fueGuiado = estado.guiado;
    estado.guiado = false;
    $$('.gozo.leyendo').forEach((g) => g.classList.remove('leyendo'));
    const b = $('#btn-guiado');
    if (b) b.innerHTML = ico('play') + ' Rezar los gozos de forma guiada';
    if (detenerMusica && fueGuiado && algoSonando()) detenerTodo();
  }

  /* ---------------- Observadores (scroll) ---------------- */
  let obsRevelar, obsEstribillo;
  function observar() {
    [obsRevelar, obsEstribillo].forEach((o) => o && o.disconnect());
    obsRevelar = new IntersectionObserver((ents) => {
      ents.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('visible'); obsRevelar.unobserve(e.target); } });
    }, { threshold: 0.08 });
    $$('.revelar, .seccion-cab').forEach((x) => obsRevelar.observe(x));

    // canto automático después de cada gozo
    obsEstribillo = new IntersectionObserver((ents) => {
      ents.forEach((e) => {
        const caja = e.target;
        clearTimeout(caja._espera);
        if (!e.isIntersecting || e.intersectionRatio < 0.6) return;
        // espera a que la persona se detenga en el estribillo (evita que suene al pasar de largo)
        caja._espera = setTimeout(() => {
          if (!estado.auto || !estado.sonido || estado.guiado || algoSonando() || botonLeyendo || C.familia.grabador) return;
          if (caja.dataset.cantado === '1') return;
          cantarEstribillo(caja);
        }, 900);
      });
    }, { threshold: [0, 0.6] });
    $$('.estribillo').forEach((x) => obsEstribillo.observe(x));
    seccionActiva();
  }

  /* Sección activa del menú: la última cuyo comienzo ya pasó por debajo de la barra.
     (Funciona bien con secciones largas, como los gozos.) */
  let activaPrevia = null;
  function seccionActiva() {
    const linea = $('#barra').getBoundingClientRect().bottom + innerHeight * 0.3;
    let actual = null;
    for (const { id } of SECCIONES) {
      const s = document.getElementById(id);
      if (s && s.getBoundingClientRect().top <= linea) actual = id;
    }
    if (actual === activaPrevia) return;
    activaPrevia = actual;
    if (actual && actual !== 'inicio') guardar('donde', { dia: estado.dia, id: actual, fecha: new Date().toDateString() });
    const nav = $('#barra-nav');
    let enlace = null;
    $$('a', nav).forEach((a) => {
      const si = a.getAttribute('href') === '#' + actual;
      a.classList.toggle('activa', si);
      if (si) { a.setAttribute('aria-current', 'step'); enlace = a; } else a.removeAttribute('aria-current');
    });
    // lleva el paso activo a la vista dentro del menú (sin mover la página)
    if (enlace) nav.scrollTo({ left: enlace.offsetLeft - nav.offsetLeft - nav.clientWidth / 2 + enlace.offsetWidth / 2, behavior: 'smooth' });
  }

  /* ---------------- Navegación y días ---------------- */
  function pintarNav() {
    const nav = $('#barra-nav');
    nav.innerHTML = '';
    activaPrevia = null;
    SECCIONES.forEach(({ id, nombreCorto }, i) => nav.appendChild(el('a', { href: '#' + id }, `<b>${i + 1}</b>${nombreCorto}`)));
    $('#barra-dia span').textContent = `Día ${estado.dia}`;
    $('#btn-empezar-dia span').textContent = `Empezar a rezar el día ${estado.dia}`;
  }

  function pintarVelas() {
    const c = $('#velas');
    c.innerHTML = '';
    for (let d = 1; d <= 9; d++) {
      const b = el('button', { class: 'vela', type: 'button', 'aria-pressed': String(d === estado.dia), 'aria-label': `Día ${d}, ${15 + d} de diciembre${estado.rezados.includes(d) ? ', ya rezado' : ''}` }, `Día ${d}<small>${15 + d} dic.</small>`);
      if (d === estado.dia) b.classList.add('activa');
      if (estado.rezados.includes(d)) b.classList.add('rezada');
      b.addEventListener('click', () => cambiarDia(d));
      c.appendChild(b);
    }
  }

  function cambiarDia(d) {
    detenerTodo();
    pararLectura();
    pararGuiado();
    estado.dia = d;
    const url = new URL(location.href);
    url.searchParams.set('dia', d);
    history.replaceState(null, '', url);
    pintarVelas();
    construir();
    $('#consideracion').scrollIntoView({ behavior: 'smooth' });
  }

  /* ---------------- Controles ---------------- */
  function aplicarEscala() {
    document.documentElement.style.setProperty('--escala', estado.escala);
    guardar('escala', estado.escala);
  }
  function activarSonido() {
    if (M.iniciar()) estado.sonido = true;
  }

  $('#btn-mas').addEventListener('click', () => { estado.escala = Math.min(1.7, +(estado.escala + 0.1).toFixed(2)); aplicarEscala(); });
  $('#btn-menos').addEventListener('click', () => { estado.escala = Math.max(0.8, +(estado.escala - 0.1).toFixed(2)); aplicarEscala(); });
  const bAuto = $('#btn-auto');
  const pintarAuto = () => bAuto.setAttribute('aria-pressed', String(estado.auto));
  bAuto.addEventListener('click', () => { estado.auto = !estado.auto; guardar('auto', estado.auto); pintarAuto(); if (estado.auto) activarSonido(); });
  $('#btn-parar').addEventListener('click', () => { detenerTodo(); pararLectura(); pararGuiado(); });
  $('#rf-cerrar').addEventListener('click', () => { detenerTodo(); });
  $('#rf-pausa').addEventListener('click', () => C.yt.alternarPausa());
  $('#rf-completa').addEventListener('click', verPantallaCompleta);
  $('#rf-siguiente').addEventListener('click', () => { if (C.yt.alSiguiente) C.yt.alSiguiente(); });

  // Compartir la novena (en el celular abre WhatsApp, etc.; en el computador copia el enlace)
  $('#btn-compartir').addEventListener('click', async () => {
    const url = location.origin + location.pathname;
    const datos = { title: 'Novena de Aguinaldos', text: 'Recemos juntos la Novena de Aguinaldos, con los gozos cantados y villancicos:', url };
    try {
      if (navigator.share) { await navigator.share(datos); return; }
      await navigator.clipboard.writeText(url);
      avisar('Enlace copiado. Péguenlo en WhatsApp para invitar a la familia.');
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      avisar('Compartan este enlace: ' + url);
    }
  });
  $('#barra-dia').addEventListener('click', () => $('#portada').scrollIntoView({ behavior: 'smooth' }));

  /* ---------------- Modo televisor ----------------
     Letra de sala, foco grande y control remoto: flechas arriba/abajo pasan
     de bloque en bloque, izquierda/derecha recorren los botones, OK los toca. */
  const ES_TV = /SMART-TV|SmartTV|Tizen|Web0S|webOS|NetCast|BRAVIA|HbbTV|AFT[A-Z]|GoogleTV|Android TV|CrKey|Roku|Viera|AQUOS|PhilipsTV|VIDAA/i.test(navigator.userAgent);
  estado.tv = params.has('tv') ? params.get('tv') !== '0' : leer('tv', ES_TV);
  const bTV = $('#btn-tv');
  function aplicarTV() {
    document.documentElement.classList.toggle('tv', estado.tv);
    bTV.setAttribute('aria-pressed', String(estado.tv));
    guardar('tv', estado.tv);
    $$('.bloque-tv').forEach((x) => x.removeAttribute('tabindex'));
    if (estado.tv) bloquesTV().forEach((x) => x.setAttribute('tabindex', '-1'));
  }
  const bloquesTV = () => $$('#portada, #novena .tarjeta, #novena .estribillo, #novena .reproductor, footer').map((x) => { x.classList.add('bloque-tv'); return x; });
  function pantallaCompleta() {
    const d = document.documentElement;
    const pedir = d.requestFullscreen || d.webkitRequestFullscreen;
    if (pedir && !document.fullscreenElement && !document.webkitFullscreenElement) { try { const p = pedir.call(d); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
  }
  bTV.addEventListener('click', () => {
    estado.tv = !estado.tv;
    aplicarTV();
    if (estado.tv) { pantallaCompleta(); avisar('Modo televisor: usen las flechas del control y OK para tocar.'); }
  });
  const ENFOCABLES = 'button:not([disabled]):not([hidden]), a[href], summary, input';
  const visibleTV = (x) => x.offsetParent !== null || x === document.body;
  function bloqueActual() {
    const b = document.activeElement && document.activeElement.closest('.bloque-tv');
    if (b) return b;
    // el bloque más cercano al centro de la pantalla
    const centro = innerHeight / 2;
    let mejor = null, dist = Infinity;
    bloquesTV().forEach((x) => {
      const r = x.getBoundingClientRect();
      const d = r.top <= centro && r.bottom >= centro ? 0 : Math.min(Math.abs(r.top - centro), Math.abs(r.bottom - centro));
      if (d < dist) { dist = d; mejor = x; }
    });
    return mejor;
  }
  function irABloque(x) {
    if (!x) return;
    x.focus({ preventScroll: true });
    const r = x.getBoundingClientRect();
    const alto = innerHeight - $('#barra').offsetHeight;
    x.scrollIntoView({ behavior: 'smooth', block: r.height > alto * 0.9 ? 'start' : 'center' });
  }
  function moverBloque(dir) {
    const lista = bloquesTV().filter(visibleTV);
    const actual = bloqueActual();
    const r = actual ? actual.getBoundingClientRect() : null;
    const tope = $('#barra').getBoundingClientRect().bottom;
    // un bloque largo (como la consideración) se recorre por partes antes de saltar
    if (r && dir > 0 && r.bottom > innerHeight + 8) { window.scrollBy({ top: innerHeight * 0.7, behavior: 'smooth' }); actual.focus({ preventScroll: true }); return; }
    if (r && dir < 0 && r.top < tope - 8) { window.scrollBy({ top: -innerHeight * 0.7, behavior: 'smooth' }); actual.focus({ preventScroll: true }); return; }
    const i = lista.indexOf(actual);
    irABloque(lista[Math.min(lista.length - 1, Math.max(0, i + dir))]);
  }
  function moverDentro(dir) {
    const b = bloqueActual();
    if (!b) return;
    const items = $$(ENFOCABLES, b).filter(visibleTV);
    if (!items.length) return;
    const i = items.indexOf(document.activeElement);
    const sig = i < 0 ? (dir > 0 ? 0 : items.length - 1) : (i + dir + items.length) % items.length;
    items[sig].focus();
  }
  document.addEventListener('keydown', (e) => {
    if (!estado.tv || e.altKey || e.ctrlKey || e.metaKey) return;
    if (!bv.classList.contains('oculto')) return; // en la bienvenida el foco normal basta
    const k = e.key, cod = e.keyCode;
    const enLista = document.activeElement && document.activeElement.classList.contains('villancico');
    if (k === 'ArrowDown' || k === 'PageDown' || k === 'ArrowUp' || k === 'PageUp') {
      const dir = k === 'ArrowDown' || k === 'PageDown' ? 1 : -1;
      if (enLista) {
        // dentro de la lista de villancicos se baja canción por canción
        const todos = $$('.villancico');
        const j = todos.indexOf(document.activeElement) + dir;
        if (j >= 0 && j < todos.length) { e.preventDefault(); todos[j].focus(); todos[j].scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
      }
      e.preventDefault();
      moverBloque(dir);
    } else if (k === 'ArrowLeft' || k === 'ArrowRight') {
      if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
      e.preventDefault();
      moverDentro(k === 'ArrowRight' ? 1 : -1);
    } else if ((k === 'Enter' || k === ' ') && document.activeElement && document.activeElement.classList.contains('bloque-tv')) {
      // OK sobre un bloque: en el estribillo canta; en los demás entra a su primer botón
      e.preventDefault();
      const b = document.activeElement;
      const boton = b.classList.contains('estribillo') ? $('.btn-cantar', b) : $(ENFOCABLES, b);
      if (boton) { boton.focus(); if (b.classList.contains('estribillo')) boton.click(); }
    } else if (k === 'MediaPlayPause' || k === 'MediaPlay' || cod === 415 || cod === 19) {
      const b = bloqueActual();
      if (algoSonando()) detenerTodo();
      else if (b && b.classList.contains('estribillo')) $('.btn-cantar', b).click();
    } else if (k === 'MediaStop' || cod === 413 || k === 'Escape' || k === 'GoBack' || k === 'BrowserBack' || cod === 10009 || cod === 461) {
      if (algoSonando() || botonLeyendo || estado.guiado) { e.preventDefault(); detenerTodo(); pararLectura(); pararGuiado(); }
    }
  });
  $('#btn-tv-inicio').addEventListener('click', () => {
    estado.tv = true;
    aplicarTV();
    pantallaCompleta();
    $('#btn-empezar').click();
    setTimeout(() => irABloque($('#portada')), 400);
  });

  // progreso de lectura
  window.addEventListener('scroll', () => {
    const h = document.documentElement;
    const p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
    $('#progreso').style.width = (p * 100).toFixed(1) + '%';
    if (!marcoNav) marcoNav = requestAnimationFrame(() => { marcoNav = 0; seccionActiva(); });
  }, { passive: true });
  let marcoNav = 0;

  // bienvenida
  const bv = $('#bienvenida');
  const aviso = $('#aviso-sonido');
  // Saludo cercano según la hora, y cuántas noches faltan
  {
    const h = hoy.getHours();
    const saludo = h < 12 ? 'Buenos días, familia' : h < 19 ? 'Buenas tardes, familia' : 'Buenas noches, familia';
    $('#saludo').textContent = saludo;
    $('#bv-saludo').textContent = saludo;
    let falta = '';
    if (hoy.getMonth() === 11) {
      const d = hoy.getDate();
      if (d < 16) falta = `Faltan ${16 - d} ${16 - d === 1 ? 'día' : 'días'} para empezar la novena`;
      else if (d < 24) falta = `Faltan ${24 - d} ${24 - d === 1 ? 'noche' : 'noches'} para la Nochebuena`;
      else if (d === 24) falta = '¡Hoy es Nochebuena!';
      else if (d === 25) falta = '¡Feliz Navidad!';
    }
    if (falta) $('#cuenta-atras').innerHTML = ico('estrella') + ' ' + falta;
  }
  $('#bv-dia').innerHTML = `Hoy rezamos el día ${estado.dia} <span class="nw">· ${T.consideraciones[estado.dia - 1].fecha}</span>`;
  $('#btn-empezar').addEventListener('click', () => {
    activarSonido();
    prepararYT();
    M.campanita();
    bv.classList.add('oculto');
    revisarSonido();
  });
  $('#btn-probar').addEventListener('click', () => {
    activarSonido();
    M.campanita();
    setTimeout(() => { $('#aviso-titulo').textContent = '¿No escucharon la campanita? Revisen esto:'; aviso.hidden = false; }, 1600);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!aviso.hidden) aviso.hidden = true;
    else if (!bv.classList.contains('oculto')) $('#btn-empezar').click();
  });
  $('#btn-sin-sonido').addEventListener('click', () => {
    estado.auto = false;
    pintarAuto();
    bv.classList.add('oculto');
  });

  /* ---------------- Guirnalda de luces ---------------- */
  function guirnalda() {
    const n = Math.max(10, Math.round(innerWidth / 42)), w = n * 40, colores = ['#ff4d4d', '#ffd23f', '#3ddc84', '#4dabff', '#ff8af0', '#ff9f1c'];
    let svg = `<svg viewBox="0 0 ${w} 46" preserveAspectRatio="none"><path d="M0 6 ` ;
    const pasos = [];
    for (let i = 0; i <= n; i++) {
      const x = (i / n) * w;
      pasos.push(`Q${x - w / n / 2} ${i % 2 ? 26 : 22} ${x} 6`);
    }
    svg += pasos.slice(1).join(' ') + '" stroke="#2b3a2b" stroke-width="2" fill="none"/>';
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n) * w;
      const c = colores[i % colores.length];
      svg += `<g class="bombillo" style="animation-delay:${(i % 3) * 0.53}s"><rect x="${x - 2.5}" y="15" width="5" height="5" fill="#556"/><ellipse cx="${x}" cy="28" rx="5.5" ry="9" fill="${c}"/><ellipse cx="${x}" cy="28" rx="13" ry="16" fill="${c}" opacity=".25"/></g>`;
    }
    svg += '</svg>';
    $('#guirnalda').innerHTML = svg;
  }

  /* ---------------- Cielo estrellado animado ---------------- */
  function cielo() {
    const cv = $('#cielo');
    const cx = cv.getContext('2d');
    const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W, H, estrellas, chispas;
    // en televisores y equipos modestos se dibuja a menor resolución
    // la resolución se recalcula en cada cambio de tamaño o zoom, para que nunca se pixele
    let dpr = 1;
    // la chispa de luz se dibuja una sola vez y luego se copia (mucho más liviano)
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 64;
    {
      const sx = sprite.getContext('2d');
      const g = sx.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, '#fff2b8'); g.addColorStop(.35, 'rgba(255,226,150,.55)'); g.addColorStop(1, 'rgba(255,200,90,0)');
      sx.fillStyle = g; sx.fillRect(0, 0, 64, 64);
    }
    function tam() {
      dpr = Math.min(estado.tv ? 1.25 : 2.5, window.devicePixelRatio || 1);
      W = cv.width = Math.round(innerWidth * dpr);
      H = cv.height = Math.round(innerHeight * dpr);
      estrellas = Array.from({ length: Math.min(320, Math.round((innerWidth * innerHeight) / 5500)) }, () => ({
        x: Math.random() * W, y: Math.random() * H, r: (Math.random() * 1.3 + 0.3) * dpr, f: Math.random() * 6.28, v: 0.6 + Math.random() * 1.6,
      }));
      chispas = Array.from({ length: 26 }, () => nueva(true));
    }
    function nueva(inicio) {
      return { x: Math.random() * W, y: inicio ? Math.random() * H : -10, r: (Math.random() * 2 + 1) * dpr, vy: (0.25 + Math.random() * 0.5) * dpr, vx: (Math.random() - 0.5) * 0.3 * dpr, f: Math.random() * 6.28 };
    }
    let fugaz = null;
    function cuadro(t) {
      cx.clearRect(0, 0, W, H);
      const s = t / 1000;
      for (const e of estrellas) {
        const a = 0.45 + 0.55 * Math.sin(s * e.v + e.f);
        cx.globalAlpha = Math.max(0.1, a);
        cx.fillStyle = '#fff';
        cx.beginPath(); cx.arc(e.x, e.y, e.r, 0, 6.28); cx.fill();
      }
      for (const c of chispas) {
        c.y += c.vy; c.x += c.vx + Math.sin(s + c.f) * 0.2;
        if (c.y > H + 10) Object.assign(c, nueva(false));
        cx.globalAlpha = 0.55 + 0.35 * Math.sin(s * 2 + c.f);
        const t3 = c.r * 6;
        cx.drawImage(sprite, c.x - t3 / 2, c.y - t3 / 2, t3, t3);
      }
      if (!fugaz && Math.random() < 0.003) fugaz = { x: Math.random() * W * 0.7, y: Math.random() * H * 0.3, v: 14 * dpr, vida: 1 };
      if (fugaz) {
        cx.globalAlpha = fugaz.vida;
        cx.strokeStyle = '#fff';
        cx.lineWidth = 2 * dpr;
        cx.beginPath(); cx.moveTo(fugaz.x, fugaz.y); cx.lineTo(fugaz.x - 90 * dpr, fugaz.y - 40 * dpr); cx.stroke();
        fugaz.x += fugaz.v; fugaz.y += fugaz.v * 0.45; fugaz.vida -= 0.025;
        if (fugaz.vida <= 0) fugaz = null;
      }
      cx.globalAlpha = 1;
      if (!reducir && !document.hidden) requestAnimationFrame(cuadro);
      else pausado = true;
    }
    let pausado = false;
    document.addEventListener('visibilitychange', () => { if (!document.hidden && pausado && !reducir) { pausado = false; requestAnimationFrame(cuadro); } });
    tam();
    let rTam;
    addEventListener('resize', () => { clearTimeout(rTam); rTam = setTimeout(tam, 150); });
    requestAnimationFrame(cuadro);
  }

  // Los navegadores móviles pausan el audio: cualquier toque lo reactiva
  ['pointerdown', 'touchend', 'click', 'keydown'].forEach((ev) => document.addEventListener(ev, () => {
    if (estado.sonido) M.iniciar();
  }, { passive: true, capture: true }));
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && estado.sonido && M.ctx && M.ctx.state !== 'running') M.ctx.resume();
  });

  // Aviso cuando el navegador no deja sonar (pestaña silenciada, permisos, etc.)
  function revisarSonido() {
    setTimeout(() => { if (!M.activo) { $('#aviso-titulo').textContent = 'No se está escuchando la música'; aviso.hidden = false; } }, 800);
  }
  $('#aviso-probar').addEventListener('click', () => { activarSonido(); M.campanita(); revisarSonido(); });
  $('#aviso-cerrar').addEventListener('click', () => { aviso.hidden = true; });

  // Mantener la pantalla encendida durante la novena (celulares y tablets)
  let bloqueoPantalla = null;
  async function pantallaEncendida() {
    try {
      if ('wakeLock' in navigator && !bloqueoPantalla && document.visibilityState === 'visible') {
        bloqueoPantalla = await navigator.wakeLock.request('screen');
        bloqueoPantalla.addEventListener('release', () => { bloqueoPantalla = null; });
      }
    } catch (e) { bloqueoPantalla = null; }
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && bv.classList.contains('oculto')) pantallaEncendida(); });
  bv.addEventListener('transitionend', () => pantallaEncendida(), { once: true });

  // Funciona sin internet una vez abierta (útil en fincas o sin señal)
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }

  // El reproductor de YouTube pesa bastante: se carga cuando la página ya se ve,
  // o antes si la familia toca «Empezar» (así está listo al llegar a los gozos)
  addEventListener('load', () => {
    const ocioso = window.requestIdleCallback || ((f) => setTimeout(f, 1200));
    ocioso(() => prepararYT(), { timeout: 3500 });
  });

  /* Si hoy ya habían empezado a rezar, se ofrece seguir donde iban */
  function ofrecerSeguir() {
    const d = leer('donde', null);
    const p = $('#seguir-donde');
    if (!d || d.dia !== estado.dia || d.fecha !== new Date().toDateString()) { p.hidden = true; return; }
    const sec = SECCIONES.find((x) => x.id === d.id);
    if (!sec) { p.hidden = true; return; }
    p.innerHTML = '';
    const a = el('a', { href: '#' + sec.id, class: 'btn-texto' }, `${ico('flecha')} Seguir donde íbamos: ${sec.nombreCorto}`);
    p.appendChild(a);
    p.hidden = false;
  }

  /* ---------------- Arranque ---------------- */
  aplicarEscala();
  pintarAuto();
  aplicarTV();
  guirnalda();
  let anchoPrevio = innerWidth;
  addEventListener('resize', () => { if (Math.abs(innerWidth - anchoPrevio) > 60) { anchoPrevio = innerWidth; guirnalda(); } });
  cielo();
  pintarVelas();
  construir();
  ofrecerSeguir();
})();

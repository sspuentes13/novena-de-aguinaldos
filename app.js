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
    noche: {
      id: 'noche', titulo: 'Noche de paz', sub: 'Villancico tradicional (F. X. Gruber, 1818)', ico: '🌙',
      bpm: 168, compas: 6, estilo: 'seisocho',
      lineas: [
        { t: 'Noche de paz, noche de amor,', n: [['R', 6], ['G4', 3], ['A4', 1], ['G4', 2], ['E4', 6], ['G4', 3], ['A4', 1], ['G4', 2], ['E4', 6]] },
        { t: 'todo duerme en derredor.', n: [['D5', 4], ['D5', 2], ['B4', 6], ['C5', 4], ['C5', 2], ['G4', 6]] },
        { t: 'Entre los astros que esparcen su luz,', n: [['A4', 4], ['A4', 2], ['C5', 3], ['B4', 1], ['A4', 2], ['G4', 3], ['A4', 1], ['G4', 2], ['E4', 6]] },
        { t: 'bella anunciando al Niño Jesús,', n: [['A4', 4], ['A4', 2], ['C5', 3], ['B4', 1], ['A4', 2], ['G4', 3], ['A4', 1], ['G4', 2], ['E4', 6]] },
        { t: 'brilla la estrella de paz,', n: [['D5', 4], ['D5', 2], ['F5', 3], ['D5', 1], ['B4', 2], ['C5', 6], ['E5', 6]] },
        { t: 'brilla la estrella de paz.', n: [['C5', 2], ['G4', 2], ['E4', 2], ['G4', 3], ['F4', 1], ['D4', 2], ['C4', 12]] },
      ],
      acordes: [['C', 6], ['C', 24], ['G', 12], ['C', 12], ['F', 12], ['C', 12], ['F', 12], ['C', 12], ['G', 12], ['C', 12], ['C', 6], ['G7', 6], ['C', 12]],
    },
    navidad: {
      id: 'navidad', titulo: 'Navidad, Navidad', sub: 'Con cascabeles (melodía tradicional)', ico: '🔔',
      bpm: 132, compas: 4, estilo: 'marcha', cascabeles: true,
      lineas: [
        { t: '¡Navidad, Navidad, llegó la Navidad!', n: [['R', 4], ['E5', 1], ['E5', 1], ['E5', 2], ['E5', 1], ['E5', 1], ['E5', 2], ['E5', 1], ['G5', 1], ['C5', 1.5], ['D5', .5], ['E5', 4]] },
        { t: 'Con campanas y alegría vamos a cantar.', n: [['F5', 1], ['F5', 1], ['F5', 1.5], ['F5', .5], ['F5', 1], ['E5', 1], ['E5', 1], ['E5', .5], ['E5', .5], ['E5', 1], ['D5', 1], ['D5', 1], ['E5', 1], ['D5', 2], ['G5', 2]] },
        { t: '¡Navidad, Navidad, ya nació Jesús!', n: [['E5', 1], ['E5', 1], ['E5', 2], ['E5', 1], ['E5', 1], ['E5', 2], ['E5', 1], ['G5', 1], ['C5', 1.5], ['D5', .5], ['E5', 4]] },
        { t: 'En Belén está el Niño lleno de amor y luz.', n: [['F5', 1], ['F5', 1], ['F5', 1], ['F5', 1], ['F5', 1], ['E5', 1], ['E5', 1], ['E5', .5], ['E5', .5], ['G5', 1], ['G5', 1], ['F5', 1], ['D5', 1], ['C5', 4]] },
      ],
      acordes: [['G7', 4], ['C', 16], ['F', 4], ['C', 4], ['D7', 4], ['G', 4], ['C', 16], ['F', 4], ['C', 4], ['G7', 4], ['C', 4]],
    },
    deseamos: {
      id: 'deseamos', titulo: 'Te deseamos feliz Navidad', sub: 'Villancico tradicional', ico: '🎄',
      bpm: 138, compas: 3, estilo: 'vals',
      lineas: [
        { t: 'Te deseamos feliz Navidad,', n: [['R', 5], ['G4', 1], ['C5', 1], ['C5', .5], ['D5', .5], ['C5', .5], ['B4', .5], ['A4', 1], ['A4', 1]] },
        { t: 'te deseamos feliz Navidad,', n: [['A4', 1], ['D5', 1], ['D5', .5], ['E5', .5], ['D5', .5], ['C5', .5], ['B4', 1], ['G4', 1]] },
        { t: 'te deseamos feliz Navidad', n: [['G4', 1], ['E5', 1], ['E5', .5], ['F5', .5], ['E5', .5], ['D5', .5], ['C5', 1], ['A4', 1]] },
        { t: '¡y un próspero Año Nuevo!', n: [['G4', .5], ['G4', .5], ['A4', 1], ['D5', 1], ['B4', 1], ['C5', 3]] },
      ],
      acordes: [['G7', 3], ['C', 3], ['C', 3], ['F', 3], ['D7', 3], ['G', 3], ['E7', 3], ['Am', 3], ['F', 1], ['G7', 2], ['C', 3]],
    },
  };
  const LISTA_VILLANCICOS = ['dulce', 'noche', 'navidad', 'deseamos'];

  const ENLACES = [
    ['Tutaina', 'tutaina villancico colombiano'],
    ['Los peces en el río', 'los peces en el rio villancico'],
    ['Mi burrito sabanero', 'mi burrito sabanero'],
    ['El tamborilero', 'el tamborilero villancico'],
    ['Campana sobre campana', 'campana sobre campana villancico'],
    ['A la nanita nana', 'a la nanita nana villancico'],
    ['Ven a nuestras almas (cantado)', 'dulce jesus mio ven a nuestras almas gozos novena'],
    ['Noche de paz', 'noche de paz villancico'],
    ['Pastores venid', 'pastores venid villancico'],
    ['Antón tiruriru', 'anton tiruliru villancico'],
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
  };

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
    if (botonLeyendo) { botonLeyendo.classList.remove('leyendo'); botonLeyendo.textContent = '🔊 Leer en voz alta'; botonLeyendo = null; }
  }
  function leerEnVoz(texto, boton) {
    if (!('speechSynthesis' in window)) { alert('Su navegador no permite lectura en voz alta.'); return; }
    const mismo = botonLeyendo === boton;
    pararLectura();
    if (mismo) return;
    M.detener();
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
    boton.textContent = '⏸ Detener lectura';
  }
  function botonLeer(obtenerTexto) {
    const b = el('button', { class: 'btn', type: 'button' }, '🔊 Leer en voz alta');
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
        ok.textContent = n === cantidad ? '✓ ¡Completado!' : '';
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
  function crearEstribillo(indice) {
    const caja = el('div', { class: 'estribillo revelar', 'data-estribillo': indice });
    const k = crearKaraoke(CANCIONES.dulce);
    caja.appendChild(k);
    const b = el('button', { class: 'btn', type: 'button' }, '🎵 Cantar');
    b.addEventListener('click', () => {
      if (estribilloActivo === caja && M.sonando) { M.detener(); return; }
      activarSonido();
      cantarEstribillo(caja);
    });
    caja.appendChild(b);
    return caja;
  }
  function cantarEstribillo(caja) {
    const b = $('button', caja);
    const k = $('.karaoke', caja);
    if (estribilloActivo && estribilloActivo !== caja) {
      estribilloActivo.classList.remove('sonando');
      $('button', estribilloActivo).textContent = '🎵 Cantar';
    }
    estribilloActivo = caja;
    caja.dataset.cantado = '1';
    caja.classList.add('sonando');
    b.textContent = '⏹ Detener';
    return tocarConKaraoke(CANCIONES.dulce, k, () => {
      caja.classList.remove('sonando');
      b.textContent = '🎵 Cantar otra vez';
      if (estribilloActivo === caja) estribilloActivo = null;
    });
  }

  /* ---------------- Construcción de la novena ---------------- */
  const SECCIONES = [];
  function seccion(id, nombreCorto, num, titulo) {
    const s = el('section', { class: 'seccion', id });
    s.appendChild(el('h2', {}, `<span class="num">${num}</span>${titulo}`));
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
      t.innerHTML = `<p class="indicacion">Todos de pie o de rodillas frente al pesebre.</p>
        <p>${T.senal}</p>
        <h3>Acto de contrición</h3>
        <p class="indicacion">Opcional: muchas familias lo rezan antes de empezar.</p>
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
      if (estado.dia < 9) acc.appendChild(el('button', { class: 'btn', type: 'button', onclick: () => cambiarDia(estado.dia + 1) }, 'Ver día siguiente →'));
      t.appendChild(acc);
      s.appendChild(t);
      main.appendChild(s);
    }

    // 6. Gozos
    {
      const s = seccion('gozos', 'Gozos', 'Paso 5', 'Gozos · Aspiraciones para la venida del Niño Dios');
      const intro = el('div', { class: 'tarjeta revelar' });
      intro.innerHTML = `<p class="indicacion">Una persona lee cada gozo y todos responden cantando el estribillo «Dulce Jesús mío». Con <b>🎵 Auto</b> activado, el canto suena solo al llegar a cada estribillo.</p>`;
      const acc = el('div', { class: 'acciones' });
      const bGuiado = el('button', { class: 'btn lleno', type: 'button', id: 'btn-guiado' }, '▶ Rezar los gozos de forma guiada');
      bGuiado.addEventListener('click', () => (estado.guiado ? pararGuiado() : gozosGuiados()));
      acc.appendChild(bGuiado);
      intro.appendChild(acc);
      s.appendChild(intro);

      s.appendChild(crearEstribillo(0));
      T.gozos.forEach((g, i) => {
        const t = el('div', { class: 'tarjeta gozo revelar', 'data-gozo': i });
        t.innerHTML = `<span class="gozo-num">${i === T.gozos.length - 1 ? 'GOZO FINAL' : 'GOZO ' + (i + 1)}</span>` + g.map((v) => `<p class="verso">${v}</p>`).join('');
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
      const bRezado = el('button', { class: 'btn oro', type: 'button' }, `✓ Terminamos el día ${estado.dia}`);
      bRezado.addEventListener('click', () => {
        if (!estado.rezados.includes(estado.dia)) estado.rezados.push(estado.dia);
        guardar('rezados', estado.rezados);
        pintarVelas();
        bRezado.textContent = '✓ ¡Día rezado! Ahora, ¡a cantar villancicos!';
        if (estado.sonido) M.campanita();
        setTimeout(() => $('#villancicos').scrollIntoView({ behavior: 'smooth' }), 900);
      });
      acc.appendChild(bRezado);
      t.appendChild(acc);
      s.appendChild(t);
      main.appendChild(s);
    }

    // 8. Villancicos
    {
      const s = seccion('villancicos', 'Villancicos', 'Para terminar', 'Villancicos');
      const rep = el('div', { class: 'reproductor revelar' });
      const escenario = el('div', { class: 'escenario' }, '<div class="vacio">Escoja un villancico para cantar con la letra en pantalla 🎶</div>');
      rep.appendChild(escenario);
      const lista = el('div', { class: 'lista-villancicos' });
      const botones = {};
      let enLista = false;

      function tocarVillancico(id) {
        activarSonido();
        const c = CANCIONES[id];
        escenario.innerHTML = '';
        const caja = el('div');
        caja.appendChild(el('div', { class: 'k-titulo' }, c.titulo));
        const k = crearKaraoke(c);
        caja.appendChild(k);
        escenario.appendChild(caja);
        Object.values(botones).forEach((b) => b.classList.remove('sonando'));
        botones[id].classList.add('sonando');
        return tocarConKaraoke(c, k, () => botones[id].classList.remove('sonando'));
      }

      LISTA_VILLANCICOS.forEach((id) => {
        const c = CANCIONES[id];
        const b = el('button', { class: 'villancico', type: 'button' }, `<span class="ico">${c.ico}</span><span>${c.titulo}<small>${c.sub}</small></span>`);
        b.addEventListener('click', () => {
          enLista = false;
          if (b.classList.contains('sonando')) { M.detener(); return; }
          tocarVillancico(id);
        });
        botones[id] = b;
        lista.appendChild(b);
      });
      rep.appendChild(lista);

      const fila = el('div', { class: 'fila-botones' });
      const bTodos = el('button', { class: 'btn oro', type: 'button' }, '▶ Tocar todos seguidos');
      bTodos.addEventListener('click', async () => {
        enLista = true;
        for (const id of LISTA_VILLANCICOS) {
          if (!enLista) break;
          const completo = await tocarVillancico(id);
          if (!completo) break;
          await new Promise((r) => setTimeout(r, 900));
        }
        enLista = false;
      });
      const bParar = el('button', { class: 'btn', type: 'button' }, '⏹ Detener');
      bParar.addEventListener('click', () => { enLista = false; M.detener(); });
      fila.appendChild(bTodos);
      fila.appendChild(bParar);
      rep.appendChild(fila);

      const vol = el('label', { class: 'volumen' }, '🔈 <input type="range" min="0" max="1" step="0.05" aria-label="Volumen"> 🔊');
      const rango = $('input', vol);
      rango.value = leer('volumen', 0.85);
      M.setVolumen(Number(rango.value));
      rango.addEventListener('input', () => { M.setVolumen(Number(rango.value)); guardar('volumen', Number(rango.value)); });
      rep.appendChild(vol);
      s.appendChild(rep);

      const t = el('div', { class: 'tarjeta revelar' });
      t.innerHTML = '<h3>Más villancicos colombianos</h3><p>Abra la versión cantada en YouTube (se abre en otra pestaña):</p>';
      const enl = el('div', { class: 'enlaces' });
      ENLACES.forEach(([nombre, q]) => {
        enl.appendChild(el('a', { href: 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q), target: '_blank', rel: 'noopener' }, '▶ ' + nombre));
      });
      t.appendChild(enl);
      s.appendChild(t);

      const fin = el('div', { class: 'tarjeta fin revelar' });
      fin.innerHTML = `<p>${T.senalFinal}</p>`;
      if (estado.dia < 9) fin.appendChild(el('button', { class: 'btn lleno', type: 'button', onclick: () => cambiarDia(estado.dia + 1) }, `Ir al día ${estado.dia + 1} →`));
      fin.appendChild(el('button', { class: 'btn', type: 'button', onclick: () => window.scrollTo({ top: 0, behavior: 'smooth' }) }, '↑ Volver arriba'));
      s.appendChild(fin);
      main.appendChild(s);
    }

    pintarNav();
    observar();
  }

  /* ---------------- Gozos guiados ---------------- */
  const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
  async function gozosGuiados() {
    activarSonido();
    estado.guiado = true;
    const b = $('#btn-guiado');
    b.textContent = '⏹ Detener modo guiado';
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
        g.classList.add('leyendo');
        const largo = textoPlano(g.innerHTML).length;
        // tiempo de lectura pausada en voz alta
        await esperar(Math.max(7000, largo * 85));
        g.classList.remove('leyendo');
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
  function pararGuiado(detenerMusica = true) {
    const fueGuiado = estado.guiado;
    estado.guiado = false;
    $$('.gozo.leyendo').forEach((g) => g.classList.remove('leyendo'));
    const b = $('#btn-guiado');
    if (b) b.textContent = '▶ Rezar los gozos de forma guiada';
    if (detenerMusica && fueGuiado && M.sonando) M.detener();
  }

  /* ---------------- Observadores (scroll) ---------------- */
  let obsRevelar, obsEstribillo, obsSecciones;
  function observar() {
    [obsRevelar, obsEstribillo, obsSecciones].forEach((o) => o && o.disconnect());
    obsRevelar = new IntersectionObserver((ents) => {
      ents.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('visible'); obsRevelar.unobserve(e.target); } });
    }, { threshold: 0.08 });
    $$('.revelar').forEach((x) => obsRevelar.observe(x));

    // canto automático después de cada gozo
    obsEstribillo = new IntersectionObserver((ents) => {
      ents.forEach((e) => {
        const caja = e.target;
        clearTimeout(caja._espera);
        if (!e.isIntersecting || e.intersectionRatio < 0.6) return;
        // espera a que la persona se detenga en el estribillo (evita que suene al pasar de largo)
        caja._espera = setTimeout(() => {
          if (!estado.auto || !estado.sonido || estado.guiado || M.sonando || botonLeyendo) return;
          if (caja.dataset.cantado === '1') return;
          cantarEstribillo(caja);
        }, 900);
      });
    }, { threshold: [0, 0.6] });
    $$('.estribillo').forEach((x) => obsEstribillo.observe(x));

    obsSecciones = new IntersectionObserver((ents) => {
      ents.forEach((e) => {
        if (e.isIntersecting) $$('#barra-nav a').forEach((a) => a.classList.toggle('activa', a.getAttribute('href') === '#' + e.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('.seccion').forEach((x) => obsSecciones.observe(x));
  }

  /* ---------------- Navegación y días ---------------- */
  function pintarNav() {
    const nav = $('#barra-nav');
    nav.innerHTML = '';
    SECCIONES.forEach(({ id, nombreCorto }) => nav.appendChild(el('a', { href: '#' + id }, nombreCorto)));
    $('#barra-dia').textContent = `Día ${estado.dia} ▾`;
  }

  function pintarVelas() {
    const c = $('#velas');
    c.innerHTML = '';
    for (let d = 1; d <= 9; d++) {
      const b = el('button', { class: 'vela', type: 'button', 'aria-pressed': String(d === estado.dia) }, `Día ${d}<small>${15 + d} dic</small>`);
      if (d === estado.dia) b.classList.add('activa');
      if (estado.rezados.includes(d)) b.classList.add('rezada');
      b.addEventListener('click', () => cambiarDia(d));
      c.appendChild(b);
    }
  }

  function cambiarDia(d) {
    M.detener();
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
  $('#btn-parar').addEventListener('click', () => { M.detener(); pararLectura(); pararGuiado(); });
  $('#barra-dia').addEventListener('click', () => $('#portada').scrollIntoView({ behavior: 'smooth' }));

  // progreso de lectura
  window.addEventListener('scroll', () => {
    const h = document.documentElement;
    const p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
    $('#progreso').style.width = (p * 100).toFixed(1) + '%';
  }, { passive: true });

  // bienvenida
  const bv = $('#bienvenida');
  const aviso = $('#aviso-sonido');
  $('#bv-dia').textContent = `Hoy: Día ${estado.dia} · ${T.consideraciones[estado.dia - 1].fecha}`;
  $('#btn-empezar').addEventListener('click', () => {
    activarSonido();
    M.campanita();
    bv.classList.add('oculto');
    revisarSonido();
  });
  $('#btn-probar').addEventListener('click', () => {
    activarSonido();
    M.campanita();
    setTimeout(() => { $('#aviso-titulo').textContent = '🔔 ¿No escuchó la campanita? Revise esto:'; aviso.hidden = false; }, 1600);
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
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    function tam() {
      W = cv.width = innerWidth * dpr;
      H = cv.height = innerHeight * dpr;
      estrellas = Array.from({ length: Math.round((innerWidth * innerHeight) / 5500) }, () => ({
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
        const g = cx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.r * 3);
        g.addColorStop(0, '#fff2b8'); g.addColorStop(1, 'rgba(255,200,90,0)');
        cx.fillStyle = g;
        cx.beginPath(); cx.arc(c.x, c.y, c.r * 3, 0, 6.28); cx.fill();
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
      if (!reducir) requestAnimationFrame(cuadro);
    }
    tam();
    addEventListener('resize', tam);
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
    setTimeout(() => { if (!M.activo) { $('#aviso-titulo').textContent = '🔇 No se está escuchando la música.'; aviso.hidden = false; } }, 800);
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

  /* ---------------- Arranque ---------------- */
  aplicarEscala();
  pintarAuto();
  guirnalda();
  let anchoPrevio = innerWidth;
  addEventListener('resize', () => { if (Math.abs(innerWidth - anchoPrevio) > 60) { anchoPrevio = innerWidth; guirnalda(); } });
  cielo();
  pintarVelas();
  construir();
})();

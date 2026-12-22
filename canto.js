/* =========================================================
   Canto con voz real
   - Grabaciones cantadas (reproductor oficial de YouTube)
   - Grabación de la propia familia (micrófono, guardada en el equipo)
   ========================================================= */
(function () {
  'use strict';

  /* ---------------- Reproductor de YouTube ---------------- */
  const YT_ESTADO = { TERMINADO: 0, SONANDO: 1, PAUSA: 2, CARGANDO: 3, LISTO: 5 };

  class ReproductorYT {
    constructor() {
      this.player = null;
      this.listo = false;
      this.fallo = false;
      this._esperando = [];
      this._actual = null; // { resolver, id }
      this.caja = null;
    }

    // Carga la API una sola vez; resuelve true si quedó lista
    preparar(idInicial) {
      if (this._promesa) return this._promesa;
      this._promesa = new Promise((resolver) => {
        const caja = document.getElementById('reproductor-flotante');
        this.caja = caja;
        const fin = (ok) => { if (!ok) this.fallo = true; resolver(ok); };
        const tiempo = setTimeout(() => fin(false), 12000); // sin internet
        const crear = () => {
          try {
            this.player = new YT.Player('yt-player', {
              width: '100%',
              height: '100%',
              videoId: idInicial,
              host: 'https://www.youtube-nocookie.com',
              playerVars: { playsinline: 1, rel: 0, modestbranding: 1, controls: 1, fs: 1 },
              events: {
                onReady: () => { clearTimeout(tiempo); this.listo = true; fin(true); },
                onStateChange: (e) => this._cambio(e.data),
                onError: () => this._terminar(false, true),
              },
            });
          } catch (e) { clearTimeout(tiempo); fin(false); }
        };
        if (window.YT && window.YT.Player) crear();
        else {
          const previo = window.onYouTubeIframeAPIReady;
          window.onYouTubeIframeAPIReady = () => { previo && previo(); crear(); };
          const s = document.createElement('script');
          s.src = 'https://www.youtube.com/iframe_api';
          s.onerror = () => { clearTimeout(tiempo); fin(false); };
          document.head.appendChild(s);
        }
      });
      return this._promesa;
    }

    _cambio(estado) {
      const a = this._actual;
      // Nadie pidió sonar (p. ej. se tocó el video después del corte): se calla
      if (!a) {
        if (estado === YT_ESTADO.SONANDO) { try { this.player.pauseVideo(); } catch (e) {} }
        return;
      }
      if (estado === YT_ESTADO.SONANDO) {
        this._empezo(a);
        // reanudó (desde nuestro botón o desde el propio video): se vuelve a armar el corte
        if (a.pausado) { a.pausado = false; this._armarTope(a); this._pintarPausa(); }
      }
      if (estado === YT_ESTADO.PAUSA && a.empezo && !a.pausado) {
        a.pausado = true;
        clearTimeout(a.tope);
        a.tope = null;
        this._pintarPausa();
      }
      if (estado === YT_ESTADO.TERMINADO) this._terminar(true);
    }

    _armarTope(a, desde) {
      clearTimeout(a.tope);
      a.tope = null;
      if (a.fin == null || !a.empezo) return;
      let t = desde;
      if (t == null) { try { t = this.player.getCurrentTime() || a.inicio; } catch (e) { t = a.inicio; } }
      if (t > a.fin) t = a.inicio;
      const ms = (a.fin - Math.max(a.inicio, t)) * 1000 + 900;
      a.tope = setTimeout(() => { if (this._actual === a) this._terminar(true); }, Math.max(1500, ms));
    }

    /* Controles propios del reproductor: pausa, siguiente y tiempo */
    pausar() {
      const a = this._actual;
      if (!a || a.pausado) return;
      a.pausado = true;
      clearTimeout(a.tope);
      a.tope = null;
      try { this.player.pauseVideo(); } catch (e) {}
      this._pintarPausa();
    }
    continuar() {
      const a = this._actual;
      if (!a || !a.pausado) return;
      try { this.player.playVideo(); } catch (e) {}
    }
    alternarPausa() {
      if (this._actual && this._actual.pausado) this.continuar(); else this.pausar();
    }
    get pausado() {
      return !!(this._actual && this._actual.pausado);
    }
    // Pasa a lo siguiente (cuenta como terminado, para que la lista siga)
    saltar() {
      if (!this._actual) return;
      try { this.player.pauseVideo(); } catch (e) {}
      this._terminar(true);
    }
    _pintarPausa() {
      const b = this.caja && this.caja.querySelector('#rf-pausa');
      if (!b) return;
      const p = this.pausado;
      b.innerHTML = `<svg class="i" aria-hidden="true"><use href="#i-${p ? 'play' : 'pausa'}"/></svg>`;
      b.setAttribute('aria-label', p ? 'Continuar' : 'Pausar');
      b.title = p ? 'Continuar' : 'Pausar';
      this.caja.classList.toggle('en-pausa', p);
      this.alCambiar && this.alCambiar();
    }
    _pintarTiempo(t, ini, total) {
      if (!this.caja) return;
      const fmt = (x) => { x = Math.max(0, Math.round(x)); return Math.floor(x / 60) + ':' + String(x % 60).padStart(2, '0'); };
      const dur = Math.max(0.1, total - ini);
      const p = Math.min(1, Math.max(0, (t - ini) / dur));
      this.caja.querySelector('.rf-linea span').style.width = (p * 100).toFixed(2) + '%';
      this.caja.querySelector('.rf-actual').textContent = fmt(t - ini);
      this.caja.querySelector('.rf-total').textContent = fmt(dur);
      this.ultimoTiempo = { actual: t - ini, total: dur, p };
    }

    // El fragmento ya está sonando: se arma el corte por reloj, como seguro extra
    _empezo(a) {
      if (a.empezo) return;
      a.empezo = true;
      this.caja.classList.remove('tocar-aqui');
      if (a.fin == null) return;
      let t = a.inicio;
      try { t = this.player.getCurrentTime() || a.inicio; } catch (e) {}
      if (t < a.inicio - 0.6 || t > a.fin) { try { this.player.seekTo(a.inicio, true); } catch (e) {} t = a.inicio; }
      this._armarTope(a, t);
    }

    _terminar(completo, error) {
      const a = this._actual;
      if (!a) return;
      this._actual = null;
      clearTimeout(a.vigilante);
      clearTimeout(a.limite);
      clearTimeout(a.tope);
      clearInterval(a.reloj);
      if (a.fin != null) { try { this.player.pauseVideo(); } catch (e) {} }
      this.ocultar();
      a.resolver(completo ? 'completo' : error ? 'error' : 'detenido');
    }

    mostrar(titulo, sub) {
      this.caja.hidden = false;
      this.caja.querySelector('.rf-titulo').textContent = titulo || '';
      this.caja.querySelector('.rf-sub').textContent = sub || '';
      const sig = this.caja.querySelector('#rf-siguiente');
      if (sig) sig.hidden = !this.alSiguiente;
      this._pintarTiempo(0, 0, 0);
      this._pintarPausa();
      requestAnimationFrame(() => this.caja.classList.add('visible'));
      document.body.classList.add('con-reproductor');
    }

    ocultar() {
      this.caja.classList.remove('visible', 'tocar-aqui');
      document.body.classList.remove('con-reproductor');
      // si estaba en pantalla completa y no sigue otra canción, se vuelve a la página
      clearTimeout(this._salirCompleta);
      this._salirCompleta = setTimeout(() => { if (!this._actual && this.enPantallaCompleta) this.pantallaCompleta(); }, 1500);
    }

    get sonando() {
      return !!this._actual;
    }

    get enPantallaCompleta() {
      const f = document.fullscreenElement || document.webkitFullscreenElement;
      return !!(f && this.caja && this.caja.contains(f));
    }
    /* Pantalla completa del video (entra o sale). Devuelve false si el navegador
       no lo permite (iPhone): ahí se usa el botón propio del video. */
    pantallaCompleta() {
      if (this.enPantallaCompleta) {
        const salir = document.exitFullscreen || document.webkitExitFullscreen;
        try { const p = salir.call(document); if (p && p.catch) p.catch(() => {}); } catch (e) {}
        return true;
      }
      const v = this.caja.querySelector('.rf-video');
      const pedir = v.requestFullscreen || v.webkitRequestFullscreen;
      if (!pedir) return false;
      try {
        const p = pedir.call(v);
        // si el navegador lo niega, se avisa para usar el botón propio del video
        if (p && p.catch) p.catch(() => { this.alFalloCompleta && this.alFalloCompleta(); });
      } catch (e) { return false; }
      return true;
    }

    /**
     * Reproduce un video. Debe llamarse dentro del toque del usuario la
     * primera vez (exigencia de iPhone/Android).
     * Con `inicio` y `fin` (segundos) suena solo ese fragmento, con un
     * desvanecido suave al final. `alProgreso(0..1, segundo)` informa el avance y el segundo exacto del video.
     * Resuelve: 'completo' | 'detenido' | 'error'
     */
    reproducir(id, titulo, { inicio = 0, fin = null, alProgreso = null, sub = '' } = {}) {
      this.detener();
      return new Promise((resolver) => {
        if (!this.listo) { resolver('error'); return; }
        const a = { resolver, id, empezo: false, pausado: false, inicio, fin, previo: null };
        this._actual = a;
        this.mostrar(titulo, sub);
        try {
          this.player.unMute();
          this.player.setVolume(100);
          const carga = { videoId: id, startSeconds: inicio };
          if (fin != null) carga.endSeconds = fin + 0.4;
          this.player.loadVideoById(carga);
          this.player.playVideo();
        } catch (e) { this._terminar(false, true); return; }
        // Vigila el tiempo: avance, desvanecido y corte exacto del fragmento.
        // Tres seguros para que nunca suene la canción completa:
        //  1) endSeconds de YouTube, 2) este reloj que mira el segundo del video,
        //  3) un temporizador propio que corta aunque el video no avise nada.
        const DESVANECER = 1.2;
        a.reloj = setInterval(() => {
          if (this._actual !== a) return;
          let t;
          try { t = this.player.getCurrentTime(); } catch (e) { return; }
          if (typeof t !== 'number' || isNaN(t)) return;
          // algunos celulares no avisan que empezó: se nota porque el tiempo avanza
          if (!a.empezo && a.previo != null && t > a.previo + 0.05) this._empezo(a);
          a.previo = t;
          // (justo al cargar, el video puede reportar el segundo del anterior: solo se corta ya empezado)
          if (!a.empezo) return;
          if (fin != null && t >= fin) { this._terminar(true); return; }
          let total = fin;
          if (total == null) { try { total = this.player.getDuration(); } catch (e) {} }
          if (total > inicio) this._pintarTiempo(t, inicio, total);
          if (alProgreso && total > inicio) alProgreso(Math.min(1, Math.max(0, (t - inicio) / (total - inicio))), t);
          if (fin == null) return;
          const resta = fin - t;
          try { this.player.setVolume(resta < DESVANECER ? Math.max(0, Math.round(100 * resta / DESVANECER)) : 100); } catch (e) {}
        }, 80);
        // Si el navegador bloqueó el inicio automático, se pide tocar el video
        a.vigilante = setTimeout(() => {
          if (this._actual === a && !a.empezo) this.caja.classList.add('tocar-aqui');
        }, 2500);
        // límite de seguridad (por si el video no avisa que terminó)
        a.limite = setTimeout(() => { if (this._actual === a && !a.empezo) this._terminar(false, true); }, 60000);
      });
    }

    detener() {
      if (!this._actual) return;
      try { this.player.pauseVideo(); } catch (e) {}
      this._terminar(false);
    }
  }

  /* ---------------- Grabación de la familia ---------------- */
  const BD = 'novena-canto', ALMACEN = 'grabaciones', CLAVE = 'estribillo';
  function abrirBD() {
    return new Promise((ok, mal) => {
      const r = indexedDB.open(BD, 1);
      r.onupgradeneeded = () => r.result.createObjectStore(ALMACEN);
      r.onsuccess = () => ok(r.result);
      r.onerror = () => mal(r.error);
    });
  }
  async function bdHacer(modo, fn) {
    const db = await abrirBD();
    return new Promise((ok, mal) => {
      const tx = db.transaction(ALMACEN, modo);
      const req = fn(tx.objectStore(ALMACEN));
      tx.oncomplete = () => ok(req && req.result);
      tx.onerror = () => mal(tx.error);
    });
  }

  class GrabacionFamilia {
    constructor() {
      this.audio = new Audio();
      this.audio.setAttribute('playsinline', '');
      this.blob = null;
      this.url = null;
      this.grabador = null;
      this._actual = null;
      this.audio.addEventListener('ended', () => this._terminar('completo'));
      this.audio.addEventListener('error', () => this._terminar('error'));
    }

    get disponible() {
      return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
    }
    get existe() {
      return !!this.blob;
    }

    async cargar() {
      try {
        const b = await bdHacer('readonly', (s) => s.get(CLAVE));
        if (b) this._usar(b);
      } catch (e) {}
      return this.existe;
    }

    _usar(blob) {
      this.blob = blob;
      if (this.url) URL.revokeObjectURL(this.url);
      this.url = URL.createObjectURL(blob);
      this.audio.src = this.url;
    }

    async grabar(alNivel) {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true } });
      const tipos = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg'];
      const tipo = tipos.find((t) => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || '';
      const rec = new MediaRecorder(stream, tipo ? { mimeType: tipo } : undefined);
      const trozos = [];
      rec.ondataavailable = (e) => e.data && e.data.size && trozos.push(e.data);
      // medidor de volumen para que la persona vea que sí está grabando
      let ctx, raf;
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        const an = ctx.createAnalyser();
        an.fftSize = 512;
        ctx.createMediaStreamSource(stream).connect(an);
        const datos = new Uint8Array(an.fftSize);
        const medir = () => {
          an.getByteTimeDomainData(datos);
          let max = 0;
          for (const v of datos) max = Math.max(max, Math.abs(v - 128));
          alNivel && alNivel(max / 128);
          raf = requestAnimationFrame(medir);
        };
        medir();
      } catch (e) {}
      this.grabador = { rec, stream, ctx, raf: () => raf, trozos, tipo: rec.mimeType || tipo || 'audio/webm' };
      rec.start();
      return true;
    }

    async terminarGrabacion() {
      const g = this.grabador;
      if (!g) return false;
      this.grabador = null;
      await new Promise((ok) => { g.rec.onstop = ok; g.rec.stop(); });
      g.stream.getTracks().forEach((t) => t.stop());
      cancelAnimationFrame(g.raf());
      try { g.ctx && g.ctx.close(); } catch (e) {}
      const blob = new Blob(g.trozos, { type: g.tipo });
      if (blob.size < 2000) return false;
      this._usar(blob);
      try { await bdHacer('readwrite', (s) => s.put(blob, CLAVE)); } catch (e) {}
      return true;
    }

    cancelarGrabacion() {
      const g = this.grabador;
      if (!g) return;
      this.grabador = null;
      try { g.rec.stop(); } catch (e) {}
      g.stream.getTracks().forEach((t) => t.stop());
      cancelAnimationFrame(g.raf());
      try { g.ctx && g.ctx.close(); } catch (e) {}
    }

    async borrar() {
      this.detener();
      this.blob = null;
      if (this.url) URL.revokeObjectURL(this.url);
      this.url = null;
      this.audio.removeAttribute('src');
      try { await bdHacer('readwrite', (s) => s.delete(CLAVE)); } catch (e) {}
    }

    get sonando() {
      return !!this._actual;
    }

    reproducir() {
      this.detener();
      return new Promise((resolver) => {
        if (!this.blob) { resolver('error'); return; }
        this._actual = { resolver };
        this.audio.currentTime = 0;
        const p = this.audio.play();
        if (p && p.catch) p.catch(() => this._terminar('error'));
      });
    }

    _terminar(estado) {
      const a = this._actual;
      if (!a) return;
      this._actual = null;
      a.resolver(estado);
    }

    detener() {
      if (!this._actual) return;
      try { this.audio.pause(); } catch (e) {}
      this._terminar('detenido');
    }
  }

  window.Canto = { yt: new ReproductorYT(), familia: new GrabacionFamilia() };
})();

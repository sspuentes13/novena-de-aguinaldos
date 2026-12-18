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
              playerVars: { playsinline: 1, rel: 0, modestbranding: 1, controls: 1, fs: 0 },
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
      if (!this._actual) return;
      if (estado === YT_ESTADO.SONANDO) {
        this._actual.empezo = true;
        this.caja.classList.remove('tocar-aqui');
      }
      if (estado === YT_ESTADO.TERMINADO) this._terminar(true);
    }

    _terminar(completo, error) {
      const a = this._actual;
      if (!a) return;
      this._actual = null;
      clearTimeout(a.vigilante);
      clearTimeout(a.limite);
      clearInterval(a.reloj);
      if (a.fin != null) { try { this.player.pauseVideo(); } catch (e) {} }
      this.ocultar();
      a.resolver(completo ? 'completo' : error ? 'error' : 'detenido');
    }

    mostrar(titulo) {
      this.caja.hidden = false;
      this.caja.querySelector('.rf-titulo').textContent = titulo || '';
      requestAnimationFrame(() => this.caja.classList.add('visible'));
    }

    ocultar() {
      this.caja.classList.remove('visible', 'tocar-aqui');
    }

    get sonando() {
      return !!this._actual;
    }

    /**
     * Reproduce un video. Debe llamarse dentro del toque del usuario la
     * primera vez (exigencia de iPhone/Android).
     * Con `inicio` y `fin` (segundos) suena solo ese fragmento, con un
     * desvanecido suave al final. `alProgreso(0..1)` informa el avance.
     * Resuelve: 'completo' | 'detenido' | 'error'
     */
    reproducir(id, titulo, { inicio = 0, fin = null, alProgreso = null } = {}) {
      this.detener();
      return new Promise((resolver) => {
        if (!this.listo) { resolver('error'); return; }
        const a = { resolver, id, empezo: false, fin };
        this._actual = a;
        this.mostrar(titulo);
        try {
          this.player.unMute();
          this.player.setVolume(100);
          const carga = { videoId: id, startSeconds: inicio };
          if (fin != null) carga.endSeconds = fin + 0.4;
          this.player.loadVideoById(carga);
          this.player.playVideo();
        } catch (e) { this._terminar(false, true); return; }
        // Vigila el tiempo: avance, desvanecido y corte exacto del fragmento
        const DESVANECER = 1.2;
        a.reloj = setInterval(() => {
          if (this._actual !== a || !a.empezo) return;
          let t = 0, total = fin;
          try { t = this.player.getCurrentTime(); if (total == null) total = this.player.getDuration(); } catch (e) { return; }
          if (alProgreso && total > inicio) alProgreso(Math.min(1, Math.max(0, (t - inicio) / (total - inicio))));
          if (fin == null) return;
          const resta = fin - t;
          if (resta <= 0) { this._terminar(true); return; }
          try { this.player.setVolume(resta < DESVANECER ? Math.round(100 * resta / DESVANECER) : 100); } catch (e) {}
        }, 120);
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

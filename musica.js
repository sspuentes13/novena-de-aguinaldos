/* =========================================================
   Motor musical de la Novena (Web Audio API, sin archivos)
   Instrumentos sintetizados: voz-flauta, celesta, tiple
   (rasgueo), bajo, colchón de cuerdas, maracas y cascabeles,
   todo con reverberación de iglesia.
   ========================================================= */
(function () {
  const NOTA = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };

  function midiDe(n) {
    const m = /^([A-G][#b]?)(-?\d)$/.exec(n);
    return (Number(m[2]) + 1) * 12 + NOTA[m[1]];
  }
  const hz = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

  function acorde(nombre) {
    const m = /^([A-G][#b]?)(m7|maj7|m|7)?$/.exec(nombre);
    const raiz = NOTA[m[1]];
    const q = m[2] || '';
    const iv = q === 'm' ? [0, 3, 7] : q === '7' ? [0, 4, 7, 10] : q === 'm7' ? [0, 3, 7, 10] : q === 'maj7' ? [0, 4, 7, 11] : [0, 4, 7];
    // voces cerradas alrededor de Sol3–Sol4
    const voces = iv.map((i) => {
      let x = 60 + raiz + i;
      while (x > 67) x -= 12;
      while (x < 55) x += 12;
      return x;
    }).sort((a, b) => a - b);
    let bajo = 36 + raiz;
    if (bajo > 45) bajo -= 12;
    return { raiz, voces, bajo };
  }

  class Musica {
    constructor() {
      this.ctx = null;
      this.volumen = 0.85;
      this.actual = null; // reproducción en curso
    }

    get disponible() {
      return !!(window.AudioContext || window.webkitAudioContext);
    }

    /* iPhone/iPad: el audio web se silencia con el interruptor de silencio.
       Se declara la sesión como "reproducción" (como música o video) y se
       mantiene un <audio> silencioso en bucle, para que suene igual que un video. */
    _desbloquear() {
      try {
        if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback';
      } catch (e) {}
      try {
        if (!this.audioEl) {
          const sr = 8000, n = sr; // 1 s de silencio, WAV PCM 8 bits
          const buf = new ArrayBuffer(44 + n);
          const v = new DataView(buf);
          const txt = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
          txt(0, 'RIFF'); v.setUint32(4, 36 + n, true); txt(8, 'WAVE'); txt(12, 'fmt ');
          v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
          v.setUint32(24, sr, true); v.setUint32(28, sr, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true);
          txt(36, 'data'); v.setUint32(40, n, true);
          for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);
          const a = document.createElement('audio');
          a.src = URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
          a.loop = true;
          a.preload = 'auto';
          a.setAttribute('playsinline', '');
          a.setAttribute('x-webkit-airplay', 'deny');
          a.volume = 1;
          this.audioEl = a;
        }
        if (this.audioEl.paused) {
          const pr = this.audioEl.play();
          if (pr && pr.catch) pr.catch(() => {});
        }
      } catch (e) {}
      if (this.ctx) {
        if (this.ctx.state !== 'running') {
          const pr = this.ctx.resume();
          if (pr && pr.catch) pr.catch(() => {});
        }
        // truco clásico de iOS: reproducir un búfer vacío dentro del toque
        try {
          const b = this.ctx.createBufferSource();
          b.buffer = this.ctx.createBuffer(1, 1, 22050);
          b.connect(this.ctx.destination);
          b.start(0);
        } catch (e) {}
      }
    }

    get activo() {
      return !!this.ctx && this.ctx.state === 'running';
    }

    iniciar() {
      if (!this.disponible) return false;
      if (this.ctx) {
        this._desbloquear();
        return true;
      }
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
      const C = window.AudioContext || window.webkitAudioContext;
      let ctx;
      try { ctx = new C({ latencyHint: 'playback' }); } catch (e) { ctx = new C(); }
      this.ctx = ctx;
      this._desbloquear();

      this.comp = ctx.createDynamicsCompressor();
      this.comp.threshold.value = -16;
      this.comp.knee.value = 12;
      this.comp.ratio.value = 3;
      this.comp.attack.value = 0.01;
      this.comp.release.value = 0.25;

      this.master = ctx.createGain();
      this.master.gain.value = this.volumen;
      this.master.connect(this.comp);
      this.comp.connect(ctx.destination);

      // Reverberación tipo iglesia (respuesta al impulso generada)
      this.reverb = ctx.createConvolver();
      this.reverb.buffer = this._impulso(3.2, 2.6);
      this.reverbGain = ctx.createGain();
      this.reverbGain.gain.value = 0.55;
      this.reverb.connect(this.reverbGain);
      this.reverbGain.connect(this.master);

      // ruido blanco para percusión
      const len = ctx.sampleRate;
      this.ruido = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = this.ruido.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      return true;
    }

    _impulso(seg, caida) {
      const ctx = this.ctx;
      const n = Math.floor(ctx.sampleRate * seg);
      const buf = ctx.createBuffer(2, n, ctx.sampleRate);
      for (let c = 0; c < 2; c++) {
        const ch = buf.getChannelData(c);
        let prev = 0;
        for (let i = 0; i < n; i++) {
          // ruido suavizado (más cálido) con caída exponencial
          const r = Math.random() * 2 - 1;
          prev = prev * 0.55 + r * 0.45;
          const pre = i < ctx.sampleRate * 0.012 ? 0 : 1; // pre-delay
          ch[i] = prev * Math.pow(1 - i / n, caida) * pre;
        }
      }
      return buf;
    }

    setVolumen(v) {
      this.volumen = v;
      if (this.master) this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05);
    }

    /* ---------- utilidades de nodos ---------- */
    _osc(tipo, f, t, fin) {
      const o = this.ctx.createOscillator();
      o.type = tipo;
      o.frequency.setValueAtTime(f, t);
      o.start(t);
      o.stop(fin);
      return o;
    }
    _salida(bus, nodo, envio) {
      nodo.connect(bus.seco);
      if (envio) {
        const s = this.ctx.createGain();
        s.gain.value = envio;
        nodo.connect(s);
        s.connect(bus.humedo);
      }
    }

    /* ---------- instrumentos ---------- */
    // Voz/flauta cálida con vibrato retardado (melodía principal)
    voz(bus, midi, t, dur, vel = 1) {
      const ctx = this.ctx;
      const f = hz(midi);
      const fin = t + dur + 0.6;
      const g = ctx.createGain();
      const filtro = ctx.createBiquadFilter();
      filtro.type = 'lowpass';
      filtro.frequency.value = 2600;
      filtro.Q.value = 0.4;

      const o1 = this._osc('sine', f, t, fin);
      const o2 = this._osc('triangle', f, t, fin);
      const o3 = this._osc('sine', f * 2, t, fin);
      const o4 = this._osc('sine', f * 3, t, fin);
      const g2 = ctx.createGain(); g2.gain.value = 0.35;
      const g3 = ctx.createGain(); g3.gain.value = 0.14;
      const g4 = ctx.createGain(); g4.gain.value = 0.05;
      o1.connect(g);
      o2.connect(g2).connect(g);
      o3.connect(g3).connect(g);
      o4.connect(g4).connect(g);

      // vibrato que entra suavemente
      const lfo = this._osc('sine', 5.3, t, fin);
      const prof = ctx.createGain();
      prof.gain.setValueAtTime(0, t);
      prof.gain.linearRampToValueAtTime(0, t + Math.min(0.25, dur * 0.4));
      prof.gain.linearRampToValueAtTime(f * 0.0065, t + Math.min(0.6, dur * 0.9) + 0.01);
      lfo.connect(prof);
      prof.connect(o1.frequency);
      prof.connect(o2.frequency);

      const a = 0.2 * vel;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(a, t + 0.045);
      g.gain.linearRampToValueAtTime(a * 0.78, t + 0.22);
      const sosten = Math.max(t + 0.23, t + dur - 0.04);
      g.gain.setValueAtTime(a * 0.78, sosten);
      g.gain.exponentialRampToValueAtTime(0.0001, sosten + 0.35);

      g.connect(filtro);
      this._salida(bus, filtro, 0.45);
    }

    // Celesta / caja de música (dobla la melodía una octava arriba)
    celesta(bus, midi, t, vel = 1) {
      const ctx = this.ctx;
      const f = hz(midi);
      const fin = t + 2.2;
      const g = ctx.createGain();
      [[1, 1, 1.6], [2, 0.18, 0.5], [3.01, 0.08, 0.3], [4.2, 0.05, 0.18]].forEach(([r, amp, dec]) => {
        const o = this._osc('sine', f * r, t, fin);
        const gg = ctx.createGain();
        gg.gain.setValueAtTime(0.0001, t);
        gg.gain.linearRampToValueAtTime(amp, t + 0.004);
        gg.gain.exponentialRampToValueAtTime(0.0001, t + dec);
        o.connect(gg).connect(g);
      });
      g.gain.value = 0.07 * vel;
      this._salida(bus, g, 0.6);
    }

    // Cuerda pulsada (tiple / guitarra)
    pulsar(bus, midi, t, vel = 1, largo = 1.1) {
      const ctx = this.ctx;
      const f = hz(midi);
      const fin = t + largo + 0.1;
      const filtro = ctx.createBiquadFilter();
      filtro.type = 'lowpass';
      filtro.Q.value = 1.2;
      filtro.frequency.setValueAtTime(4200, t);
      filtro.frequency.exponentialRampToValueAtTime(700, t + 0.35);
      const g = ctx.createGain();
      const o1 = this._osc('sawtooth', f, t, fin);
      const o2 = this._osc('triangle', f * 1.003, t, fin);
      const mezcla = ctx.createGain(); mezcla.gain.value = 0.5;
      o1.connect(mezcla); o2.connect(g);
      mezcla.connect(g);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.11 * vel, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t + largo);
      g.connect(filtro);
      this._salida(bus, filtro, 0.35);
    }

    rasgueo(bus, voces, t, vel = 1, largo = 0.9) {
      voces.forEach((m, i) => this.pulsar(bus, m, t + i * 0.014, vel * (i === 0 ? 0.9 : 0.75), largo));
    }

    bajo(bus, midi, t, dur, vel = 1) {
      const ctx = this.ctx;
      const f = hz(midi);
      const fin = t + dur + 0.3;
      const g = ctx.createGain();
      const filtro = ctx.createBiquadFilter();
      filtro.type = 'lowpass';
      filtro.frequency.value = 520;
      this._osc('sine', f, t, fin).connect(g);
      const o2 = this._osc('triangle', f, t, fin);
      const g2 = ctx.createGain(); g2.gain.value = 0.6;
      o2.connect(g2).connect(g);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.3 * vel, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.4, dur));
      g.connect(filtro);
      this._salida(bus, filtro, 0.12);
    }

    colchon(bus, voces, t, dur) {
      const ctx = this.ctx;
      const g = ctx.createGain();
      const filtro = ctx.createBiquadFilter();
      filtro.type = 'lowpass';
      filtro.frequency.value = 900;
      filtro.Q.value = 0.3;
      const fin = t + dur + 0.8;
      voces.forEach((m) => {
        [-7, 7].forEach((cents) => {
          const o = this._osc('sawtooth', hz(m), t, fin);
          o.detune.value = cents;
          o.connect(g);
        });
      });
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.012, t + 0.35);
      g.gain.setValueAtTime(0.012, t + dur);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.7);
      g.connect(filtro);
      this._salida(bus, filtro, 0.8);
    }

    maraca(bus, t, vel = 1) {
      const ctx = this.ctx;
      const s = ctx.createBufferSource();
      s.buffer = this.ruido;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 6500;
      bp.Q.value = 0.9;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.05 * vel, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
      s.connect(bp).connect(g);
      s.start(t, Math.random() * 0.5, 0.12);
      this._salida(bus, g, 0.15);
    }

    cascabel(bus, t, vel = 1) {
      const ctx = this.ctx;
      const g = ctx.createGain();
      [5200, 6350, 7400, 8900].forEach((f) => {
        const o = this._osc('sine', f * (0.99 + Math.random() * 0.02), t, t + 0.35);
        o.connect(g);
      });
      const s = ctx.createBufferSource();
      s.buffer = this.ruido;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 7000;
      s.connect(hp).connect(g);
      s.start(t, Math.random() * 0.5, 0.3);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.022 * vel, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      this._salida(bus, g, 0.3);
    }

    /* ---------- reproducción de canciones ---------- */
    detener(suave = true) {
      const a = this.actual;
      if (!a) return;
      this.actual = null;
      clearInterval(a.intervalo);
      cancelAnimationFrame(a.raf);
      const t = this.ctx.currentTime;
      a.salida.gain.cancelScheduledValues(t);
      a.salida.gain.setValueAtTime(a.salida.gain.value, t);
      a.salida.gain.linearRampToValueAtTime(0, t + (suave ? 0.35 : 0.05));
      setTimeout(() => { try { a.salida.disconnect(); } catch (e) {} }, 700);
      a.alTerminar && a.alTerminar(false);
    }

    get sonando() {
      return !!this.actual;
    }

    // Retraso real hasta que el sonido sale por el parlante (Bluetooth puede sumar 0,2 s)
    get latencia() {
      if (!this.ctx) return 0;
      return Math.min(0.4, (this.ctx.outputLatency || 0) + (this.ctx.baseLatency || 0));
    }

    _sesionMedios(titulo) {
      try {
        if ('mediaSession' in navigator && window.MediaMetadata) {
          navigator.mediaSession.metadata = new MediaMetadata({ title: titulo, artist: 'Novena de Aguinaldos' });
          navigator.mediaSession.setActionHandler('pause', () => this.detener());
          navigator.mediaSession.setActionHandler('stop', () => this.detener());
        }
      } catch (e) {}
    }

    /**
     * cancion: { bpm, compas, estilo, lineas:[{t, n:[[nota,dur,silaba?],...]}], acordes:[[nombre,dur],...], cascabeles }
     * opciones: { alSilaba(lineaIdx, notaIdx), alLinea(lineaIdx), alTerminar(completo) }
     * Las notas se programan poco a poco (unos segundos por delante) para no
     * saturar celulares lentos: así el sonido no se entrecorta.
     */
    tocar(cancion, opciones = {}) {
      if (!this.iniciar()) return Promise.resolve(false);
      this.detener(false);
      const ctx = this.ctx;
      const spb = 60 / cancion.bpm;

      const salida = ctx.createGain();
      salida.gain.value = 1;
      salida.connect(this.master);
      const seco = ctx.createGain();
      const humedo = ctx.createGain();
      seco.connect(salida);
      // reverberación propia de cada canción (así "detener" la silencia también)
      const conv = ctx.createConvolver();
      conv.buffer = this.reverb.buffer;
      humedo.connect(conv);
      const convG = ctx.createGain();
      convG.gain.value = 0.5;
      conv.connect(convG).connect(salida);
      const bus = { seco, humedo };

      // ----- tareas (tiempo relativo en segundos + acción) -----
      const tareas = [];
      const tarea = (t, f) => tareas.push({ t, f });
      const eventos = [];
      let beat = 0;
      cancion.lineas.forEach((linea, li) => {
        let primera = true;
        linea.n.forEach(([nota, dur], ni) => {
          if (nota !== 'R') {
            const t = beat * spb;
            const midi = midiDe(nota) + (cancion.transponer || 0);
            const d = dur * spb;
            tarea(t, (T) => {
              this.voz(bus, midi, T, d * 0.97, cancion.velVoz || 1);
              this.celesta(bus, midi + 12, T, 0.9);
            });
            eventos.push({ t, li, ni, nueva: primera });
            primera = false;
          }
          beat += dur;
        });
      });
      const totalBeats = beat;

      const compas = cancion.compas;
      let pos = 0;
      cancion.acordes.forEach(([nombre, dur]) => {
        const ac = acorde(nombre);
        tarea(pos * spb, (T) => this.colchon(bus, ac.voces, T, dur * spb));
        for (let b = 0; b < dur; b++) {
          const k = (pos + b) % compas;
          const t = (pos + b) * spb;
          if (cancion.estilo === 'vals') {
            tarea(t, (T) => {
              if (k === 0) this.bajo(bus, ac.bajo, T, spb * 1.6, 1);
              else this.rasgueo(bus, ac.voces, T, k === 1 ? 0.95 : 0.8, spb * 1.1);
              this.maraca(bus, T, k === 0 ? 1 : 0.6);
              this.maraca(bus, T + spb / 2, 0.35);
            });
          } else if (cancion.estilo === 'seisocho') {
            const pat = [null, ac.voces[0], ac.voces[1], ac.voces[2], ac.voces[1], ac.voces[0] + 12];
            tarea(t, (T) => {
              if (k === 0) this.bajo(bus, ac.bajo, T, spb * 5, 0.9);
              if (k === 3) this.bajo(bus, ac.bajo + 7, T, spb * 2.5, 0.5);
              if (pat[k] != null) this.pulsar(bus, pat[k], T, 0.6, spb * 3.5);
            });
          } else {
            tarea(t, (T) => {
              if (k === 0) this.bajo(bus, ac.bajo, T, spb * 1.4, 1);
              else if (k === 2) this.bajo(bus, ac.bajo + 7, T, spb * 1.4, 0.8);
              else this.rasgueo(bus, ac.voces, T, 0.8, spb * 0.7);
              if (cancion.cascabeles) {
                this.cascabel(bus, T, k % 2 === 0 ? 1 : 0.7);
                this.cascabel(bus, T + spb / 2, 0.45);
              } else {
                this.maraca(bus, T, 0.8);
                this.maraca(bus, T + spb / 2, 0.4);
              }
            });
          }
        }
        pos += dur;
      });
      tareas.sort((x, y) => x.t - y.t);
      const duracion = Math.max(totalBeats, pos) * spb;
      this._sesionMedios(cancion.titulo || 'Novena de Aguinaldos');

      return new Promise((resolver) => {
        const t0 = ctx.currentTime + 0.12;
        const rep = {
          salida,
          alTerminar: (completo) => {
            opciones.alTerminar && opciones.alTerminar(completo);
            resolver(completo);
          },
        };
        this.actual = rep;
        let iTarea = 0;
        let iEvento = 0;

        // programador: siempre 2 s por delante del sonido
        const programar = () => {
          if (this.actual !== rep) return;
          const ahora = ctx.currentTime;
          while (iTarea < tareas.length && t0 + tareas[iTarea].t < ahora + 2) {
            const tt = tareas[iTarea++];
            tt.f(Math.max(t0 + tt.t, ahora + 0.01));
          }
          // final: se mide con el reloj del audio (no con el del sistema)
          if (iTarea >= tareas.length && ahora >= t0 + duracion + 0.9) {
            this.actual = null;
            clearInterval(rep.intervalo);
            cancelAnimationFrame(rep.raf);
            setTimeout(() => { try { salida.disconnect(); } catch (e) {} }, 3000);
            rep.alTerminar(true);
          }
        };
        programar();
        rep.intervalo = setInterval(programar, 60);

        // karaoke sincronizado con lo que realmente se escucha
        const tic = () => {
          if (this.actual !== rep) return;
          const ahora = ctx.currentTime - this.latencia;
          while (iEvento < eventos.length && t0 + eventos[iEvento].t <= ahora + 0.03) {
            const ev = eventos[iEvento++];
            if (ev.nueva && opciones.alLinea) opciones.alLinea(ev.li);
            if (opciones.alSilaba) opciones.alSilaba(ev.li, ev.ni);
          }
          rep.raf = requestAnimationFrame(tic);
        };
        rep.raf = requestAnimationFrame(tic);
      });
    }

    campanita() {
      if (!this.iniciar()) return;
      const ctx = this.ctx;
      const salida = ctx.createGain();
      salida.connect(this.master);
      const humedo = ctx.createGain();
      const conv = ctx.createConvolver();
      conv.buffer = this.reverb.buffer;
      humedo.connect(conv).connect(salida);
      const bus = { seco: salida, humedo };
      const t = ctx.currentTime + 0.05;
      ['G5', 'C6', 'E6', 'G6'].forEach((n, i) => this.celesta(bus, midiDe(n), t + i * 0.12, 2.2));
      setTimeout(() => { try { salida.disconnect(); } catch (e) {} }, 4000);
    }
  }

  window.Musica = new Musica();
})();

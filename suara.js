/* Joy niruin suara: ngomong ke mikrofon, Joy kecil ngulangin dengan suara imut.
   Semua diproses di perangkat: tidak disimpan, tidak dikirim ke mana-mana.
   Dipakai index.html dan pulau/index.html. */

/* nada dasar suara (Hz), median dari beberapa potongan; 0 kalau tidak ketemu */
export function nadaDasar(x, sr) {
  const st = Math.max(1, Math.round(sr / 8000)), r = sr / st, n = Math.floor(x.length / st), y = new Float32Array(n);
  for (let i = 0; i < n; i++) { let s = 0; for (let k = 0; k < st; k++) s += x[i * st + k]; y[i] = s / st; }
  const W = Math.round(r * .04), lo = Math.floor(r / 420), hi = Math.ceil(r / 75), out = [];
  for (let p = 0; p + W + hi < n; p += Math.round(r * .04)) {
    let e = 0; for (let i = 0; i < W; i++) e += y[p + i] ** 2; if (e / W < 1e-4) continue;
    const c = []; let best = 0; for (let L = lo; L <= hi; L++) { let s = 0, f = 0; for (let i = 0; i < W; i++) { s += y[p + i] * y[p + i + L]; f += y[p + i + L] ** 2; } c[L] = s / Math.sqrt(e * f + 1e-9); if (c[L] > best) best = c[L]; }
    if (best < .6) continue; for (let L = lo + 1; L < hi; L++) if (c[L] > best * .9 && c[L] >= c[L - 1] && c[L] >= c[L + 1]) { out.push(r / L); break; }
  }
  if (out.length < 3) return 0; out.sort((a, b) => a - b); return out[out.length >> 1];
}

/* memanjangkan/memendekkan tanpa mengubah nada (WSOLA) */
export function regang(x, sr, k) {
  const N = Math.round(sr * .032) & ~1, H = N / 2, S = Math.round(sr * .009), n = Math.floor(x.length * k), y = new Float32Array(n + N), w = new Float32Array(N);
  for (let i = 0; i < N; i++) w[i] = .5 - .5 * Math.cos(2 * Math.PI * i / N);
  let prev = 0;
  for (let o = 0; o < n; o += H) {
    let p = Math.round(o / k); if (p + N + S >= x.length) p = Math.max(0, x.length - N - S - 1);
    if (o) { let bs = -Infinity, bp = p; const ref = prev + H; for (let d = -S; d <= S; d += 2) { const q = p + d; if (q < 0 || q + N >= x.length) continue; let s = 0, e = 1e-6; for (let i = 0; i < H; i += 4) { s += x[ref + i] * x[q + i]; e += x[q + i] ** 2; } s /= Math.sqrt(e); if (s > bs) { bs = s; bp = q; } } p = bp; }
    for (let i = 0; i < N && p + i < x.length; i++) y[o + i] += x[p + i] * w[i];
    prev = Math.min(p, x.length - N - 1);
  }
  return y.subarray(0, n);
}

/* suara siapa pun jadi suara Joy kecil: nada dinaikkan ke sekitar 340 Hz, tempo hampir sama */
export function jadiImut(x, sr) {
  const f0 = nadaDasar(x, sr), naik = f0 ? Math.min(2.1, Math.max(1.3, 340 / f0)) : 1.6;
  let m = 0; for (const v of x) m = Math.max(m, Math.abs(v)); const g = m ? Math.min(12, .85 / m) : 1;
  const y = regang(x, sr, naik / 1.08); for (let i = 0; i < y.length; i++) y[i] *= g; return { y, naik, f0 };
}

export function pasangTiru({ btn, senyap, mulut, status, pesan }) {
  let ac = null, st = null, src = null, proc = null, on = false, busy = false, mode = '', buf = [], len = 0, pre = [], diam = 0, keras = 0, lantai = .004, sepi = 0, abaikan = 0, now = null, balik = null;
  const sesi = t => { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch (e) {} };
  const set = m => { if (mode === m) return; mode = m; btn.dataset.mode = m; status && status(m); };
  function dengar(e) {
    const x = e.inputBuffer.getChannelData(0), sr = ac.sampleRate, dt = x.length / sr; if (!on || mode === 'niru') return;
    if (abaikan > 0) { abaikan -= dt; return; }
    let s = 0; for (const v of x) s += v * v; const r = Math.sqrt(s / x.length), amb = Math.max(.011, lantai * 3);
    if (mode !== 'rekam') {
      lantai += (Math.min(r, .03) - lantai) * (r < lantai ? .3 : .03); pre.push(new Float32Array(x)); if (pre.length * dt > .3) pre.shift();
      keras = r > amb ? keras + 1 : 0; sepi += dt; if (sepi > 60) { stop(); pesan && pesan('Mikrofonnya kumatiin dulu ya. Pencet lagi kalau mau ngomong.'); return; }
      if (keras >= 2) { buf = pre; pre = []; len = buf.reduce((a, b) => a + b.length, 0); diam = 0; sepi = 0; set('rekam'); }
    } else { buf.push(new Float32Array(x)); len += x.length; diam = r < amb * .75 ? diam + dt : 0; if (diam > .65 || len / sr > 12) niru(); }
  }
  function niru() {
    const sr = ac.sampleRate, x = new Float32Array(len); let o = 0; for (const b of buf) { x.set(b, o); o += b.length; } buf = []; keras = 0;
    const a = x.subarray(0, Math.max(0, len - Math.round(Math.max(0, diam - .15) * sr))); if (a.length < sr * .4) { set('dengar'); return; }
    set('niru'); const { y, naik } = jadiImut(a, sr), b = ac.createBuffer(1, y.length, sr); b.copyToChannel(y, 0);
    const s = ac.createBufferSource(), an = ac.createAnalyser(), hp = ac.createBiquadFilter(), sh = ac.createBiquadFilter(); s.buffer = b; s.playbackRate.value = naik; hp.type = 'highpass'; hp.frequency.value = 170; sh.type = 'highshelf'; sh.frequency.value = 3200; sh.gain.value = 3; an.fftSize = 512;
    s.connect(hp).connect(sh).connect(an).connect(ac.destination); now = s; const d = new Float32Array(512); let v = 0;
    const gerak = () => { if (now !== s) return; an.getFloatTimeDomainData(d); let e = 0; for (const q of d) e += q * q; v += (Math.min(1, Math.sqrt(e / 512) * 4.5) - v) * .5; mulut && mulut(v); requestAnimationFrame(gerak); };
    s.onended = () => { if (now !== s) return; now = null; mulut && mulut(0); abaikan = .3; pre = []; if (on) set('dengar'); }; s.start(ac.currentTime + .08); requestAnimationFrame(gerak);
  }
  async function start() {
    if (busy || on) return; if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { pesan && pesan('Browser ini nggak bisa buka mikrofon.'); return; }
    busy = true; set('izin'); balik = senyap ? senyap() : null; ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); sesi('play-and-record');
    try { st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true } }); if (mode !== 'izin') { st.getTracks().forEach(t => t.stop()); st = null; busy = false; return; }
      await ac.resume(); src = ac.createMediaStreamSource(st); proc = ac.createScriptProcessor(2048, 1, 1); proc.onaudioprocess = dengar; src.connect(proc); proc.connect(ac.destination);
      on = true; sepi = 0; lantai = .004; abaikan = .25; pre = []; keras = 0; btn.setAttribute('aria-pressed', 'true'); set('dengar');
    } catch (e) { busy = false; stop(); pesan && pesan(e && e.name === 'NotAllowedError' ? 'Mikrofonnya belum diizinin. Bisa dinyalain dari pengaturan browser.' : 'Mikrofonnya nggak kebuka. Coba lagi ya.'); }
    busy = false;
  }
  function stop(kembali = true) {
    if (!on && !mode) return; on = false; if (now) { const s = now; now = null; try { s.stop(); } catch (e) {} } mulut && mulut(0);
    if (proc) { proc.onaudioprocess = null; proc.disconnect(); } if (src) src.disconnect(); if (st) st.getTracks().forEach(t => t.stop()); proc = src = st = null; buf = []; pre = [];
    if (ac) ac.suspend(); busy = false; btn.setAttribute('aria-pressed', 'false'); set(''); sesi('auto'); const b = balik; balik = null; if (kembali && b) b();
  }
  btn.addEventListener('click', () => mode ? stop() : start());
  document.addEventListener('visibilitychange', () => { if (document.hidden && mode !== 'izin') stop(); }); addEventListener('pagehide', () => stop(false));
  return { start, stop, get mode() { return mode; } };
}

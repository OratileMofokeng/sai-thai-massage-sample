/* Particle lotus on a still pool. Plain WebGL, no libraries, works offline.
   Drag to turn it (momentum, tilt springs back), tap to send a ripple, setBreath() opens and closes it. */
(function () {
  function Lotus(canvas, opts = {}) {
    const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true });
    if (!gl) { canvas.classList.add('no-gl'); return { setBreath() {}, ripple() {}, destroy() {} }; }
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

    const VS = `
      precision highp float;
      attribute vec4 a; attribute vec4 b; attribute vec3 col; attribute float kind;
      uniform float uTime, uBloom, uPR, uRipple, uAspect, uScale; uniform vec2 uOff;
      uniform mat3 uRot; uniform vec4 uRips[4];
      varying vec3 vCol; varying float vA;
      /* Rings spreading from where the water was tapped: x,z = centre, w = progress 0..1 */
      float rings(vec2 q, out vec2 push){
        float h = 0.0; push = vec2(0.0);
        for (int i = 0; i < 4; i++) {
          vec4 R = uRips[i]; if (R.w >= 1.0) continue;
          vec2 d = q - R.xz; float dist = length(d);
          float front = R.w * 1.9;
          float k = (1.0 - R.w); k *= k;
          float g = exp(-pow((dist - front) * 4.0, 2.0)) + 0.6 * exp(-pow((dist - front * 0.6) * 5.0, 2.0)) + 0.35 * exp(-pow((dist - front * 0.3) * 6.0, 2.0));
          h += g * k;
          push += (dist > 0.001 ? d / dist : vec2(0.0)) * g * k * 0.07;
        }
        return h;
      }
      void main(){
        vec3 p; float size = 2.0; float alpha = 1.0; vec2 push;
        if (kind < 0.5) {
          float bl = clamp(uBloom * 1.2 - b.w * 0.2, 0.0, 1.0); bl = bl*bl*(3.0-2.0*bl);
          float t = b.y;
          float al = mix(a.x, a.y, bl) + 0.55 * t * t * bl;
          float hw = a.w * pow(sin(3.14159 * t), 0.75) * (1.0 - 0.3 * t);
          float d = t * a.z;
          float rad = sin(al) * d, up = cos(al) * d;
          float cup = 0.9 * hw * b.z * b.z;
          rad -= cos(al) * cup; up += sin(al) * cup;
          float x = b.z * hw;
          float th = b.x + 0.02 * sin(uTime * 0.7 + b.x * 3.0);
          p = vec3(rad * cos(th) - x * sin(th), up - 0.02, rad * sin(th) + x * cos(th));
          size = 2.2 + 1.2 * (1.0 - abs(b.z));
          alpha = 0.55 + 0.45 * (1.0 - t * 0.4);
        } else if (kind < 1.5) {
          float r = a.x, ph = a.y;
          float wave = 0.018 * sin(r * 9.0 - uTime * 1.3) * exp(-r * 0.5);
          vec2 q = vec2(r * cos(ph), r * sin(ph));
          float ring = rings(q, push);
          p = vec3(q.x + push.x, -0.06 + wave + ring * 0.07, q.y + push.y);
          size = 1.6 + ring * 2.2; alpha = (0.8 - r * 0.22) * (0.6 + 0.4 * sin(ph * 7.0 + r * 4.0 + uTime * 0.4));
          alpha = max(alpha, 0.0) + ring * 2.6;
          vCol = mix(col, vec3(1.0, 0.9, 0.66), clamp(ring, 0.0, 1.0));
        } else if (kind < 2.5) {
          p = a.xyz; p.y += 0.012 * sin(uTime * 0.8 + a.x * 3.0 + a.z * 2.0) + rings(a.xz, push) * 0.05;
          size = 2.0; alpha = 0.75;
        } else if (kind < 3.5) {
          p = a.xyz; p.y = mod(a.y + uTime * a.w, 1.9) - 0.12;
          p.x += 0.06 * sin(uTime * 0.5 + b.x * 6.28); p.z += 0.06 * cos(uTime * 0.4 + b.x * 6.28);
          size = 2.6; alpha = sin(clamp((p.y + 0.12) / 1.9, 0.0, 1.0) * 3.14159) * 0.9;
        } else {
          float bl = uBloom;
          p = a.xyz * (0.75 + 0.35 * bl); p.y = a.y * (0.6 + 0.4 * bl) + 0.05 + 0.08 * bl;
          size = 2.4; alpha = 0.9;
        }
        p *= uScale;
        p = uRot * p;
        vec3 c = p - vec3(0.0, 0.18, 3.3);
        float f = 2.6;
        gl_Position = vec4(c.x * f / uAspect, c.y * f, 0.0, -c.z); gl_Position.xy += uOff * gl_Position.w;
        gl_PointSize = size * uPR * (3.3 / -c.z) * 1.15;
        if (kind < 0.5 || kind > 1.5) vCol = col; vA = alpha;
      }`;
    const FS = `
      precision mediump float;
      varying vec3 vCol; varying float vA;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.05, d) * vA;
        gl_FragColor = vec4(vCol * a, a);
      }`;
    function sh(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; }
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); gl.useProgram(prog);

    /* Build the particles */
    const A = [], B = [], C = [], K = [];
    const push = (a, b, c, k) => { A.push(...a); B.push(...b); C.push(...c); K.push(k); };
    const mix = (c1, c2, t) => c1.map((v, i) => v + (c2[i] - v) * t);
    const ivory = [1.0, 0.95, 0.84], gold = [0.86, 0.72, 0.45], blush = [0.95, 0.78, 0.7], sage = [0.5, 0.72, 0.56], jade = [0.27, 0.52, 0.42], pool = [0.28, 0.5, 0.66];
    const layers = [
      { n: 8, a0: 0.5, a1: 1.5, len: 0.78, w: 0.31, off: 0, delay: 0 },
      { n: 8, a0: 0.32, a1: 1.12, len: 0.7, w: 0.31, off: Math.PI / 8, delay: 0.15 },
      { n: 6, a0: 0.16, a1: 0.74, len: 0.56, w: 0.28, off: 0.3, delay: 0.35 },
      { n: 5, a0: 0.06, a1: 0.4, len: 0.4, w: 0.22, off: 0.9, delay: 0.55 },
    ];
    const per = opts.dense === false ? 150 : 300;
    layers.forEach((L, li) => {
      for (let i = 0; i < L.n; i++) {
        const th = L.off + (i / L.n) * Math.PI * 2 + (Math.random() - 0.5) * 0.05;
        for (let j = 0; j < per; j++) {
          const t = Math.pow(Math.random(), 0.85);
          const edge = Math.random() < 0.35;
          const s = edge ? (Math.random() < 0.5 ? -1 : 1) * (0.92 + Math.random() * 0.08) : (Math.random() * 2 - 1);
          const c = mix(mix(ivory, blush, li === 0 ? t * 0.55 : t * 0.25), gold, Math.pow(t, 1.6) * 0.7);
          push([L.a0, L.a1, L.len, L.w], [th, t, s, L.delay], c.map(v => v * (edge ? 1.0 : 0.82)), 0);
        }
      }
    });
    for (let i = 0; i < 520; i++) { // seed pod
      const r = Math.sqrt(Math.random()) * 0.09, ph = Math.random() * Math.PI * 2;
      push([r * Math.cos(ph), 0.02 + Math.random() * 0.03, r * Math.sin(ph), 0], [0, 0, 0, 0], mix(gold, [1, 0.88, 0.5], Math.random()), 4);
    }
    const nW = opts.dense === false ? 3200 : 6500;
    for (let i = 0; i < nW; i++) {
      const r = 0.25 + Math.sqrt(Math.random()) * 2.6, ph = Math.random() * Math.PI * 2;
      push([r, ph, 0, 0], [0, 0, 0, 0], mix(pool, [0.55, 0.75, 0.82], Math.random() * 0.5), 1);
    }
    const pads = [[1.15, 0.6, 0.5], [-1.25, 0.35, 0.42], [0.3, -1.3, 0.36], [-0.6, 1.35, 0.3], [1.6, -0.75, 0.28]];
    pads.forEach(([px, pz, R], k) => {
      const notch = Math.random() * Math.PI * 2;
      for (let i = 0; i < 700 * R; i++) {
        let ph = Math.random() * Math.PI * 2;
        let dn = Math.atan2(Math.sin(ph - notch), Math.cos(ph - notch));
        if (Math.abs(dn) < 0.22) ph += 0.5;
        const edge = Math.random() < 0.3;
        const r = edge ? R * (0.95 + Math.random() * 0.05) : R * Math.sqrt(Math.random());
        const vein = Math.abs(Math.sin(ph * 8)) < 0.08;
        push([px + r * Math.cos(ph), -0.045 + (r / R) * 0.01, pz + r * Math.sin(ph), 0], [0, 0, 0, 0],
          mix(jade, sage, edge || vein ? 0.85 : Math.random() * 0.5).map(v => v * (edge ? 1.1 : 0.85)), 2);
      }
    });
    for (let i = 0; i < 260; i++) {
      const r = Math.random() * 1.8, ph = Math.random() * Math.PI * 2;
      push([r * Math.cos(ph), Math.random() * 1.9, r * Math.sin(ph), 0.03 + Math.random() * 0.05], [Math.random(), 0, 0, 0], mix(gold, ivory, Math.random()), 3);
    }
    const count = K.length;
    function buf(name, arr, size) {
      const loc = gl.getAttribLocation(prog, name); const b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    }
    buf('a', A, 4); buf('b', B, 4); buf('col', C, 3); buf('kind', K, 1);
    const U = n => gl.getUniformLocation(prog, n);
    const uTime = U('uTime'), uBloom = U('uBloom'), uPR = U('uPR'), uRipple = U('uRipple'), uAspect = U('uAspect'), uRot = U('uRot'), uScale = U('uScale'), uOff = U('uOff');
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);

    /* Interaction state */
    let yaw = 0.4, pitch = 0.8, vy = 0, vp = 0, dragging = false, moved = 0, lx = 0, ly = 0;
    let bloom = 0, bloomTarget = opts.startBloom != null ? opts.startBloom : 0.75, breath = null, ripple = 1, rippleT = 0;
    let baseScale = 1, scale = 1, scaleT = 1;
    const BASE_PITCH = 0.8;
    const uRips = U('uRips'); const rips = [[0, 0, 0, 1], [0, 0, 0, 1], [0, 0, 0, 1], [0, 0, 0, 1]]; let ripN = 0;
    let aspect = 1, off = [0, 0];
    canvas.addEventListener('pointerdown', e => { dragging = true; moved = 0; lx = e.clientX; ly = e.clientY; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', e => {
      if (!dragging) return;
      const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY;
      moved += Math.abs(dx) + Math.abs(dy);
      vy = dx * 0.006; vp = dy * 0.004; yaw += vy; pitch = Math.max(0.05, Math.min(1.1, pitch + vp));
    });
    const end = e => {
      if (!dragging) return; dragging = false;
      if (e.type === 'pointerup' && moved < 10) {
        const r = canvas.getBoundingClientRect();
        api.rippleAt(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
      }
    };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end); // a scroll swipe never counts as a tap

    function resize() {
      const pr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth, h = canvas.clientHeight;
      canvas.width = Math.max(1, w * pr); canvas.height = Math.max(1, h * pr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(uPR, pr * Math.min(1.25, Math.max(0.75, h / 800)));
      aspect = w / Math.max(h, 1); gl.uniform1f(uAspect, aspect); const o = opts.offset ? opts.offset(w, h) : [0, 0]; off = o; gl.uniform2f(uOff, o[0], o[1]); baseScale = opts.scale ? opts.scale(w, h) : 1; scaleT = baseScale;
    }
    const ro = new ResizeObserver(resize); ro.observe(canvas); resize();

    let visible = true;
    const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) loop(); }, { threshold: 0 });
    io.observe(canvas);

    const t0 = performance.now(); let raf = 0, last = t0;
    function loop() {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(frame);
    }
    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const t = (now - t0) / 1000;
      if (!dragging) {
        vy *= 0.95; yaw += vy + (reduce ? 0 : dt * 0.08);
        vp *= 0.9; pitch += (BASE_PITCH - pitch) * Math.min(1, dt * 2.2);
      }
      let target = bloomTarget;
      if (breath === null && !reduce) target += 0.07 * Math.sin(t * Math.PI * 2 / 10);
      bloom += (target - bloom) * Math.min(1, dt * (breath === null ? 1.4 : 1.6));
      scale += (scaleT - scale) * Math.min(1, dt * 1.5);
      if (ripple < 1) ripple = Math.min(1, ripple + dt * 0.45);
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      // rotation = Rx(pitch) * Ry(yaw), column-major
      gl.uniformMatrix3fv(uRot, false, new Float32Array([cy, sp * sy, -cp * sy, 0, cp, sp, sy, -sp * cy, cp * cy]));
      for (const R of rips) if (R[3] < 1) R[3] = Math.min(1, R[3] + dt * 0.32);
      gl.uniform4fv(uRips, rips.flat());
      gl.uniform1f(uTime, t); gl.uniform1f(uBloom, bloom); gl.uniform1f(uRipple, ripple); gl.uniform1f(uScale, scale);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, count);
      if (visible) raf = requestAnimationFrame(frame);
    }
    loop();

    const api = {
      /* 'in' opens the lotus, 'out' closes it a little, null returns to idle breathing */
      setBreath(s) { breath = s; bloomTarget = s === 'in' ? 1 : s === 'out' ? 0.45 : 0.75; scaleT = baseScale * (s === 'in' ? 1.07 : 1); },
      setBloom(v) { bloomTarget = v; },
      ripple() { this.rippleAt(null); },
      /* nx, ny: tap position in clip space (-1..1). Finds where that ray meets the water. */
      rippleAt(nx, ny) {
        let x = 0, z = 0;
        if (nx != null) {
          const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
          const c0 = [cy, sp * sy, -cp * sy], c1 = [0, cp, sp], c2 = [sy, -sp * cy, cp * cy];
          const f = 2.6, d = [(nx - off[0]) * aspect / f, (ny - off[1]) / f, -1], e = [0, 0.18, 3.3];
          const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
          const den = dot(c1, d), t = Math.abs(den) < 1e-4 ? -1 : (-0.06 * scale - dot(c1, e)) / den;
          if (t > 0) {
            const w = [t * d[0] + e[0], t * d[1] + e[1], t * d[2] + e[2]];
            x = dot(c0, w) / scale; z = dot(c2, w) / scale;
            const r = Math.hypot(x, z); if (r > 2.2) { x *= 2.2 / r; z *= 2.2 / r; } // above the horizon: ripple at the far edge
          }
        }
        rips[ripN] = [x, 0, z, 0]; ripN = (ripN + 1) % 4;
        canvas.dataset.lastRipple = [nx, ny, x, z].map(v => v == null ? '' : (+v).toFixed(2)).join(',');
      },
      destroy() { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); },
    };
    return api;
  }
  window.Lotus = Lotus;
})();

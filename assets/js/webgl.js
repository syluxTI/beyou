(function () {
  "use strict";

  var OK = typeof window.THREE !== "undefined";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var loops = [];
  var running = false;

  function tick(t) {
    if (!running) return;
    var now = t * 0.001;
    for (var i = 0; i < loops.length; i++) {
      try { loops[i](now); } catch (e) {}
    }
    requestAnimationFrame(tick);
  }
  function start() { if (!running) { running = true; requestAnimationFrame(tick); } }
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) running = false; else start();
  });

  var BG_VERT = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";

  var BG_FRAG = [
    "precision highp float;",
    "varying vec2 vUv;",
    "uniform float uT; uniform vec2 uRes; uniform vec2 uM; uniform float uDark; uniform float uAmp;",
    "vec3 ORANGE = vec3(1.0, 0.380, 0.0);",
    "vec3 TANGER = vec3(1.0, 0.549, 0.0);",
    "vec3 MARKER = vec3(0.922, 0.941, 0.090);",
    "vec3 TURQ   = vec3(0.020, 0.780, 0.722);",
    "vec3 LILAC  = vec3(0.871, 0.561, 0.949);",
    "float blob(vec2 p, vec2 c, float r){ float d = length(p - c); return smoothstep(r, 0.0, d); }",
    "void main(){",
    "  vec2 p = vUv; p.x *= uRes.x / uRes.y;",
    "  float t = uT * 0.08;",
    "  vec2 m = uM * 0.1;",
    "  float a1 = blob(p, vec2(0.25 + sin(t*1.1)*0.18 + m.x, 0.28 + cos(t*0.9)*0.14 + m.y), 0.62);",
    "  float a2 = blob(p, vec2(0.92 + cos(t*0.8)*0.22 - m.x, 0.74 + sin(t*1.3)*0.16 - m.y), 0.70);",
    "  float a3 = blob(p, vec2(0.58 + sin(t*0.6+2.0)*0.26, 0.12 + cos(t*1.05)*0.2), 0.54);",
    "  float a4 = blob(p, vec2(1.22 + sin(t*1.4+1.0)*0.2, 0.22 + cos(t*0.7)*0.18), 0.48);",
    "  vec3 col = mix(ORANGE, TANGER, a2);",
    "  col = mix(col, MARKER, a3 * 0.55);",
    "  col = mix(col, TURQ, a4 * 0.28);",
    "  col = mix(col, LILAC, a1 * 0.2);",
    "  float mask = clamp(a1 + a2 + a3*0.8 + a4*0.6, 0.0, 1.0);",
    "  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;",
    "  col += grain * 0.015;",
    "  float alpha = mask * uAmp * mix(0.30, 0.42, uDark);",
    "  gl_FragColor = vec4(col, alpha);",
    "}"
  ].join("\n");

  var FLAG_VERT = [
    "varying vec2 vUv; varying float vShade;",
    "uniform float uT; uniform float uPhase; uniform float uAmp; uniform float uHover;",
    "void main(){",
    "  vUv = uv;",
    "  vec3 p = position;",
    "  float w = sin(p.x * 2.1 + uT * 1.25 + uPhase) * 0.085",
    "          + sin(p.y * 1.5 - uT * 0.9 + uPhase * 1.7) * 0.055;",
    "  float curve = (1.0 - pow(abs(p.x) * 1.05, 2.0)) * 0.22;",
    "  p.z += (w * uAmp + curve) * (1.0 + uHover * 0.6);",
    "  p.y += sin(p.x * 1.6 + uT * 0.7 + uPhase) * 0.05 * uAmp;",
    "  vShade = 0.5 + p.z * 1.15;",
    "  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);",
    "}"
  ].join("\n");

  var FLAG_FRAG = [
    "precision highp float;",
    "varying vec2 vUv; varying float vShade;",
    "uniform vec3 uA; uniform vec3 uB; uniform float uRadius; uniform float uT;",
    "float roundBox(vec2 uv, float r){",
    "  vec2 p = abs(uv - 0.5) - (0.5 - r);",
    "  return length(max(p, 0.0)) - r;",
    "}",
    "void main(){",
    "  float d = roundBox(vUv, uRadius);",
    "  float a = smoothstep(0.012, 0.0, d);",
    "  if (a <= 0.001) discard;",
    "  vec3 col = mix(uA, uB, clamp(vUv.y * 0.85 + vUv.x * 0.3, 0.0, 1.0));",
    "  col *= mix(0.82, 1.14, clamp(vShade, 0.0, 1.0));",
    "  float sheen = smoothstep(0.42, 0.5, abs(fract(vUv.x * 0.9 - uT * 0.06) - 0.5));",
    "  col += sheen * 0.05;",
    "  gl_FragColor = vec4(col, a);",
    "}"
  ].join("\n");

  function lowPower() { return window.innerWidth < 900 || window.matchMedia("(pointer: coarse)").matches; }

  function makeRenderer(canvas, alpha) {
    var low = lowPower();
    var r = new THREE.WebGLRenderer({
      canvas: canvas, alpha: alpha !== false, antialias: !low,
      powerPreference: low ? "low-power" : "high-performance"
    });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, low ? 1.1 : 1.75));
    return r;
  }

  var BG = null;

  function initBackground(canvas) {
    if (!OK || !canvas) return null;
    var renderer, scene, camera, mat;
    try {
      renderer = makeRenderer(canvas);
      scene = new THREE.Scene();
      camera = new THREE.Camera();
      mat = new THREE.ShaderMaterial({
        vertexShader: BG_VERT, fragmentShader: BG_FRAG, transparent: true, depthTest: false,
        uniforms: {
          uT: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) },
          uM: { value: new THREE.Vector2(0, 0) }, uDark: { value: 0 }, uAmp: { value: 1 }
        }
      });
      scene.add(new THREE.Mesh(new THREE.PlaneBufferGeometry(2, 2), mat));
    } catch (e) { return null; }

    var mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    window.addEventListener("pointermove", function (e) {
      mouse.tx = (e.clientX / innerWidth - 0.5) * 2;
      mouse.ty = -(e.clientY / innerHeight - 0.5) * 2;
    }, { passive: true });

    function resize() {
      var w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
      renderer.setSize(w, h, false);
      mat.uniforms.uRes.value.set(w, h);
    }
    var rzT;
    window.addEventListener("resize", function () {
      clearTimeout(rzT);
      rzT = setTimeout(resize, 160);
    });
    resize();

    var speed = reduce ? 0 : 1;
    loops.push(function (t) {
      mouse.x += (mouse.tx - mouse.x) * 0.045;
      mouse.y += (mouse.ty - mouse.y) * 0.045;
      mat.uniforms.uT.value = t * speed;
      mat.uniforms.uM.value.set(mouse.x, mouse.y);
      renderer.render(scene, camera);
    });
    start();

    BG = {
      setDark: function (on) { if (window.gsap) gsap.to(mat.uniforms.uDark, { value: on ? 1 : 0, duration: 0.7 }); else mat.uniforms.uDark.value = on ? 1 : 0; },
      setAmp: function (v) { if (window.gsap) gsap.to(mat.uniforms.uAmp, { value: v, duration: 0.9, ease: "power2.out" }); else mat.uniforms.uAmp.value = v; }
    };
    return BG;
  }

  function initHero(canvas) {
    if (!OK || !canvas) return null;
    var renderer, scene, camera, group;
    try {
      renderer = makeRenderer(canvas);
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
      camera.position.set(0, 0, 5.4);
      group = new THREE.Group();
      scene.add(group);
    } catch (e) { return null; }

    var C = {
      orange: new THREE.Color(0xff6100), tangerine: new THREE.Color(0xff8c00),
      marker: new THREE.Color(0xebf017), light: new THREE.Color(0xffff1c),
      cream: new THREE.Color(0xf5ebc2), vanilla: new THREE.Color(0xfaf5de)
    };

    var panels = [
      { x: -1.52, y: -0.30, h: 2.10, w: 1.18, rz: 0.055, a: C.orange, b: C.tangerine, ph: 0.0 },
      { x: -0.30, y: 0.12, h: 2.62, w: 1.26, rz: -0.03, a: C.orange, b: C.tangerine, ph: 1.1 },
      { x: 0.96, y: 0.40, h: 2.30, w: 1.22, rz: 0.04, a: C.tangerine, b: C.marker, ph: 2.2 },
      { x: 2.18, y: 0.72, h: 1.86, w: 1.10, rz: -0.06, a: C.light, b: C.marker, ph: 3.1 }
    ];

    var meshes = [];
    panels.forEach(function (p, i) {
      var geo = new THREE.PlaneBufferGeometry(p.w, p.h, 28, 34);
      var mat = new THREE.ShaderMaterial({
        vertexShader: FLAG_VERT, fragmentShader: FLAG_FRAG, transparent: true, side: THREE.DoubleSide,
        uniforms: {
          uT: { value: 0 }, uPhase: { value: p.ph }, uAmp: { value: 1 }, uHover: { value: 0 },
          uA: { value: p.a.clone() }, uB: { value: p.b.clone() }, uRadius: { value: 0.10 }
        }
      });
      var m = new THREE.Mesh(geo, mat);
      m.position.set(p.x, p.y, -i * 0.12);
      m.rotation.z = p.rz;
      group.add(m);
      meshes.push(m);
    });

    var dots = null;
    try {
      var N = 140;
      var pos = new Float32Array(N * 3);
      for (var i = 0; i < N; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 9;
        pos[i * 3 + 1] = (Math.random() - 0.5) * 6;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 3 + 1.4;
      }
      var g2 = new THREE.BufferGeometry();
      g2.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      dots = new THREE.Points(g2, new THREE.PointsMaterial({ color: 0xff8c00, size: 0.035, transparent: true, opacity: 0.4, sizeAttenuation: true }));
      scene.add(dots);
    } catch (e) {}

    var mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    canvas.parentElement.addEventListener("pointermove", function (e) {
      var r = canvas.getBoundingClientRect();
      mouse.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      mouse.ty = -((e.clientY - r.top) / r.height - 0.5) * 2;
    }, { passive: true });

    function resize() {
      var w = canvas.clientWidth || 600, h = canvas.clientHeight || 600;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = w / h < 1 ? 58 : 42;
      camera.updateProjectionMatrix();
      group.scale.setScalar(Math.min(1, w / 820));
    }
    window.addEventListener("resize", resize);
    resize();

    var intro = { v: 0 };
    if (window.gsap && !reduce) {
      meshes.forEach(function (m, i) {
        m.position.y -= 3.4;
        m.material.uniforms.uAmp.value = 2.6;
        gsap.to(m.position, { y: panels[i].y, duration: 1.7, delay: 0.14 * i, ease: "expo.out" });
        gsap.to(m.material.uniforms.uAmp, { value: 1, duration: 2.4, delay: 0.14 * i, ease: "power2.out" });
      });
    }

    var speed = reduce ? 0 : 1;
    var loop = function (t) {
      mouse.x += (mouse.tx - mouse.x) * 0.06;
      mouse.y += (mouse.ty - mouse.y) * 0.06;
      group.rotation.y = mouse.x * 0.26;
      group.rotation.x = mouse.y * 0.16;
      group.position.x = mouse.x * 0.18;
      meshes.forEach(function (m, i) {
        m.material.uniforms.uT.value = t * speed;
        m.position.y = panels[i].y + Math.sin(t * 0.5 + i) * 0.045 * speed;
      });
      if (dots) { dots.rotation.y = t * 0.02 * speed; dots.rotation.x = mouse.y * 0.08; }
      renderer.render(scene, camera);
    };
    loops.push(loop);
    start();

    return {
      burst: function () {
        if (!window.gsap || reduce) return;
        meshes.forEach(function (m, i) {
          gsap.fromTo(m.material.uniforms.uAmp, { value: 1 }, { value: 2.8, duration: 0.3, delay: i * 0.05, yoyo: true, repeat: 1, ease: "power2.inOut" });
        });
      },
      exit: function (done) {
        if (!window.gsap || reduce) { if (done) done(); return; }
        meshes.forEach(function (m, i) {
          gsap.to(m.position, { y: m.position.y + 4.2, duration: 0.8, delay: i * 0.06, ease: "power3.in" });
          gsap.to(m.material.uniforms.uAmp, { value: 3.4, duration: 0.8, delay: i * 0.06 });
        });
        setTimeout(function () { if (done) done(); }, 620);
      },
      dispose: function () {
        var idx = loops.indexOf(loop);
        if (idx >= 0) loops.splice(idx, 1);
        try { renderer.dispose(); } catch (e) {}
      }
    };
  }

  window.BYGL = { ok: OK, initBackground: initBackground, initHero: initHero, bg: function () { return BG; } };
})();

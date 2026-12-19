(function () {
  const canvas = document.getElementById("nebula");
  if (!canvas) return;
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
  if (!gl) return;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  resize();
  window.addEventListener("resize", resize);

  const vsSource = `
    attribute vec2 a_position;
    void main() {
      gl_Position = vec4(a_position, 0.0, 1.0);
    }
  `;

  const fsSource = `
    precision highp float;
    uniform vec2 u_resolution;
    uniform float u_time;
    uniform vec2 u_mouse;
    uniform vec3 u_c0, u_c1, u_c2, u_c3;

    float hash(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }

    float fbm(vec2 p) {
      float v = 0.0, a = 0.5;
      mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
      for (int i = 0; i < 5; i++) {
        v += a * noise(p);
        p = m * p;
        a *= 0.5;
      }
      return v;
    }

    void main() {
      vec2 uv = (gl_FragCoord.xy - 0.5 * u_resolution) / u_resolution.y;
      vec2 ptr = (u_mouse - 0.5 * u_resolution) / u_resolution.y;
      float t = u_time * 0.15;

      vec2 p = uv * 2.4 + ptr * 0.15;
      vec2 q = vec2(fbm(p + t * 0.1), fbm(p + vec2(5.2, 1.3) - t * 0.08));
      vec2 r = vec2(
        fbm(p + 3.5 * q + vec2(1.7, 9.2) + t * 0.12),
        fbm(p + 3.5 * q + vec2(8.3, 2.8) + t * 0.09)
      );
      float f = fbm(p + 3.0 * r);

      float edge = 0.5;
      float cloud = smoothstep(edge - 0.22, edge + 0.4, f);

      vec3 col = mix(u_c0, u_c1, clamp(cloud * 1.3, 0.0, 1.0));
      col = mix(col, u_c2, clamp(length(q) * cloud * 1.1 - 0.15, 0.0, 1.0));
      col = mix(col, u_c3, smoothstep(0.62, 1.0, cloud * r.y * 1.5));

      // Stars behind gas
      vec2 cell = floor(gl_FragCoord.xy + ptr * 4.0);
      float s = hash(cell);
      float star = step(0.9965, s) * (0.6 + 0.4 * sin(t * 2.0 + s * 6283.0));
      col = mix(col, u_c3, star * (1.0 - cloud * 0.8));

      // Vignette
      float vig = 1.0 - dot(uv - 0.5, uv - 0.5) * 1.3;
      col *= max(0.0, vig);

      gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    }
  `;

  function compileShader(src, type) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.error(gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  }

  const vs = compileShader(vsSource, gl.VERTEX_SHADER);
  const fs = compileShader(fsSource, gl.FRAGMENT_SHADER);
  if (!vs || !fs) return;

  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW,
  );

  const aPos = gl.getAttribLocation(prog, "a_position");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(prog, "u_resolution");
  const uTime = gl.getUniformLocation(prog, "u_time");
  const uMouse = gl.getUniformLocation(prog, "u_mouse");
  const uC0 = gl.getUniformLocation(prog, "u_c0");
  const uC1 = gl.getUniformLocation(prog, "u_c1");
  const uC2 = gl.getUniformLocation(prog, "u_c2");
  const uC3 = gl.getUniformLocation(prog, "u_c3");

  let startTime = performance.now();

  function render() {
    const t = (performance.now() - startTime) / 1000;
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, t);
    gl.uniform2f(uMouse, State.mouseX, State.mouseY);
    gl.uniform3fv(uC0, NEBULA_PALETTE.u_c0);
    gl.uniform3fv(uC1, NEBULA_PALETTE.u_c1);
    gl.uniform3fv(uC2, NEBULA_PALETTE.u_c2);
    gl.uniform3fv(uC3, NEBULA_PALETTE.u_c3);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    requestAnimationFrame(render);
  }
  requestAnimationFrame(render);
})();

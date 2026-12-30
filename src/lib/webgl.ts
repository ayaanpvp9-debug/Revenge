/**
 * DisplacementStage — a tiny WebGL1 image-transition engine.
 * ---------------------------------------------------------------------------
 * Two textures are cross-blended with noise displacement, a short directional
 * smear and a whisper of chromatic aberration, all proportional to transition
 * progress (sin curve — zero at rest, so settled frames are perfectly sharp).
 * Renders only while a transition runs; there is no idle render loop.
 */

interface Slot {
  tex: WebGLTexture | null;
  w: number;
  h: number;
}

const VERT = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;

const FRAG = `
precision highp float;
varying vec2 v_uv;
uniform sampler2D u_texA;
uniform sampler2D u_texB;
uniform float u_progress;
uniform float u_seed;
uniform vec2 u_res;
uniform vec2 u_sizeA;
uniform vec2 u_sizeB;
uniform float u_mode;
uniform float u_dir;

vec2 coverUv(vec2 uv, vec2 img) {
  float ca = u_res.x / u_res.y;
  float ia = img.x / img.y;
  vec2 s = vec2(1.0);
  if (ca > ia) { s = vec2(1.0, ia / ca); }
  else { s = vec2(ca / ia, 1.0); }
  return (uv - 0.5) * s + 0.5;
}

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

void main() {
  float p = clamp(u_progress, 0.0, 1.0);
  float wave = sin(p * 3.14159265);

  vec2 zuv = (v_uv - 0.5) * (1.0 - 0.045 * wave) + 0.5;
  vec2 uvA = coverUv(zuv, u_sizeA);
  vec2 uvB = coverUv(zuv, u_sizeB);

  vec3 col;
  if (u_mode > 0.5) {
    // WHIP PAN — outgoing smears out of frame, incoming whips in,
    // a warm light band sweeps through the frame mid-transition.
    vec2 offA = vec2(u_dir * p * 0.5, 0.0);
    vec2 offB = vec2(u_dir * (p - 1.0) * 0.5, 0.0);
    vec3 cA = vec3(0.0);
    vec3 cB = vec3(0.0);
    for (int i = 0; i < 5; i++) {
      float f = float(i) / 4.0 - 0.5;
      vec2 smear = vec2(f * wave * 0.09, f * wave * 0.012);
      cA += texture2D(u_texA, uvA + offA + smear * (1.0 - p * 0.4)).rgb;
      cB += texture2D(u_texB, uvB + offB + smear * p).rgb;
    }
    cA /= 5.0;
    cB /= 5.0;
    col = mix(cA, cB, p);
    float bx = u_dir > 0.0 ? p : 1.0 - p;
    float band = pow(max(0.0, 1.0 - abs(zuv.x - bx) * 4.5), 3.0) * wave;
    col += vec3(0.95, 0.84, 0.60) * band * 0.5;
  } else {
    // DISPLACEMENT — noise warp + directional smear + chromatic split
    float n1 = noise(zuv * 3.0 + u_seed);
    float n2 = noise(zuv * 3.0 + u_seed + vec2(19.7, 7.3));
    vec2 disp = vec2(n1 - 0.5, n2 - 0.5) * 0.5 * wave;

    vec3 cA = vec3(0.0);
    vec3 cB = vec3(0.0);
    for (int i = 0; i < 4; i++) {
      float f = float(i) / 3.0 - 0.5;
      vec2 off = vec2(f, f * 0.4) * 0.055 * wave;
      cA += texture2D(u_texA, uvA + disp * (0.35 + 0.65 * p) + off * (1.0 - p)).rgb;
      cB += texture2D(u_texB, uvB - disp * (0.35 + 0.65 * (1.0 - p)) + off * p).rgb;
    }
    cA /= 4.0;
    cB /= 4.0;

    float ca = wave * 0.014;
    cB.r = texture2D(u_texB, uvB + vec2(ca, 0.0)).r;
    cB.b = texture2D(u_texB, uvB - vec2(ca, 0.0)).b;

    col = mix(cA, cB, p);
  }

  float vig = 1.0 - 0.16 * smoothstep(0.45, 1.05, length(v_uv - 0.5));
  gl_FragColor = vec4(col * vig, 1.0);
}}`;

function compile(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export class DisplacementStage {
  available = false;
  /** Fires after the first textured frame has been drawn. */
  onFirstFrame: (() => void) | null = null;

  private canvas: HTMLCanvasElement;
  private gl: WebGLRenderingContext | null = null;
  private program: WebGLProgram | null = null;
  private uniforms: Record<string, WebGLUniformLocation | null> = {};
  private slots: Slot[] = [
    { tex: null, w: 1, h: 1 },
    { tex: null, w: 1, h: 1 },
  ];
  private placeholder: WebGLTexture | null = null;
  private front = 0;
  private progress = 0;
  private seed = 0;
  private mode = 0;
  private dir = 1;
  private raf = 0;
  private busy = false;
  private pending: { src: string; duration: number; mode: number; dir: number } | null = null;
  private destroyed = false;
  private frameNotified = false;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const gl = canvas.getContext("webgl", {
      antialias: false,
      alpha: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
    }) as WebGLRenderingContext | null;
    if (!gl) return;
    this.gl = gl;

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    this.program = program;

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );
    const loc = gl.getAttribLocation(program, "a_pos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    ["u_texA", "u_texB", "u_progress", "u_seed", "u_res", "u_sizeA", "u_sizeB", "u_mode", "u_dir"].forEach((name) => {
      this.uniforms[name] = gl.getUniformLocation(program, name);
    });

    // 1x1 black placeholder so empty slots never sample an incomplete texture.
    const ph = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, ph);
    gl.texImage2D(
      gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE,
      new Uint8Array([21, 21, 21, 255])
    );
    this.placeholder = ph;

    this.available = true;
    this.resize();
  }

  private upload(slotIndex: number, img: HTMLImageElement) {
    const gl = this.gl;
    if (!gl) return;
    const slot = this.slots[slotIndex];
    const tex = slot.tex ?? gl.createTexture();
    if (!tex) return;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    slot.tex = tex;
    slot.w = img.naturalWidth || 1;
    slot.h = img.naturalHeight || 1;
  }

  resize() {
    const gl = this.gl;
    if (!gl || this.destroyed) return;
    const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 901 ? 1.5 : 1.75);
    const w = Math.max(1, Math.round(this.canvas.clientWidth * dpr));
    const h = Math.max(1, Math.round(this.canvas.clientHeight * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    this.render();
  }

  private render() {
    const gl = this.gl;
    if (!gl || !this.program || this.destroyed) return;
    const front = this.slots[this.front];
    const back = this.slots[1 - this.front];

    gl.useProgram(this.program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, front.tex ?? this.placeholder);
    gl.uniform1i(this.uniforms.u_texA, 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, back.tex ?? this.placeholder);
    gl.uniform1i(this.uniforms.u_texB, 1);

    gl.uniform1f(this.uniforms.u_progress, this.progress);
    gl.uniform1f(this.uniforms.u_seed, this.seed);
    gl.uniform1f(this.uniforms.u_mode, this.mode);
    gl.uniform1f(this.uniforms.u_dir, this.dir);
    gl.uniform2f(this.uniforms.u_res, this.canvas.width, this.canvas.height);
    gl.uniform2f(this.uniforms.u_sizeA, front.w, front.h);
    gl.uniform2f(this.uniforms.u_sizeB, back.w, back.h);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    if (!this.frameNotified && front.tex) {
      this.frameNotified = true;
      this.onFirstFrame?.();
    }
  }

  /** Load and display an image immediately (no transition). */
  async setImage(src: string): Promise<boolean> {
    if (!this.available || this.destroyed) return false;
    const img = await loadImage(src);
    if (!img || this.destroyed) return false;
    this.upload(this.front, img);
    this.progress = 0;
    this.render();
    return true;
  }

  /** Cross-displace to a new image. Latest request wins while busy. */
  transitionTo(src: string, duration = 1150, opts: { mode?: number; dir?: number } = {}): Promise<boolean> {
    if (!this.available || this.destroyed) return Promise.resolve(false);
    const mode = opts.mode ?? 0;
    const dir = opts.dir ?? 1;
    if (this.busy) {
      this.pending = { src, duration, mode, dir };
      return Promise.resolve(true);
    }
    return this.runTransition(src, duration, mode, dir);
  }

  private async runTransition(src: string, duration: number, mode = 0, dir = 1): Promise<boolean> {
    const back = 1 - this.front;
    const img = await loadImage(src);
    if (!img || this.destroyed) return false;
    this.upload(back, img);

    this.busy = true;
    this.mode = mode;
    this.dir = dir;
    this.seed = Math.random() * 100;
    const start = performance.now();

    return new Promise<boolean>((resolve) => {
      const step = (now: number) => {
        if (this.destroyed) {
          resolve(false);
          return;
        }
        const t = Math.min(1, (now - start) / duration);
        this.progress = easeInOutCubic(t);
        this.render();
        if (t < 1) {
          this.raf = requestAnimationFrame(step);
        } else {
          this.front = back;
          this.progress = 0;
          this.busy = false;
          this.render();
          resolve(true);
          if (this.pending && !this.destroyed) {
            const next = this.pending;
            this.pending = null;
            void this.runTransition(next.src, next.duration, next.mode, next.dir);
          }
        }
      };
      this.raf = requestAnimationFrame(step);
    });
  }

  destroy() {
    this.destroyed = true;
    cancelAnimationFrame(this.raf);
    this.busy = false;
    this.pending = null;
    const gl = this.gl;
    if (gl) {
      const ext = gl.getExtension("WEBGL_lose_context");
      ext?.loseContext();
    }
    this.available = false;
    this.gl = null;
    this.program = null;
  }
}

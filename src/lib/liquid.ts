// A drop of liquid glass over two pictures: the first is seen outside the drop, the second through it.
const VERTEX = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
const FRAGMENT = `precision highp float;
uniform vec2 size; uniform float scale, time, dark; uniform vec3 drops[3]; uniform sampler2D outside, inside; uniform vec3 paper;
float melt(float a, float b, float k){ float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
float drop(vec2 p, vec3 c, float s){ vec2 q = p - c.xy; float a = atan(q.y, q.x); return length(q) - c.z * (1. + .022 * sin(a * 2. + time * 1.1 + s) + .014 * sin(a * 3. - time * 1.6 + s)); }
float field(vec2 p){ float k = drops[0].z * .75; return melt(melt(drop(p, drops[0], 0.), drop(p, drops[1], 2.), k), drop(p, drops[2], 4.), k); }
vec3 see(sampler2D t, vec2 p){ vec4 c = texture2D(t, p / size); return c.rgb + paper * (1. - c.a); }
void main(){
  vec2 p = vec2(gl_FragCoord.x, size.y * scale - gl_FragCoord.y) / scale;
  float d = field(p); vec3 col = see(outside, p);
  if (d > 0.) col -= (1. - dark) * .10 * exp(-field(p - vec2(0., 14.)) * .04) * step(0., d);
  float cover = smoothstep(.8, -.8, d);
  if (cover > 0.) {
    vec2 n = normalize(vec2(field(p + vec2(1., 0.)) - field(p - vec2(1., 0.)), field(p + vec2(0., 1.)) - field(p - vec2(0., 1.))) + 1e-5);
    float edge = drops[0].z * .5, deep = clamp(-d / edge, 0., 1.), bend = pow(1. - deep, 2.4);
    vec2 q = mix(p, drops[0].xy, .06 * deep), push = n * bend * edge * 1.25;
    vec3 g = see(inside, q - push);
    float light = pow(abs(dot(n, normalize(vec2(-.55, -.85)))), 2.5), rim = pow(1. - deep, 9.);
    g = mix(g, vec3(1.), .035 * dark + .25 * (1. - dark) * bend);
    g += rim * (light * .75 + .10) * mix(.35, 1., dark);
    g -= (1. - dark) * rim * .16 * (1.2 - light);
    g += dark * bend * .05;
    col = mix(col, g, cover);
  }
  gl_FragColor = vec4(col, 1.);
}`;
export type Paint = (ctx: CanvasRenderingContext2D, through: boolean) => void;

export function liquid(canvas: HTMLCanvasElement, paint: Paint) {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
  if (!gl) return null;
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(program, 0, "a");
  gl.vertexAttribPointer(gl.getAttribLocation(program, "a"), 2, gl.FLOAT, false, 0, 0);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const where = { size: at("size"), scale: at("scale"), time: at("time"), dark: at("dark"), drops: at("drops"), paper: at("paper") };
  const pictures = ["outside", "inside"].map((name, i) => {
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.uniform1i(at(name), i);
    return document.createElement("canvas");
  });
  return {
    /** Draws both pictures again: after a resize or a change of theme */
    paint() {
      const { clientWidth: w, clientHeight: h } = canvas;
      const scale = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
      gl.viewport(0, 0, canvas.width, canvas.height);
      const dark = document.documentElement.classList.contains("dark");
      gl.uniform2f(where.size, w, h);
      gl.uniform1f(where.scale, scale);
      gl.uniform1f(where.dark, dark ? 1 : 0);
      const paper = (getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g) ?? ["10", "10", "10"]).slice(0, 3).map((n) => Number(n) / 255);
      gl.uniform3f(where.paper, paper[0], paper[1], paper[2]);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      pictures.forEach((picture, i) => {
        picture.width = canvas.width;
        picture.height = canvas.height;
        const ctx = picture.getContext("2d")!;
        ctx.scale(scale, scale);
        paint(ctx, i === 1);
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
      });
    },
    draw(time: number, drops: number[]) {
      gl.uniform1f(where.time, time);
      gl.uniform3fv(where.drops, drops);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

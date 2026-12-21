/* ==========================================================================
   SanebyDesign — lightbox paper sheets (Three.js)
   Loaded on demand by lightbox.js. Draws artwork as sheets of paper that bend
   while they fly and curl when dragged. Positions are in CSS pixels, so a
   sheet can sit exactly on top of the matching element on the page.
   ========================================================================== */

import {
  WebGLRenderer,
  Scene,
  PerspectiveCamera,
  PlaneGeometry,
  ShaderMaterial,
  Mesh,
  Texture,
  SRGBColorSpace,
  LinearFilter,
  LinearMipmapLinearFilter,
} from "../vendor/three.module.js";

const DISTANCE = 1200; // camera distance in px; lower means stronger perspective

const vertexShader = /* glsl */ `
  uniform vec2 uSize;
  uniform float uBend;
  uniform float uCurl;
  uniform float uWave;
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vPos;

  #define PI 3.14159265

  void main() {
    vUv = uv;
    vec3 p = vec3(position.xy * uSize, 0.0);

    /* Bow toward the viewer, strongest in the middle */
    p.z += uBend * sin(uv.x * PI) * sin(uv.y * PI);

    /* Curl: the edge facing the direction of travel lifts and rolls back,
       a little more at the top corner, like paper picked up by one corner */
    float edge = uCurl > 0.0 ? uv.x : 1.0 - uv.x;
    float lift = pow(edge, 2.6) * abs(uCurl) * (0.75 + 0.35 * uv.y);
    p.z += lift * uSize.x * 0.42;
    p.x -= sign(uCurl) * lift * lift * uSize.x * 0.18;

    /* A soft ripple while the sheet is moving */
    p.z += uWave * sin(uv.x * 5.0 + uTime * 2.4) * sin(uv.y * 3.14159) * 14.0;

    vPos = p;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D uTexture;
  uniform vec2 uSize;
  uniform vec2 uImage;
  uniform float uAlpha;
  varying vec2 vUv;
  varying vec3 vPos;

  void main() {
    /* object-fit: cover, so the crop matches the frame on the page */
    float scale = max(uSize.x / uImage.x, uSize.y / uImage.y);
    vec2 uv = (vUv - 0.5) * uSize / (uImage * scale) + 0.5;
    vec4 color = texture2D(uTexture, uv);

    /* Light the folds: brighter where the paper faces the light, darker in the
       troughs; a flat sheet stays exactly its own colour */
    vec3 normal = normalize(cross(dFdx(vPos), dFdy(vPos)));
    vec3 light = normalize(vec3(-0.35, 0.5, 1.0));
    float shade = 1.0 + (dot(normal, light) - light.z) * 0.9;

    gl_FragColor = vec4(color.rgb * clamp(shade, 0.55, 1.2), color.a * uAlpha);
    #include <colorspace_fragment>
  }
`;

export function createStage(canvas) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = SRGBColorSpace;

  const scene = new Scene();
  const camera = new PerspectiveCamera(45, 1, 10, DISTANCE * 4);
  camera.position.z = DISTANCE;

  const geometry = new PlaneGeometry(1, 1, 48, 48);
  const textures = new Map();
  const sheets = new Set();
  let width = 0;
  let height = 0;

  const resize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height); // also sizes the canvas element to the window
    camera.aspect = width / height;
    camera.fov = (2 * Math.atan(height / 2 / DISTANCE) * 180) / Math.PI; // 1 unit = 1 CSS px at z = 0
    camera.updateProjectionMatrix();
  };
  resize();

  const textureFor = (image) => {
    const key = image.currentSrc || image.src;
    if (!textures.has(key)) {
      const texture = new Texture(image);
      texture.colorSpace = SRGBColorSpace;
      texture.minFilter = LinearMipmapLinearFilter;
      texture.magFilter = LinearFilter;
      texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
      texture.needsUpdate = true;
      textures.set(key, texture);
    }
    return textures.get(key);
  };

  /* A sheet showing one image. state: { x, y, w, h, rot, bend, curl, wave, alpha }
     with x/y the centre in viewport px and rot in degrees. */
  const sheet = (image) => {
    const uniforms = {
      uTexture: { value: textureFor(image) },
      uSize: { value: [1, 1] },
      uImage: { value: [image.naturalWidth || 1, image.naturalHeight || 1] },
      uBend: { value: 0 },
      uCurl: { value: 0 },
      uWave: { value: 0 },
      uTime: { value: 0 },
      uAlpha: { value: 1 },
    };
    const material = new ShaderMaterial({ uniforms, vertexShader, fragmentShader, transparent: true, depthTest: false });
    const mesh = new Mesh(geometry, material);
    scene.add(mesh);

    const self = {
      set(state) {
        uniforms.uSize.value = [state.w, state.h];
        uniforms.uBend.value = state.bend || 0;
        uniforms.uCurl.value = state.curl || 0;
        uniforms.uWave.value = state.wave || 0;
        uniforms.uAlpha.value = state.alpha ?? 1;
        mesh.position.set(state.x - width / 2, height / 2 - state.y, 0);
        mesh.rotation.z = (-(state.rot || 0) * Math.PI) / 180;
        mesh.renderOrder = state.order || 0;
        return self;
      },
      remove() {
        scene.remove(mesh);
        material.dispose();
        sheets.delete(self);
      },
      uniforms,
    };
    sheets.add(self);
    return self;
  };

  const render = (time) => {
    sheets.forEach((s) => (s.uniforms.uTime.value = time));
    renderer.render(scene, camera);
  };

  return {
    sheet,
    render,
    resize,
    clear() {
      [...sheets].forEach((s) => s.remove());
      renderer.clear();
    },
  };
}

import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { createMonotoneTrack, type EnergyKeyframe } from './energyFibresMath';
import {
  bokehFragmentShader,
  bokehVertexShader,
  strandFragmentShader,
  strandVertexShader,
  toneCurveShader,
  wallFragmentShader,
  wallVertexShader,
} from './energyFibresShaders';

export interface EnergySceneFrame {
  storyTime: number;
  time: number;
  introTime: number;
  reducedMotion: boolean;
}

type UniformMap = Record<string, THREE.IUniform>;
type SeedKind = 'hero' | 'brush' | 'ordered';

interface SeedData {
  first: Float32Array;
  second: Float32Array;
}

interface StrandSystem {
  mesh: THREE.Mesh;
  uniforms: UniformMap;
  wall?: THREE.Points;
}

const track = (keys: readonly EnergyKeyframe[]) => createMonotoneTrack(keys);
const T = {
  dolly: track([[3.2, 0], [3.6, 0.5], [4, 2.4], [4.4, 3.2], [5.4, 3.5], [7, 1.2], [9, 0], [22.6, 0]]),
  yaw: track([[3.2, 0], [4.6, 0.18], [7, 0.05], [12, 0], [22.6, 0]]),
  heroLength: track([[3.2, 2.1], [7, 2.1], [9, 1.5], [11.6, 1.2], [22.6, 1.2]]),
  heroSpread: track([[3.2, 2.05], [7, 2.05], [8.4, 0.78], [9.2, 1], [11.6, 1], [22.6, 1]]),
  heroOriginY: track([[3.2, 0.55], [4.6, 0.3], [7, 0.3], [9.2, 0.5], [22.6, 0.5]]),
  heroWave: track([[3.2, 0.012], [4.6, 0.23], [7, 0.23], [8.4, 0.06], [22.6, 0.06]]),
  heroCurl: track([[3.2, 0], [4.6, 0.35], [7, 0.35], [8.4, 0.1], [22.6, 0.1]]),
  heroDroop: track([[3.2, 0.1], [4.6, 0.35], [7, 0.35], [9, 0.1], [22.6, 0.1]]),
  heroOpacity: track([[3.2, 1], [7, 1], [8.4, 0.75], [9.2, 0.75], [11.6, 0], [22.6, 0]]),
  heroDensity: track([[3.2, 1], [7, 1], [8.4, 0.3], [22.6, 0.3]]),
  wallX: track([[3.2, 0.47], [3.6, 0.48], [4.6, 0.53], [7, 0.55], [22.6, 0.55]]),
  heroWallOpacity: track([[3.2, 0], [3.4, 1], [7.2, 1], [8.2, 0], [22.6, 0]]),
  brushWallX: track([[8.5, 0.38], [9.05, 0.38], [9.1, 0.49], [9.25, 0.52], [9.8, 0.58], [10.5, 0.62], [11.5, 0.7], [22.6, 0.7]]),
  brushWallOpacity: track([[8.5, 0], [8.55, 0.35], [9, 1], [10.4, 1], [11.2, 0], [22.6, 0]]),
  brushReveal: track([[3.2, 0], [4.6, 0], [4.7, 0.2], [4.85, 0.38], [5, 0.52], [5.2, 0.68], [5.5, 0.86], [5.9, 1], [22.6, 1]]),
  brushLength: track([[4.6, 1.3], [7, 1.3], [9.2, 1.8], [12, 2.2], [22.6, 2.2]]),
  brushSpread: track([[4.6, 1], [7, 1.1], [8.2, 1.8], [9.2, 2.2], [22.6, 2.2]]),
  brushDroop: track([[4.6, 2.2], [7, 2], [7.6, 0.9], [8.2, 0.2], [9.2, 0.1], [22.6, 0.1]]),
  brushOriginX: track([[4.6, 0.55], [7, 0.6], [9.2, 1.08], [22.6, 1.08]]),
  brushOriginY: track([[4.6, 0.5], [7, 0.5], [9.2, 0.18], [22.6, 0.18]]),
  brushOpacity: track([[4.6, 0], [4.7, 1], [11.5, 1], [12.4, 0], [22.6, 0]]),
  beamReveal: track([[9, 0], [9.3, 0.2], [9.6, 0.45], [10, 0.8], [10.4, 1], [22.6, 1]]),
  beamLength: track([[9, 1.4], [12, 2.4], [22.6, 2.4]]),
  beamSpread: track([[9, 0.04], [10, 0.4], [12, 0.09], [22.6, 0.09]]),
  beamOriginX: track([[9, 0.52], [9.8, 0.58], [10.5, 0.62], [11.5, 0.66], [12, 0.5], [22.6, 0.5]]),
  beamRoll: track([[9, 0], [12, -0.35], [12.4, -0.52], [12.8, -0.7], [13.1, -1.15], [13.4, -1.8], [13.7, -2.62], [14, -3.1], [14.5, -Math.PI], [22.6, -Math.PI]]),
  beamOpacity: track([[9, 0], [9.3, 1], [12, 1], [14.5, 0], [22.6, 0]]),
  hourglassRadius: track([[12, 0.62], [13.4, 0.62], [14.5, 1.35], [15.7, 1.35], [16.4, 0.03], [22.6, 0.03]]),
  hourglassTwist: track([[12, 0.6], [13.4, 0.6], [14.5, 2.75], [15.7, 2.75], [16.4, 0], [22.6, 0]]),
  hourglassRoll: track([[12, -Math.PI], [14.5, -Math.PI], [16.4, 0], [22.6, 0]]),
  hourglassOpacity: track([[12, 0], [12.4, 1], [15.7, 1], [16.4, 0], [22.6, 0]]),
  tubeScale: track([[16, 0.7], [16.8, 0.82], [17.2, 0.98], [17.6, 1.08], [18, 1.22], [18.4, 1.5], [18.6, 1.9], [22.6, 1.9]]),
  tubePush: track([[16, 0], [16.8, 0.6], [17.2, 0.9], [17.6, 1.4], [18, 3], [18.4, 4.4], [22.6, 4.4]]),
  tubeDriftX: track([[16, 0], [18.4, 0.7], [22.6, 0.7]]),
  tubeDriftY: track([[16, 0], [18.4, -0.25], [22.6, -0.25]]),
  tubeTilt: track([[16, 0], [18.4, 0.9], [22.6, 0.9]]),
  tubeOpacity: track([[15.7, 0], [16, 1], [18.2, 1], [18.6, 0], [22.6, 0]]),
  irisInner: track([[18.55, 0.03], [18.8, 0.04], [19.2, 0.09], [19.6, 0.16], [20.2, 0.32], [22.6, 0.32]]),
  irisOuter: track([[18.55, 0.05], [18.8, 0.09], [19.2, 0.19], [19.6, 0.45], [20.2, 0.95], [22.6, 0.95]]),
  irisTilt: track([[18.55, 0.8], [20.2, 0.5], [22.6, 0.5]]),
  irisDriftY: track([[18.55, 0], [20.2, 0.1], [22.6, 0.1]]),
  irisOpacity: track([[18.55, 0], [18.7, 1], [22.6, 1]]),
  lineReveal: track([[4.15, 0], [4.6, 1], [22.6, 1]]),
  lineOpacity: track([[4.15, 0], [4.25, 1], [4.6, 1], [4.8, 0], [22.6, 0]]),
  nodeScale: track([[4.15, 0], [4.35, 1], [4.6, 1], [4.8, 0], [22.6, 0]]),
  bokehStory: track([[3.2, 1], [3.3, 1], [4.6, 0], [22.6, 0]]),
  introReveal: track([[0.2, 0], [0.4, 0.26], [0.6, 0.43], [1, 0.72], [1.5, 0.9], [2.1, 1], [10, 1]]),
  introDensity: track([[0.3, 0.3], [2, 1], [10, 1]]),
  introBokeh: track([[0.9, 0], [1.8, 1], [10, 1]]),
} as const;

function randomSource(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function makeSeeds(count: number, kind: SeedKind): SeedData {
  const random = randomSource(kind === 'hero' ? 0x71f3a2 : kind === 'brush' ? 0x29bd41 : 0x51c9e7);
  const first = new Float32Array(count * 4);
  const second = new Float32Array(count * 4);
  for (let index = 0; index < count; index += 1) {
    let angle = random();
    if (kind === 'ordered') angle = index / count;
    else if (kind === 'hero' && index % 100 < 55) angle = Math.round(angle * 6) / 6;
    else if (kind === 'brush') angle = index % 2 === 0 ? random() * 0.48 : 0.52 + random() * 0.48;
    first.set([angle, random(), random(), random()], index * 4);
    second.set([random(), random(), random(), random()], index * 4);
  }
  return { first, second };
}

function makeUniforms(mode: number): UniformMap {
  return {
    uTime: { value: 0 }, uStory: { value: 3.2 }, uMode: { value: mode },
    uReveal: { value: 1 }, uDensity: { value: 1 }, uLength: { value: 1.5 },
    uSpread: { value: 1.5 }, uOriginX: { value: 1 }, uOriginY: { value: 0.5 },
    uWallX: { value: 0.5 }, uWallY: { value: 0.5 }, uWallOpacity: { value: 0 },
    uWave: { value: 0.1 }, uCurl: { value: 0 }, uDroop: { value: 0 },
    uRoll: { value: 0 }, uTwist: { value: 0 }, uRadius: { value: 0.1 },
    uScale: { value: 1 }, uPush: { value: 0 }, uDriftX: { value: 0 }, uDriftY: { value: 0 },
    uTilt: { value: 0 }, uInnerRadius: { value: 0.03 }, uOuterRadius: { value: 0.5 },
    uFocus: { value: 6 }, uDof: { value: 0.01 }, uWidth: { value: 1.2 },
    uDpr: { value: 1 }, uPixelWorld: { value: 0.001 }, uOpacity: { value: 0 },
    uPortrait: { value: 0 }, uHalfWidth: { value: 1 }, uHalfHeight: { value: 1 },
    uHighlight: { value: new THREE.Color('#f7e6c4') },
    uGold: { value: new THREE.Color('#e7bd64') },
    uDeep: { value: new THREE.Color('#a56e36') },
  };
}

function strandGeometry(count: number, seeds: SeedData, segments = 96) {
  const vertices: number[] = [];
  const indices: number[] = [];
  for (let segment = 0; segment <= segments; segment += 1) {
    const t = segment / segments;
    vertices.push(t, -1, 0, t, 1, 0);
    if (segment < segments) {
      const a = segment * 2;
      indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  }
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seeds.first, 4));
  geometry.setAttribute('aSeed2', new THREE.InstancedBufferAttribute(seeds.second, 4));
  geometry.instanceCount = count;
  return geometry;
}

function pointsGeometry(count: number, seeds: SeedData) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(count * 3), 3));
  geometry.setAttribute('aSeed', new THREE.Float32BufferAttribute(seeds.first, 4));
  geometry.setAttribute('aSeed2', new THREE.Float32BufferAttribute(seeds.second, 4));
  return geometry;
}

function additiveMaterial(uniforms: UniformMap, vertexShader: string, fragmentShader: string) {
  return new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    side: THREE.DoubleSide,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneFactor,
    blendEquation: THREE.AddEquation,
    blendSrcAlpha: THREE.OneFactor,
    blendDstAlpha: THREE.OneFactor,
    blendEquationAlpha: THREE.AddEquation,
  });
}

function createStrandSystem(count: number, mode: number, kind: SeedKind, segments = 96): StrandSystem {
  const seeds = makeSeeds(count, kind);
  const uniforms = makeUniforms(mode);
  const geometry = strandGeometry(count, seeds, segments);
  const material = additiveMaterial(uniforms, strandVertexShader, strandFragmentShader);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  const system: StrandSystem = { mesh, uniforms };
  if (mode === 0 || mode === 1) {
    const wallCount = Math.min(300, count);
    const wallSeeds: SeedData = {
      first: seeds.first.slice(0, wallCount * 4),
      second: seeds.second.slice(0, wallCount * 4),
    };
    const wallGeometry = pointsGeometry(wallCount, wallSeeds);
    const wallMaterial = additiveMaterial(uniforms, wallVertexShader, wallFragmentShader);
    const wall = new THREE.Points(wallGeometry, wallMaterial);
    wall.frustumCulled = false;
    system.wall = wall;
  }
  return system;
}

function setUniforms(uniforms: UniformMap, values: Record<string, number>) {
  for (const [key, value] of Object.entries(values)) {
    if (uniforms[key]) uniforms[key].value = value;
  }
}

function floatTargetSupported(renderer: THREE.WebGLRenderer) {
  return renderer.capabilities.isWebGL2 && renderer.extensions.has('EXT_color_buffer_float');
}

/** Owns all GPU resources for the homepage film. */
export class EnergyFibresScene {
  readonly renderer: THREE.WebGLRenderer;
  readonly floatTarget: boolean;
  private readonly scene = new THREE.Scene();
  private readonly camera: THREE.PerspectiveCamera;
  private readonly composer: EffectComposer;
  private readonly systems: StrandSystem[];
  private readonly bokeh: THREE.Points;
  private readonly bokehUniforms: UniformMap;
  private readonly line: THREE.Line;
  private readonly node: THREE.Mesh;
  private readonly stageColor = new THREE.Color('#0e0904');
  private width = 1;
  private height = 1;
  private halfWidth = 1;
  private halfHeight = 1;

  constructor(canvas: HTMLCanvasElement, context: WebGL2RenderingContext) {
    this.renderer = new THREE.WebGLRenderer({ canvas, context, antialias: false, alpha: false, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.NoToneMapping;
    // Keep the render buffer black. The final shader composites the exact
    // stage colour once, rather than tone-mapping the background twice.
    this.renderer.setClearColor(0x000000, 1);
    this.scene.background = null;
    this.floatTarget = floatTargetSupported(this.renderer);
    canvas.dataset.energyRenderer = this.floatTarget ? 'webgl2-rgba16f' : 'webgl2-rgba8';

    this.camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    this.camera.position.set(0, 0, 6);

    const hero = createStrandSystem(300, 0, 'hero');
    const brush = createStrandSystem(460, 1, 'brush');
    const beam = createStrandSystem(250, 2, 'ordered', 64);
    const hourglass = createStrandSystem(72, 3, 'ordered', 64);
    const tube = createStrandSystem(72, 4, 'ordered', 64);
    const iris = createStrandSystem(720, 5, 'ordered', 32);
    this.systems = [hero, brush, beam, hourglass, tube, iris];
    for (const system of this.systems) {
      this.scene.add(system.mesh);
      if (system.wall) this.scene.add(system.wall);
    }

    const bokehSeeds = makeSeeds(30, 'ordered');
    this.bokehUniforms = {
      uTime: { value: 0 }, uOpacity: { value: 0 }, uDpr: { value: 1 },
      uHalfWidth: { value: 1 }, uHalfHeight: { value: 1 }, uPortrait: { value: 0 },
    };
    this.bokeh = new THREE.Points(
      pointsGeometry(30, bokehSeeds),
      additiveMaterial(this.bokehUniforms, bokehVertexShader, bokehFragmentShader),
    );
    this.bokeh.frustumCulled = false;
    this.scene.add(this.bokeh);

    const lineGeometry = new THREE.BufferGeometry();
    lineGeometry.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(6), 3));
    this.line = new THREE.Line(lineGeometry, new THREE.LineBasicMaterial({
      color: new THREE.Color('#f7e6c4'), transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    this.line.frustumCulled = false;
    this.scene.add(this.line);
    this.node = new THREE.Mesh(
      new THREE.CircleGeometry(1, 32),
      new THREE.MeshBasicMaterial({ color: new THREE.Color('#f7e6c4'), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
    );
    this.node.frustumCulled = false;
    this.scene.add(this.node);

    const target = new THREE.WebGLRenderTarget(1, 1, {
      type: this.floatTarget ? THREE.HalfFloatType : THREE.UnsignedByteType,
      format: THREE.RGBAFormat,
      depthBuffer: true,
    });
    this.composer = new EffectComposer(this.renderer, target);
    this.composer.setPixelRatio(this.renderer.getPixelRatio());
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.38, 0.35, 0.3);
    // UnrealBloomPass creates half-float targets by default. Reconfigure its
    // internal chain before the first render for RGBA8-capable WebGL2 devices.
    const bloomTargets = [bloom.renderTargetBright, ...bloom.renderTargetsHorizontal, ...bloom.renderTargetsVertical];
    for (const bloomTarget of bloomTargets) {
      bloomTarget.texture.type = this.floatTarget ? THREE.HalfFloatType : THREE.UnsignedByteType;
      bloomTarget.texture.format = THREE.RGBAFormat;
      bloomTarget.texture.needsUpdate = true;
    }
    this.composer.addPass(bloom);
    const tone = new ShaderPass(toneCurveShader);
    tone.uniforms.uStage.value = this.stageColor;
    this.composer.addPass(tone);
    this.composer.addPass(new OutputPass());
  }

  resize(width: number, height: number) {
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    const dpr = Math.min(window.devicePixelRatio || 1, 1.6);
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(this.width, this.height, false);
    this.composer.setPixelRatio(dpr);
    this.composer.setSize(this.width, this.height);
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
    this.halfHeight = Math.tan(THREE.MathUtils.degToRad(15)) * 6;
    this.halfWidth = this.halfHeight * this.camera.aspect;
    const portrait = this.width <= 820 || this.height > this.width ? 1 : 0;
    for (const system of this.systems) {
      setUniforms(system.uniforms, { uDpr: dpr, uHalfWidth: this.halfWidth, uHalfHeight: this.halfHeight, uPixelWorld: (2 * this.halfHeight) / this.height, uPortrait: portrait });
    }
    setUniforms(this.bokehUniforms, { uDpr: dpr, uHalfWidth: this.halfWidth, uHalfHeight: this.halfHeight, uPortrait: portrait });
  }

  update(frame: EnergySceneFrame) {
    const tau = frame.storyTime;
    const time = frame.reducedMotion ? 0 : frame.time;
    const introTime = frame.reducedMotion ? 10 : frame.introTime;
    const dolly = T.dolly(tau);
    this.camera.position.set(0, 0, 6 - dolly);
    this.camera.lookAt(0, 0, 0);
    this.camera.rotateY(T.yaw(tau));
    const common = { uTime: time, uStory: tau, uDpr: this.renderer.getPixelRatio(), uHalfWidth: this.halfWidth, uHalfHeight: this.halfHeight, uPixelWorld: (2 * this.halfHeight) / this.height, uPortrait: this.width <= 820 || this.height > this.width ? 1 : 0 };
    const hero = this.systems[0];
    setUniforms(hero.uniforms, {
      ...common, uReveal: T.introReveal(introTime), uDensity: T.introDensity(introTime) * T.heroDensity(tau),
      uLength: T.heroLength(tau), uSpread: T.heroSpread(tau), uOriginX: 1, uOriginY: T.heroOriginY(tau),
      uWallX: T.wallX(tau), uWallOpacity: T.heroWallOpacity(tau), uWave: T.heroWave(tau), uCurl: T.heroCurl(tau),
      uDroop: T.heroDroop(tau), uOpacity: T.heroOpacity(tau), uFocus: 6 - dolly * 0.9, uDof: 0.012, uWidth: 1.15,
    });
    const brush = this.systems[1];
    setUniforms(brush.uniforms, {
      ...common, uReveal: T.brushReveal(tau), uDensity: 1, uLength: T.brushLength(tau), uSpread: T.brushSpread(tau),
      uOriginX: T.brushOriginX(tau), uOriginY: T.brushOriginY(tau), uWallX: T.brushWallX(tau), uWallOpacity: T.brushWallOpacity(tau) * T.brushOpacity(tau),
      uWave: 0.12, uCurl: 0.2, uDroop: T.brushDroop(tau), uRoll: T.beamRoll(tau) * 0.15,
      uOpacity: T.brushOpacity(tau), uFocus: tau < 8.2 ? 8.8 : 7.9, uDof: 0.018, uWidth: 1.35,
    });
    const beam = this.systems[2];
    setUniforms(beam.uniforms, {
      ...common, uReveal: T.beamReveal(tau), uDensity: 1, uLength: T.beamLength(tau), uSpread: T.beamSpread(tau),
      uOriginX: T.beamOriginX(tau), uOriginY: 0.5, uWave: 0.08, uCurl: 0.08, uDroop: 0.1,
      uRoll: T.beamRoll(tau), uOpacity: T.beamOpacity(tau), uFocus: 6, uDof: 0.008, uWidth: 1.5,
    });
    const hourglass = this.systems[3];
    setUniforms(hourglass.uniforms, {
      ...common, uReveal: 1, uDensity: 1, uRadius: T.hourglassRadius(tau), uTwist: T.hourglassTwist(tau),
      uRoll: T.hourglassRoll(tau), uScale: 1, uTilt: 0.18, uOpacity: T.hourglassOpacity(tau), uFocus: 6, uDof: 0.012, uWidth: 2.4,
    });
    const tube = this.systems[4];
    setUniforms(tube.uniforms, {
      ...common, uReveal: 1, uDensity: 1, uRadius: 0.05, uScale: T.tubeScale(tau), uPush: T.tubePush(tau),
      uDriftX: T.tubeDriftX(tau), uDriftY: T.tubeDriftY(tau), uTilt: T.tubeTilt(tau), uOpacity: T.tubeOpacity(tau),
      uFocus: 6, uDof: 0.008, uWidth: 1.8,
    });
    const iris = this.systems[5];
    setUniforms(iris.uniforms, {
      ...common, uReveal: 1, uDensity: 1, uInnerRadius: T.irisInner(tau), uOuterRadius: T.irisOuter(tau),
      uScale: this.width <= 820 ? 0.68 : 0.86, uTilt: T.irisTilt(tau), uDriftY: T.irisDriftY(tau),
      uOpacity: T.irisOpacity(tau), uFocus: 6, uDof: 0.006, uWidth: 1.4,
    });
    setUniforms(this.bokehUniforms, { uTime: time, uOpacity: T.introBokeh(introTime) * T.bokehStory(tau) });

    // Inactive systems cost no vertex work. This is especially important on
    // mobile GPUs and on RGBA8 fallback devices.
    this.systems[0].mesh.visible = T.heroOpacity(tau) > 0.001 && T.introReveal(introTime) > 0.001;
    this.systems[1].mesh.visible = T.brushOpacity(tau) > 0.001 && T.brushReveal(tau) > 0.001;
    this.systems[2].mesh.visible = T.beamOpacity(tau) > 0.001 && T.beamReveal(tau) > 0.001;
    this.systems[3].mesh.visible = T.hourglassOpacity(tau) > 0.001;
    this.systems[4].mesh.visible = T.tubeOpacity(tau) > 0.001;
    this.systems[5].mesh.visible = T.irisOpacity(tau) > 0.001;
    if (this.systems[0].wall) this.systems[0].wall.visible = this.systems[0].mesh.visible && T.heroWallOpacity(tau) > 0.001;
    if (this.systems[1].wall) this.systems[1].wall.visible = this.systems[1].mesh.visible && T.brushWallOpacity(tau) > 0.001;
    this.bokeh.visible = T.introBokeh(introTime) * T.bokehStory(tau) > 0.001;

    const lineProgress = T.lineReveal(tau);
    const wallX = T.wallX(tau);
    const positions = this.line.geometry.getAttribute('position') as THREE.BufferAttribute;
    positions.setXYZ(0, this.halfWidth, 0, 0);
    positions.setXYZ(1, THREE.MathUtils.lerp(this.halfWidth, (wallX - 0.5) * 2 * this.halfWidth, lineProgress), 0, 0);
    positions.needsUpdate = true;
    (this.line.material as THREE.LineBasicMaterial).opacity = T.lineOpacity(tau);
    this.line.visible = T.lineOpacity(tau) > 0.001;
    this.node.position.set((wallX + 0.06 - 0.5) * 2 * this.halfWidth, 0, 0);
    this.node.scale.setScalar(Math.max(0.0001, T.nodeScale(tau) * 0.045));
    (this.node.material as THREE.MeshBasicMaterial).opacity = T.nodeScale(tau);
    this.node.visible = T.nodeScale(tau) > 0.001;
    this.composer.render();
  }

  dispose() {
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    this.scene.traverse((object) => {
      const renderable = object as THREE.Mesh;
      if (renderable.geometry) geometries.add(renderable.geometry);
      const material = renderable.material;
      if (Array.isArray(material)) material.forEach((item) => materials.add(item));
      else if (material) materials.add(material);
    });
    geometries.forEach((geometry) => geometry.dispose());
    materials.forEach((material) => material.dispose());
    this.composer.passes.forEach((pass) => pass.dispose());
    this.composer.renderTarget1.dispose();
    this.composer.renderTarget2.dispose();
    this.renderer.dispose();
  }
}

/** Return null instead of throwing when WebGL2 is unavailable or blocked. */
export function createEnergyFibresScene(canvas: HTMLCanvasElement): EnergyFibresScene | null {
  try {
    const context = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
    if (!context) return null;
    return new EnergyFibresScene(canvas, context);
  } catch {
    return null;
  }
}

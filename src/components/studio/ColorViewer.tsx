import type { JSX } from 'preact';
import { useEffect, useRef } from 'preact/hooks';
import type { BuiltPiece } from '../../studio/engine';
import type { Design } from '../../studio/types';

export interface Shown {
  design: Design;
  pieces: BuiltPiece[];
}
interface Props {
  shown: Shown | null;
  label: string;
  hint: string;
}
interface Scene {
  show: (shown: Shown) => void;
  dispose: () => void;
}
/** Space of the stand that stays under the sign, and thickness of the lamp front with its play, mm. */
const STAND_FLOOR = 3;
const FRONT = 2.6;

async function createScene(canvas: HTMLCanvasElement): Promise<Scene> {
  const THREE = await import('three');
  const { OrbitControls } = await import('three/examples/jsm/controls/OrbitControls.js');
  const isDark = () => document.documentElement.dataset.theme === 'dark';
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 5000);
  camera.up.set(0, 0, 1);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x9a9fa8, 2.1));
  const sun = new THREE.DirectionalLight(0xffffff, 1.9);
  scene.add(sun);
  let grid: InstanceType<typeof THREE.GridHelper> | null = null;
  let model: InstanceType<typeof THREE.Group> | null = null;
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = false;
  controls.enablePan = false;

  let queued = false;
  const render = () => {
    queued = false;
    // Light from the upper left of whoever looks, so the relief shows.
    sun.position.copy(camera.position).add(new THREE.Vector3(-1, 0, 1).multiplyScalar(camera.position.length() * 0.4));
    renderer.render(scene, camera);
  };
  const requestRender = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(render);
  };
  controls.addEventListener('change', requestRender);

  let size = new THREE.Vector3(1, 1, 1);
  const aim = (direction: InstanceType<typeof THREE.Vector3>) => {
    // Far enough for the whole piece on a narrow phone and on a wide screen.
    const half = Math.tan((camera.fov * Math.PI) / 360);
    const distance = Math.max(size.x / 2 / (half * camera.aspect), Math.max(size.z, size.y * 0.8) / 2 / half) * 1.18 + size.y / 2;
    camera.position.copy(controls.target).addScaledVector(direction, distance);
    camera.updateProjectionMatrix();
    controls.update();
  };
  let touched = false;
  controls.addEventListener('start', () => (touched = true));
  let home = new THREE.Vector3(0, -1, 1);
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (w === 0 || h === 0) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (model && !touched) aim(home);
    requestRender();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);

  const addGrid = (extent: number) => {
    if (grid) {
      scene.remove(grid);
      grid.dispose();
    }
    const dark = isDark();
    grid = new THREE.GridHelper(extent, extent / 10, dark ? 0x4a4f57 : 0xc4c8ce, dark ? 0x2c3035 : 0xe2e4e7);
    grid.rotation.x = Math.PI / 2;
    grid.position.z = -0.05;
    grid.userData.extent = extent;
    scene.add(grid);
  };
  const themeObserver = new MutationObserver(() => {
    if (grid) addGrid(grid.userData.extent);
    requestRender();
  });
  themeObserver.observe(document.documentElement, { attributeFilter: ['data-theme'] });

  const clear = () => {
    if (!model) return;
    scene.remove(model);
    model.traverse((o) => {
      const mesh = o as InstanceType<typeof THREE.Mesh>;
      if (!mesh.isMesh) return;
      mesh.geometry.dispose();
      (mesh.material as InstanceType<typeof THREE.Material>).dispose();
    });
  };

  let kind = '';
  return {
    show({ design, pieces }) {
      clear();
      model = new THREE.Group();
      const upright = design.product === 'lamp' || (design.product === 'sign' && design.option.mount === 'desk');
      const byId = new Map(pieces.map((p) => [p.id, p]));
      for (const piece of pieces) {
        const group = new THREE.Group();
        for (const part of piece.parts) {
          const geometry = new THREE.BufferGeometry();
          geometry.setAttribute('position', new THREE.BufferAttribute(part.vertProperties, 3));
          geometry.setIndex(new THREE.BufferAttribute(part.triVerts, 1));
          const color = design.colors[part.slot]!;
          const lit = design.product === 'lamp' && part.slot === 2;
          group.add(new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({
            color, flatShading: true, roughness: 0.7, metalness: 0, ...(lit ? { emissive: 0xffc46b, emissiveIntensity: 0.55 } : {}),
          })));
        }
        if (upright && piece.id !== 'stand') {
          group.rotation.x = Math.PI / 2;
          if (piece.id === 'front') group.position.set(0, -(byId.get('body')!.size[2] - FRONT), piece.size[1] / 2 + 1.7);
          else if (piece.id === 'body') group.position.z = piece.size[1] / 2;
          else group.position.set(0, piece.size[2] / 2, piece.size[1] / 2 + STAND_FLOOR);
        }
        model.add(group);
      }
      scene.add(model);
      const box = new THREE.Box3().setFromObject(model);
      size = box.getSize(new THREE.Vector3());
      box.getCenter(controls.target);
      addGrid(Math.ceil((Math.max(size.x, size.y) * 1.5) / 20) * 20);
      // Another product or another way to stand: look at it from the front again.
      const now = `${design.product} ${upright}`;
      if (now !== kind) touched = false;
      kind = now;
      home = (upright ? new THREE.Vector3(-0.42, -1, 0.3) : new THREE.Vector3(-0.12, -0.75, 1)).normalize();
      camera.near = 1;
      camera.far = 5000;
      resize();
      aim(touched ? camera.position.clone().sub(controls.target).normalize() : home);
      requestRender();
    },
    dispose() {
      observer.disconnect();
      themeObserver.disconnect();
      controls.dispose();
      clear();
      grid?.dispose();
      renderer.dispose();
    },
  };
}

export default function ColorViewer({ shown, label, hint }: Props): JSX.Element {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<Promise<Scene> | null>(null);
  useEffect(() => () => {
    scene.current?.then((s) => s.dispose()).catch(() => {});
  }, []);
  useEffect(() => {
    if (!shown || !canvas.current) return;
    scene.current ??= createScene(canvas.current);
    scene.current.then((s) => s.show(shown)).catch(() => {
      /* WebGL unavailable: the download still works */
    });
  }, [shown]);
  return (
    <div class="viewer">
      <canvas ref={canvas} role="img" aria-label={label} data-ready={shown ? 'true' : 'false'} />
      <p class="field-hint">{hint}</p>
    </div>
  );
}

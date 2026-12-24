import { useEffect, useRef } from 'preact/hooks';
import type { JSX } from 'preact';
import type { TriMesh } from '../lib/geometry/stl';

interface Props {
  mesh: TriMesh | null;
  label: string;
  hint: string;
}

interface Scene {
  show: (mesh: TriMesh) => void;
  dispose: () => void;
}

async function createScene(canvas: HTMLCanvasElement): Promise<Scene> {
  const THREE = await import('three');
  const { OrbitControls } = await import('three/examples/jsm/controls/OrbitControls.js');
  const isDark = () => document.documentElement.dataset.theme === 'dark';
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 10000);
  camera.up.set(0, 0, 1);
  const sky = new THREE.HemisphereLight(0xffffff, 0x8a8f98, 2.2);
  scene.add(sky);
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  scene.add(sun);
  const material = new THREE.MeshStandardMaterial({
    color: 0x2f7be8, flatShading: true, roughness: 0.75, metalness: 0,
  });
  const part = new THREE.Mesh(new THREE.BufferGeometry(), material);
  scene.add(part);
  let grid: InstanceType<typeof THREE.GridHelper> | null = null;
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = false;

  let queued = false;
  const render = () => {
    queued = false;
    sun.position.copy(camera.position);
    renderer.render(scene, camera);
  };
  const requestRender = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(render);
    }
  };
  controls.addEventListener('change', requestRender);

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (w === 0 || h === 0) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    requestRender();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);

  const addGrid = (extent: number, position: { x: number; y: number; z: number }) => {
    if (grid) {
      scene.remove(grid);
      grid.dispose();
    }
    const dark = isDark();
    grid = new THREE.GridHelper(extent, extent / 10, dark ? 0x4a4f57 : 0xb9bdc4, dark ? 0x34383d : 0xd9dbde);
    grid.rotation.x = Math.PI / 2;
    grid.position.set(position.x, position.y, position.z);
    grid.userData.extent = extent;
    scene.add(grid);
  };
  const applyTheme = () => {
    sky.groundColor.set(isDark() ? 0x30343a : 0x8a8f98);
    material.color.set(isDark() ? 0x7fb0ff : 0x2f7be8);
    if (grid) addGrid(grid.userData.extent, grid.position.clone());
    requestRender();
  };
  applyTheme();
  const themeObserver = new MutationObserver(applyTheme);
  themeObserver.observe(document.documentElement, { attributeFilter: ['data-theme'] });

  let framed = false;
  return {
    show(mesh) {
      const positions = new Float32Array((mesh.vertProperties.length / mesh.numProp) * 3);
      for (let i = 0, o = 0; i < mesh.vertProperties.length; i += mesh.numProp) {
        positions[o++] = mesh.vertProperties[i]!;
        positions[o++] = mesh.vertProperties[i + 1]!;
        positions[o++] = mesh.vertProperties[i + 2]!;
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geometry.setIndex(new THREE.BufferAttribute(mesh.triVerts, 1));
      geometry.computeBoundingBox();
      part.geometry.dispose();
      part.geometry = geometry;
      const box = geometry.boundingBox!;
      const size = box.getSize(new THREE.Vector3());
      const centre = box.getCenter(new THREE.Vector3());
      const span = Math.max(size.x, size.y, size.z, 1);
      addGrid(Math.ceil((Math.max(size.x, size.y) * 1.4) / 10) * 10, { x: centre.x, y: centre.y, z: box.min.z });
      // Keep the user's viewing angle after the first frame; only re-aim and re-scale.
      const direction = framed
        ? camera.position.clone().sub(controls.target).normalize()
        : new THREE.Vector3(0.9, -1.15, 0.85).normalize();
      controls.target.copy(centre);
      camera.position.copy(centre).addScaledVector(direction, span * 1.7);
      camera.near = span / 100;
      camera.far = span * 100;
      camera.updateProjectionMatrix();
      controls.update();
      framed = true;
      resize();
    },
    dispose() {
      observer.disconnect();
      themeObserver.disconnect();
      controls.dispose();
      part.geometry.dispose();
      material.dispose();
      renderer.dispose();
    },
  };
}

export default function StlViewer({ mesh, label, hint }: Props): JSX.Element {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<Promise<Scene> | null>(null);

  useEffect(() => () => {
    scene.current?.then((s) => s.dispose()).catch(() => {});
  }, []);

  useEffect(() => {
    if (!mesh || !canvas.current) return;
    scene.current ??= createScene(canvas.current);
    scene.current.then((s) => s.show(mesh)).catch(() => {
      /* WebGL unavailable: the download still works */
    });
  }, [mesh]);

  return (
    <div class="viewer">
      <canvas ref={canvas} role="img" aria-label={label} data-ready={mesh ? 'true' : 'false'} />
      <p class="field-hint">{hint}</p>
    </div>
  );
}

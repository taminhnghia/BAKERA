import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export interface Cake3DTierInput {
  diameterCm: number;
  heightCm: number;
  spacingCm?: number;
  colorHex: string;
  accentHex: string;
  spongeColorHex?: string;
  fillingColorHex?: string;
  visible?: boolean;
}

export interface Cake3DConfig {
  shape: 'round' | 'square' | 'heart' | 'hexagon' | 'oval' | 'star' | 'flower' | 'dome';
  sizeCm: number;
  tiers: number;
  colorHex: string;
  accentHex: string;
  decoration: string;
  inscription: string;
  /** Optional Cake Studio 3.0 extensions */
  tierConfigs?: Cake3DTierInput[];
  boardSizeCm?: number;
  standStyle?: 'ceramic' | 'gold' | 'wood' | 'marble';
  pipingPattern?: 'rosette' | 'pearl' | 'shell' | 'ruffle' | 'swag' | 'flower' | 'weave' | 'dot';
  pipingColorHex?: string;
  showCrossSection?: boolean;
}

function createHeartShape(scale: number): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(0, 0.35 * scale);
  s.bezierCurveTo(0, 0.75 * scale, -0.8 * scale, 0.75 * scale, -0.8 * scale, 0.15 * scale);
  s.bezierCurveTo(-0.8 * scale, -0.35 * scale, -0.25 * scale, -0.7 * scale, 0, -0.95 * scale);
  s.bezierCurveTo(0.25 * scale, -0.7 * scale, 0.8 * scale, -0.35 * scale, 0.8 * scale, 0.15 * scale);
  s.bezierCurveTo(0.8 * scale, 0.75 * scale, 0, 0.75 * scale, 0, 0.35 * scale);
  return s;
}

function createInscriptionTexture(text: string, bgHex: string, fgHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = fgHex;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(256, 256, 224, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = fgHex;
  ctx.font = '600 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const words = (text || 'BAKERA').slice(0, 32).split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    if ((line + ' ' + w).trim().length > 14) {
      if (line) lines.push(line.trim());
      line = w;
    } else {
      line = (line + ' ' + w).trim();
    }
  }
  if (line) lines.push(line.trim());
  const startY = 256 - ((lines.length - 1) * 44) / 2;
  lines.forEach((l, i) => ctx.fillText(l, 256, startY + i * 44));

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const Cake3DViewer: React.FC<{ config: Cake3DConfig }> = ({ config }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const configRef = useRef(config);
  const rebuildRef = useRef<(() => void) | null>(null);
  const cameraPresetRef = useRef<((preset: 'front' | 'top' | 'angle') => void) | null>(null);
  const [controlsCollapsed, setControlsCollapsed] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  configRef.current = config;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Software WebGL detection per Three.js skill
    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !isSoftwareGl, powerPreference: 'high-performance' });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 480;
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#F5EDE1');
    scene.fog = new THREE.Fog('#F5EDE1', 9, 22);

    // Mandatory studio environment reflection
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(3.4, 2.7, 4.4);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.05, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.minDistance = 2.4;
    controls.maxDistance = 8.5;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;

    // 3-point warm/cool studio lighting rig
    const keyLight = new THREE.DirectionalLight('#FFF3E0', 2.2);
    keyLight.position.set(4.5, 7, 4);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const hemi = new THREE.HemisphereLight('#EAEFF8', '#7A5B44', 0.9);
    scene.add(hemi);

    const rimLight = new THREE.DirectionalLight('#F9DFB8', 0.9);
    rimLight.position.set(-4, 4, -5);
    scene.add(rimLight);

    // Contact shadow & marble studio table
    const tableGeo = new THREE.CylinderGeometry(3.8, 3.8, 0.14, 48);
    const tableMat = new THREE.MeshStandardMaterial({ color: '#EAE0D2', roughness: 0.72, metalness: 0.05 });
    const table = new THREE.Mesh(tableGeo, tableMat);
    table.position.y = -0.07;
    table.receiveShadow = true;
    scene.add(table);

    const cakeRoot = new THREE.Group();
    scene.add(cakeRoot);

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    const targetCamPos = new THREE.Vector3().copy(camera.position);
    let animatingCamera = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function requestRender() {
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        renderDirty = false;
        if (animatingCamera) {
          camera.position.lerp(targetCamPos, 0.16);
          if (camera.position.distanceTo(targetCamPos) < 0.03) {
            camera.position.copy(targetCamPos);
            animatingCamera = false;
          } else {
            renderDirty = true;
          }
        }
        controls.update();
        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (renderDirty) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    controls.addEventListener('start', () => {
      animatingCamera = false;
    });
    controls.addEventListener('change', requestRender);

    const disposeGroup = (group: THREE.Group) => {
      while (group.children.length > 0) {
        const obj = group.children[0];
        group.remove(obj);
        obj.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const m = child as THREE.Mesh;
            m.geometry.dispose();
            const mats = Array.isArray(m.material) ? m.material : [m.material];
            mats.forEach((mat) => {
              if ('map' in mat && mat.map) (mat.map as THREE.Texture).dispose();
              mat.dispose();
            });
          }
        });
      }
    };

    const buildCake = () => {
      disposeGroup(cakeRoot);
      const c = configRef.current;

      // 1. Cake Stand (ceramic, champagne gold, marble, or wood)
      const standStyle = c.standStyle || 'ceramic';
      const standColor =
        standStyle === 'gold'
          ? '#D4A657'
          : standStyle === 'wood'
            ? '#8E623F'
            : standStyle === 'marble'
              ? '#EFEBE4'
              : '#E7DDD0';
      const boardRadius = Math.max(1.25, ((c.boardSizeCm || c.sizeCm + 6) / 20) * 1.05);
      const standPoints = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.56, 0.0),
        new THREE.Vector2(0.42, 0.08),
        new THREE.Vector2(0.24, 0.34),
        new THREE.Vector2(boardRadius, 0.42),
        new THREE.Vector2(boardRadius + 0.04, 0.48),
        new THREE.Vector2(boardRadius, 0.5),
        new THREE.Vector2(0.0, 0.48),
      ];
      const standGeo = new THREE.LatheGeometry(standPoints, 48);
      const standMat = new THREE.MeshPhysicalMaterial({
        color: standColor,
        roughness: standStyle === 'gold' ? 0.24 : standStyle === 'wood' ? 0.65 : 0.3,
        metalness: standStyle === 'gold' ? 0.72 : 0.08,
        clearcoat: standStyle === 'wood' ? 0.15 : 0.5,
      });
      const standMesh = new THREE.Mesh(standGeo, standMat);
      standMesh.castShadow = true;
      standMesh.receiveShadow = true;
      cakeRoot.add(standMesh);

      // 2. Build resolved tier list (uses independent tierConfigs when provided)
      const resolvedTiers: Cake3DTierInput[] =
        c.tierConfigs && c.tierConfigs.length > 0
          ? c.tierConfigs.filter((t) => t.visible !== false)
          : Array.from({ length: Math.max(1, Math.min(4, c.tiers)) }).map((_, idx) => ({
              diameterCm: Math.max(12, c.sizeCm - idx * 4),
              heightCm: 11,
              spacingCm: 0,
              colorHex: c.colorHex,
              accentHex: c.accentHex,
              spongeColorHex: '#F3DFB5',
              fillingColorHex: '#B87B3B',
              visible: true,
            }));

      const pipingColor = c.pipingColorHex || '#FFF9F0';
      const pearlMat = new THREE.MeshStandardMaterial({
        color: pipingColor,
        roughness: 0.28,
        metalness: 0.18,
      });

      let currentY = 0.5;
      const pattern = c.pipingPattern || 'pearl';

      resolvedTiers.forEach((tier, t) => {
        const radius = Math.max(0.45, Math.min(1.4, (tier.diameterCm / 20) * 1.0));
        const tierHeight = Math.max(0.35, Math.min(1.1, tier.heightCm / 19));
        const spacerH = t > 0 ? Math.max(0, (tier.spacingCm || 0) / 19) : 0;

        if (spacerH > 0.02) {
          const pillarMat = new THREE.MeshPhysicalMaterial({ color: '#EEDAB0', roughness: 0.18, metalness: 0.65 });
          for (let p = 0; p < 4; p++) {
            const ang = (p / 4) * Math.PI * 2 + Math.PI / 4;
            const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, spacerH, 12), pillarMat);
            pillar.position.set(Math.cos(ang) * radius * 0.68, currentY + spacerH / 2, Math.sin(ang) * radius * 0.68);
            cakeRoot.add(pillar);
          }
          currentY += spacerH;
        }

        const frostingMat = new THREE.MeshStandardMaterial({
          color: tier.colorHex || c.colorHex,
          roughness: 0.66,
          metalness: 0.02,
        });
        const dripMat = new THREE.MeshPhysicalMaterial({
          color: tier.accentHex || c.accentHex,
          roughness: 0.18,
          metalness: 0.16,
          clearcoat: 0.85,
        });

        let tierGeo: THREE.BufferGeometry;
        const thetaLength = c.showCrossSection ? Math.PI * 1.5 : Math.PI * 2;
        if (c.shape === 'square') {
          tierGeo = new THREE.BoxGeometry(radius * 1.75, tierHeight, radius * 1.75);
        } else if (c.shape === 'hexagon') {
          tierGeo = new THREE.CylinderGeometry(radius, radius, tierHeight, 6, 1, false, 0, thetaLength);
        } else if (c.shape === 'star') {
          tierGeo = new THREE.CylinderGeometry(radius, radius, tierHeight, 10, 1, false, 0, thetaLength);
        } else if (c.shape === 'flower') {
          tierGeo = new THREE.CylinderGeometry(radius, radius, tierHeight, 16, 1, false, 0, thetaLength);
        } else if (c.shape === 'dome') {
          tierGeo = new THREE.SphereGeometry(radius, 36, 20, 0, thetaLength, 0, Math.PI / 2);
          tierGeo.scale(1, tierHeight / radius, 1);
        } else if (c.shape === 'oval') {
          tierGeo = new THREE.CylinderGeometry(radius, radius, tierHeight, 44, 1, false, 0, thetaLength);
          tierGeo.scale(1.22, 1, 0.88);
        } else if (c.shape === 'heart') {
          const shape = createHeartShape(radius * 1.25);
          tierGeo = new THREE.ExtrudeGeometry(shape, {
            depth: tierHeight,
            bevelEnabled: true,
            bevelThickness: 0.03,
            bevelSize: 0.03,
            bevelSegments: 3,
          });
          tierGeo.rotateX(-Math.PI / 2);
          tierGeo.translate(0, -tierHeight / 2, 0);
        } else {
          tierGeo = new THREE.CylinderGeometry(radius, radius, tierHeight, 48, 1, false, 0, thetaLength);
        }

        const tierMesh = new THREE.Mesh(tierGeo, frostingMat);
        tierMesh.position.y = c.shape === 'dome' ? currentY : currentY + tierHeight / 2;
        tierMesh.castShadow = true;
        tierMesh.receiveShadow = true;
        cakeRoot.add(tierMesh);

        // Cross-section internal sponge & filling layers reveal
        if (c.showCrossSection && c.shape !== 'square' && c.shape !== 'heart') {
          const spongeMat = new THREE.MeshStandardMaterial({ color: tier.spongeColorHex || '#F3DFB5', roughness: 0.9 });
          const fillMat = new THREE.MeshStandardMaterial({ color: tier.fillingColorHex || '#B87B3B', roughness: 0.35 });
          for (let layer = 0; layer < 3; layer++) {
            const ly = currentY + (layer + 0.5) * (tierHeight / 3);
            const sliceMat = layer === 1 ? fillMat : spongeMat;
            const plane = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.96, tierHeight / 3.4, 0.025), sliceMat);
            plane.position.set(0, ly, radius * 0.48);
            plane.rotation.y = Math.PI / 2;
            cakeRoot.add(plane);
          }
        }

        // Accent ganache/cream collar on top rim
        if (c.shape === 'round' || c.shape === 'hexagon' || c.shape === 'flower') {
          const collarGeo = new THREE.TorusGeometry(radius * 0.99, 0.03, 12, c.shape === 'hexagon' ? 6 : 42);
          const collar = new THREE.Mesh(collarGeo, dripMat);
          collar.rotation.x = Math.PI / 2;
          collar.position.y = currentY + tierHeight - 0.012;
          cakeRoot.add(collar);
        }

        // Instanced cream piping ring reflecting selected piping preset pattern
        const count = pattern === 'rosette' || pattern === 'flower' ? 16 : pattern === 'swag' ? 20 : 28;
        const pipSize = pattern === 'rosette' || pattern === 'flower' ? 0.068 : pattern === 'ruffle' ? 0.052 : 0.036;
        const pipGeo =
          pattern === 'shell' || pattern === 'swag'
            ? new THREE.ConeGeometry(pipSize * 1.1, pipSize * 2.1, 8)
            : new THREE.SphereGeometry(pipSize, 10, 10);
        const pipMesh = new THREE.InstancedMesh(pipGeo, pearlMat, count);
        const dummy = new THREE.Object3D();
        for (let i = 0; i < count; i++) {
          const angle = (i / count) * Math.PI * 2;
          if (c.showCrossSection && angle > Math.PI * 1.48) continue;
          const r = c.shape === 'square' ? radius * 0.92 : radius * 1.01;
          const waveY = pattern === 'swag' ? Math.sin(i * 1.2) * 0.09 + 0.14 : pattern === 'rosette' ? tierHeight - 0.06 : 0.035;
          dummy.position.set(
            Math.cos(angle) * r * (c.shape === 'oval' ? 1.22 : 1),
            currentY + waveY,
            Math.sin(angle) * r * (c.shape === 'oval' ? 0.88 : 1),
          );
          if (pattern === 'ruffle') dummy.scale.set(1.4, 0.7, 0.6);
          else if (pattern === 'rosette') dummy.scale.set(1.1, 0.85, 1.1);
          else dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          pipMesh.setMatrixAt(i, dummy.matrix);
        }
        pipMesh.computeBoundingSphere();
        cakeRoot.add(pipMesh);

        // Top inscription plaque & botanical ornaments on highest tier
        if (t === resolvedTiers.length - 1) {
          const plaqueTex = createInscriptionTexture(c.inscription, tier.colorHex || c.colorHex, tier.accentHex || c.accentHex);
          plaqueTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
          const plaqueGeo = new THREE.CylinderGeometry(radius * 0.66, radius * 0.66, 0.018, 36);
          const plaqueMat = new THREE.MeshStandardMaterial({
            map: plaqueTex,
            roughness: 0.45,
            polygonOffset: true,
            polygonOffsetFactor: -1,
            polygonOffsetUnits: -1,
          });
          const plaque = new THREE.Mesh(plaqueGeo, plaqueMat);
          plaque.position.y = currentY + tierHeight + 0.012;
          cakeRoot.add(plaque);

          const ornamentCount = c.decoration === 'minimal_ribbon' ? 3 : 6;
          const figMat = new THREE.MeshStandardMaterial({
            color: c.decoration === 'botanical_gold' ? '#C9963F' : '#6A2E35',
            roughness: c.decoration === 'botanical_gold' ? 0.22 : 0.48,
            metalness: c.decoration === 'botanical_gold' ? 0.76 : 0.05,
          });
          const leafMat = new THREE.MeshStandardMaterial({ color: '#35483D', roughness: 0.7 });
          for (let k = 0; k < ornamentCount; k++) {
            const ang = (k / ornamentCount) * Math.PI * 2 + 0.3;
            const orn = new THREE.Mesh(new THREE.SphereGeometry(0.082, 16, 14), figMat);
            orn.scale.set(1, 0.75, 1);
            orn.position.set(Math.cos(ang) * radius * 0.74, currentY + tierHeight + 0.058, Math.sin(ang) * radius * 0.74);
            cakeRoot.add(orn);

            const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.14, 6), leafMat);
            leaf.position.set(Math.cos(ang + 0.25) * radius * 0.82, currentY + tierHeight + 0.05, Math.sin(ang + 0.25) * radius * 0.82);
            leaf.rotation.z = 0.7;
            leaf.rotation.y = -ang;
            cakeRoot.add(leaf);
          }
        }

        currentY += tierHeight;
      });

      controls.target.set(0, currentY * 0.55, 0);
      requestRender();
    };

    rebuildRef.current = buildCake;
    cameraPresetRef.current = (preset) => {
      if (preset === 'top') targetCamPos.set(0.01, 5.2, 0.8);
      else if (preset === 'front') targetCamPos.set(0, 1.5, 4.8);
      else targetCamPos.set(3.4, 2.7, 4.4);
      animatingCamera = true;
      requestRender();
    };

    buildCake();

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      disposeGroup(cakeRoot);
      controls.dispose();
      renderer.dispose();
    };
  }, []);

  const tierSig = JSON.stringify(config.tierConfigs || []);
  useEffect(() => {
    rebuildRef.current?.();
  }, [
    config.shape,
    config.sizeCm,
    config.tiers,
    config.colorHex,
    config.accentHex,
    config.decoration,
    config.inscription,
    config.boardSizeCm,
    config.standStyle,
    config.pipingPattern,
    config.pipingColorHex,
    config.showCrossSection,
    tierSig,
  ]);

  if (webglUnavailable) {
    return (
      <div className="w-full h-[460px] rounded-2xl bg-[#F5EDE1] border border-[#543724]/15 flex flex-col items-center justify-center p-6 text-center">
        <p className="font-editorial text-xl text-[#543724]">Xem trước 2D Cake Studio</p>
        <p className="text-xs text-[#543724]/70 mt-1">
          {config.tiers} tầng · {config.shape} · {config.sizeCm}cm · "{config.inscription}"
        </p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[480px] rounded-2xl overflow-hidden border border-[#543724]/15 bg-[#F5EDE1]">
      <div ref={mountRef} className="w-full h-full" />

      {/* Minimal Top-Left Spec Label (zero backdrop-blur over WebGL) */}
      <div className="absolute top-4 left-4 z-10 px-3 py-1.5 rounded-lg bg-[#FFFDF8]/95 border border-[#543724]/15 text-xs text-[#543724] font-medium">
        3D Interactive Studio · {config.tiers} tầng · {config.sizeCm}cm
      </div>

      {/* Collapsible Bottom Camera Dock (Zero Viewport Occlusion) */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center">
        <button
          type="button"
          onClick={() => setControlsCollapsed((v) => !v)}
          className="px-3 py-1 rounded-t-lg bg-[#2A1C12] text-[#F5EDE1] text-[11px] font-medium cursor-pointer"
        >
          {controlsCollapsed ? '▴ Camera Controls' : '▾ Hide Controls'}
        </button>
        {!controlsCollapsed && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#2A1C12]/95 text-[#FFFDF8] text-xs shadow-lg">
            <button
              type="button"
              onClick={() => cameraPresetRef.current?.('angle')}
              className="px-2.5 py-1 rounded bg-white/10 hover:bg-[#B98246] cursor-pointer whitespace-nowrap"
            >
              3/4 View
            </button>
            <button
              type="button"
              onClick={() => cameraPresetRef.current?.('front')}
              className="px-2.5 py-1 rounded bg-white/10 hover:bg-[#B98246] cursor-pointer whitespace-nowrap"
            >
              Elevation
            </button>
            <button
              type="button"
              onClick={() => cameraPresetRef.current?.('top')}
              className="px-2.5 py-1 rounded bg-white/10 hover:bg-[#B98246] cursor-pointer whitespace-nowrap"
            >
              Top Inscription
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

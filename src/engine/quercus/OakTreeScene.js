import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { computeLineageHighlight, normalizeFamilyGraph } from './familyGraph';
import { buildMedallionRig, } from './medallionBuilder';
import { buildOakMeshes, } from './oakGeometry';
import { buildOakLayout, } from './oakLayout';
import { createOakTextureBundle, } from './proceduralTextures';






























const ATMOSPHERES = {
  'golden-hour': {
    skyColor: 0x1c251d,
    fogColor: 0x1c251d,
    fogDensity: 0.017,
    sunColor: 0xffd28a,
    sunIntensity: 2.55,
    sunPosition: [13, 15, 9],
    hemiSky: 0x9ec0d6,
    hemiGround: 0x3b3523,
    hemiIntensity: 0.95,
    rimColor: 0xffb666,
    rimIntensity: 0.85,
    exposure: 1.12,
  },
  'morning-dew': {
    skyColor: 0x1c282b,
    fogColor: 0x1c282b,
    fogDensity: 0.019,
    sunColor: 0xfff3d8,
    sunIntensity: 2.3,
    sunPosition: [11, 18, 12],
    hemiSky: 0xbfe3f2,
    hemiGround: 0x344732,
    hemiIntensity: 1.1,
    rimColor: 0xaad8e6,
    rimIntensity: 0.7,
    exposure: 1.08,
  },
  'twilight-ember': {
    skyColor: 0x13161e,
    fogColor: 0x13161e,
    fogDensity: 0.021,
    sunColor: 0xff9a52,
    sunIntensity: 2.1,
    sunPosition: [-14, 10, 10],
    hemiSky: 0x5c6d99,
    hemiGround: 0x261c16,
    hemiIntensity: 0.82,
    rimColor: 0xf4ba62,
    rimIntensity: 1.05,
    exposure: 1.06,
  },
};










export class OakTreeScene {
   container;
   callbacks;
   renderer;
   scene;
   camera;
   controls;
   textures;
   isSoftwareGl;

   sunLight;
   hemiLight;
   rimLight;
   pollenPoints;
   environmentGroup;
   treeGroup;

   graph = null;
   layout = null;
   oakMeshes = null;
   medallionRig = null;
   leylinesGroup = null;
   leylineLinks = [];

   selectedMemberId = null;
   selectionAnimStartMs = 0;
   hoveredMemberId = null;
   currentAtmosphere = 'golden-hour';

   raycaster = new THREE.Raycaster();
   pointerNDC = new THREE.Vector2();
   pointerDownPos = new THREE.Vector2();
   lastHoverRaycast = 0;

  // Smooth damped camera fly-to targets
   cameraFlyActive = false;
   desiredCamPos = new THREE.Vector3(0, 6.4, 15.5);
   desiredTarget = new THREE.Vector3(0, 4.4, 0);

   clock = new THREE.Clock();
   frameId = 0;
   disposed = false;

  // Pre-allocated vectors for zero-GC render loop
   _tmpVecA = new THREE.Vector3();
   _tmpVecB = new THREE.Vector3();

  constructor(
    container,
    initialData,
    callbacks = {},
  ) {
    this.container = container;
    this.callbacks = callbacks;

    this.isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, window.innerWidth < 768 ? 1.5 : 2)
    );
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    this.renderer.setSize(width, height);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.touchAction = 'none';
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    const atm = ATMOSPHERES[this.currentAtmosphere];
    this.scene.background = new THREE.Color(atm.skyColor);
    this.scene.fog = new THREE.FogExp2(atm.fogColor, atm.fogDensity);

    // Mandatory studio environment map via PMREMGenerator + RoomEnvironment
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.65;
    pmremGenerator.dispose();

    this.camera = new THREE.PerspectiveCamera(44, width / height, 0.2, 160);
    this.camera.position.set(0, 5.6, 12.4);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.06;
    this.controls.maxPolarAngle = Math.PI * 0.485; // Ground-plane collision clamping
    this.controls.minPolarAngle = 0.16;
    this.controls.minDistance = 2.2;
    this.controls.maxDistance = 28;
    this.controls.target.set(0, 4.2, 0);

    // Cancel camera fly-to immediately if user starts orbiting/panning
    this.controls.addEventListener('start', () => {
      this.cameraFlyActive = false;
    });

    // Raycaster only checks layer 1 medallion hit-spheres
    this.raycaster.layers.set(1);

    // 3-Point Warm/Cool Lighting Rig
    this.sunLight = new THREE.DirectionalLight(atm.sunColor, atm.sunIntensity);
    this.sunLight.position.set(...atm.sunPosition);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 1;
    this.sunLight.shadow.camera.far = 48;
    const d = 12;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.02;
    this.scene.add(this.sunLight);

    this.hemiLight = new THREE.HemisphereLight(atm.hemiSky, atm.hemiGround, atm.hemiIntensity);
    this.scene.add(this.hemiLight);

    this.rimLight = new THREE.DirectionalLight(atm.rimColor, atm.rimIntensity);
    this.rimLight.position.set(-11, 8, -10);
    this.scene.add(this.rimLight);

    const maxAnisotropy = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = createOakTextureBundle(maxAnisotropy);

    this.environmentGroup = new THREE.Group();
    this.scene.add(this.environmentGroup);
    this.buildMeadowEnvironment();

    this.pollenPoints = this.buildAtmosphericPollen();
    this.scene.add(this.pollenPoints);

    this.treeGroup = new THREE.Group();
    this.scene.add(this.treeGroup);

    this.updateFamilyData(initialData, false);
    this.setCameraPreset('full-oak', true);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.startLoop();
  }

   buildMeadowEnvironment() {
    // Extended rolling woodland meadow (never a boxed void)
    const groundGeo = new THREE.CircleGeometry(68, 64, 0, Math.PI * 2);
    groundGeo.rotateX(-Math.PI / 2);

    const pos = groundGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const dist = Math.hypot(x, z);
      // Gentle mossy mound right under the oak roots (dist < 4.5), undulating hills further out
      const mound = Math.exp(-(dist * dist) / 11.5) * 0.34;
      const hill =
        dist > 10
          ? (Math.sin(x * 0.09) * Math.cos(z * 0.09) * 0.9 + Math.sin(dist * 0.14) * 0.45) *
            Math.min(1, (dist - 10) / 18)
          : 0;
      pos.setY(i, mound + hill - 0.16);
    }
    groundGeo.computeVertexNormals();
    groundGeo.computeTangents();

    const groundMat = new THREE.MeshStandardMaterial({
      map: this.textures.groundAlbedo,
      normalMap: this.textures.groundNormal,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughness: 0.94,
      metalness: 0.0,
    });
    const groundMesh = new THREE.Mesh(groundGeo, groundMat);
    groundMesh.receiveShadow = true;
    this.environmentGroup.add(groundMesh);

    // Soft radial contact shadow directly beneath oak root flare
    const contactGeo = new THREE.PlaneGeometry(11.5, 11.5);
    contactGeo.rotateX(-Math.PI / 2);
    const contactMat = new THREE.MeshBasicMaterial({
      map: this.textures.contactShadow,
      transparent: true,
      depthWrite: false,
      opacity: 0.7,
    });
    const contactMesh = new THREE.Mesh(contactGeo, contactMat);
    contactMesh.position.y = 0.05;
    this.environmentGroup.add(contactMesh);

    // Natural perimeter fieldstones & mossy boulders grounding the oak clearing
    const stoneGeo = new THREE.DodecahedronGeometry(0.45, 1);
    const stoneMat = new THREE.MeshStandardMaterial({
      color: 0x575d52,
      roughness: 0.88,
      metalness: 0.04,
    });
    const stoneCount = 18;
    const stones = new THREE.InstancedMesh(stoneGeo, stoneMat, stoneCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < stoneCount; i++) {
      const angle = (i / stoneCount) * Math.PI * 2 + (i % 3) * 0.2;
      const dist = 3.2 + (i % 4) * 1.9 + ((i * 7) % 5) * 0.35;
      dummy.position.set(Math.cos(angle) * dist, -0.04, Math.sin(angle) * dist);
      dummy.rotation.set(i * 0.6, angle, i * 0.3);
      dummy.scale.set(0.7 + (i % 3) * 0.35, 0.42 + (i % 2) * 0.25, 0.6 + (i % 4) * 0.2);
      dummy.updateMatrix();
      stones.setMatrixAt(i, dummy.matrix);
    }
    stones.receiveShadow = true;
    stones.castShadow = true;
    stones.computeBoundingSphere();
    this.environmentGroup.add(stones);

    // Distant hazy woodland silhouettes around the horizon perimeter
    const treeSilGeo = new THREE.ConeGeometry(2.6, 8.5, 7);
    const treeSilMat = new THREE.MeshStandardMaterial({
      color: 0x1e2c21,
      roughness: 0.95,
      metalness: 0.0,
    });
    const silCount = 26;
    const silhouettes = new THREE.InstancedMesh(treeSilGeo, treeSilMat, silCount);
    for (let i = 0; i < silCount; i++) {
      const a = (i / silCount) * Math.PI * 2 + 0.15;
      const r = 34 + (i % 5) * 4.5;
      const s = 0.8 + (i % 4) * 0.35;
      dummy.position.set(Math.cos(a) * r, 3.2 * s, Math.sin(a) * r);
      dummy.rotation.set(0, a, 0);
      dummy.scale.set(s * 1.2, s, s * 1.2);
      dummy.updateMatrix();
      silhouettes.setMatrixAt(i, dummy.matrix);
    }
    silhouettes.computeBoundingSphere();
    this.environmentGroup.add(silhouettes);
  }

   buildAtmosphericPollen() {
    const count = 140;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 1.5 + Math.random() * 11;
      const theta = Math.random() * Math.PI * 2;
      positions[i * 3] = Math.cos(theta) * r;
      positions[i * 3 + 1] = 0.8 + Math.random() * 9.5;
      positions[i * 3 + 2] = Math.sin(theta) * r;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      map: this.textures.pollenSprite,
      size: 0.16,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return new THREE.Points(geo, mat);
  }

   updateFamilyData(data, preserveSelection = false) {
    if (this.oakMeshes) {
      this.treeGroup.remove(this.oakMeshes.barkMesh);
      this.treeGroup.remove(this.oakMeshes.canopyMesh);
      this.treeGroup.remove(this.oakMeshes.lineageLinesGroup);
      this.oakMeshes.dispose();
      this.oakMeshes = null;
    }
    if (this.medallionRig) {
      this.treeGroup.remove(this.medallionRig.group);
      this.medallionRig.dispose();
      this.medallionRig = null;
    }
    this.disposeLeylines();

    this.graph = normalizeFamilyGraph(data);
    this.layout = buildOakLayout(this.graph);
    this.oakMeshes = buildOakMeshes(this.layout, this.textures);
    this.treeGroup.add(this.oakMeshes.barkMesh);
    this.treeGroup.add(this.oakMeshes.canopyMesh);
    this.treeGroup.add(this.oakMeshes.lineageLinesGroup);

    // Sync sun direction to canopy subsurface scattering shader
    this.oakMeshes.canopyUniforms.uSunDir.value.copy(this.sunLight.position).normalize();

    const maxAnisotropy = this.renderer.capabilities.getMaxAnisotropy();
    this.medallionRig = buildMedallionRig(
      this.layout.medallions,
      this.graph.membersById,
      maxAnisotropy,
    );
    this.treeGroup.add(this.medallionRig.group);
    this.buildLeylines();

    if (!preserveSelection || (this.selectedMemberId && !this.graph.membersById.has(this.selectedMemberId))) {
      this.selectedMemberId = null;
    }
    this.applyHighlight();
    if (!preserveSelection) {
      this.setCameraPreset('full-oak', true);
    }
  }

   selectMember(memberId, flyTo = true) {
    if (!this.graph) return;
    if (memberId && !this.graph.membersById.has(memberId)) return;

    this.selectedMemberId = memberId;
    this.selectionAnimStartMs = performance.now();
    const highlight = this.applyHighlight();
    const member = memberId ? (this.graph.membersById.get(memberId) ?? null) : null;

    if (flyTo && memberId && this.medallionRig) {
      const inst = this.medallionRig.byMemberId.get(memberId);
      if (inst) {
        const pos = inst.socket.hangPosition;
        // Gently pan focus toward the selected member while keeping the full tree & connection lines in view (no aggressive zoom-in)
        const height = this.layout?.treeHeight ?? 9.5;
        this.desiredTarget.set(pos.x * 0.22, Math.max(2.4, Math.min(height * 0.65, pos.y * 0.78)), pos.z * 0.22);
        const curDist = this.camera.position.distanceTo(this.controls.target);
        if (curDist < 10.5) {
          this._tmpVecA.copy(this.camera.position).sub(this.controls.target).normalize();
          this.desiredCamPos.copy(this.desiredTarget).addScaledVector(this._tmpVecA, 12.2);
          this.desiredCamPos.y = Math.max(3.0, this.desiredCamPos.y);
          this.cameraFlyActive = true;
        } else {
          this.desiredCamPos.copy(this.camera.position);
          this.cameraFlyActive = true;
        }
      }
    }

    this.callbacks.onMemberSelected?.(member, highlight);

    // Notify Android WebView host if embedded
    if (member && window.AndroidBridge?.onMemberSelected) {
      try {
        window.AndroidBridge.onMemberSelected(JSON.stringify(member));
      } catch {
        // Ignore bridge errors in browser preview
      }
    }
  }

   applyHighlight() {
    if (!this.graph) {
      return {
        selectedMemberId: null,
        highlightedMemberIds: new Set(),
        highlightedUnionIds: new Set(),
        ancestorMemberIds: new Set(),
        descendantMemberIds: new Set(),
      };
    }
    const highlight = computeLineageHighlight(this.graph, this.selectedMemberId);
    this.oakMeshes?.updateLineageHighlight(highlight);
    this.medallionRig?.updateStates(highlight, this.hoveredMemberId);

    for (const link of this.leylineLinks) {
      if (!this.selectedMemberId) {
        link.group.visible = false;
        continue;
      }
      const isDirect = link.fromId === this.selectedMemberId || link.toId === this.selectedMemberId;
      const inLineage =
        highlight.highlightedMemberIds.has(link.fromId) &&
        highlight.highlightedMemberIds.has(link.toId);
      link.group.visible = isDirect || inLineage;
      link.isDirect = isDirect;
      if (link.group.visible) {
        link.tubeMat.opacity = isDirect ? 0.94 : 0.48;
        link.haloMat.opacity = isDirect ? 0.28 : 0.13;
      }
    }

    return highlight;
  }

  disposeLeylines() {
    if (this.leylinesGroup) {
      this.treeGroup.remove(this.leylinesGroup);
    }
    for (const link of this.leylineLinks) {
      link.tubeGeo?.dispose();
      link.haloGeo?.dispose();
      link.sparkGeo?.dispose();
      link.tubeMat?.dispose();
      link.haloMat?.dispose();
      link.sparkMat?.dispose();
    }
    this.leylinesGroup = null;
    this.leylineLinks = [];
  }

  buildLeylines() {
    this.disposeLeylines();
    if (!this.graph || !this.medallionRig) return;

    const group = new THREE.Group();
    group.name = 'oak-member-leylines';
    const seenKeys = new Set();
    let idx = 0;

    const addEdge = (fromId, toId, kind) => {
      const a = fromId < toId ? fromId : toId;
      const b = fromId < toId ? toId : fromId;
      const key = `${kind}:${a}:${b}`;
      if (seenKeys.has(key)) return;
      const fromInst = this.medallionRig.byMemberId.get(fromId);
      const toInst = this.medallionRig.byMemberId.get(toId);
      if (!fromInst || !toInst) return;
      seenKeys.add(key);

      const p1 = fromInst.socket.hangPosition.clone();
      const p2 = toInst.socket.hangPosition.clone();
      const dist = p1.distanceTo(p2);
      const mid = p1.clone().add(p2).multiplyScalar(0.5);
      mid.y += kind === 'spouse' ? 0.34 : Math.max(0.28, dist * 0.14);

      const curve = new THREE.CatmullRomCurve3([p1, mid, p2]);
      const tubeGeo = new THREE.TubeGeometry(curve, 24, kind === 'spouse' ? 0.036 : 0.045, 8, false);
      const tubeMat = new THREE.MeshBasicMaterial({
        color: kind === 'spouse' ? 0xFB7185 : 0xFBBF24,
        transparent: true,
        opacity: 0.94,
        depthTest: false,
        depthWrite: false,
      });

      const haloGeo = new THREE.TubeGeometry(curve, 24, kind === 'spouse' ? 0.085 : 0.105, 8, false);
      const haloMat = new THREE.MeshBasicMaterial({
        color: kind === 'spouse' ? 0xFDA4AF : 0xFDE68A,
        transparent: true,
        opacity: 0.28,
        blending: THREE.AdditiveBlending,
        depthTest: false,
        depthWrite: false,
      });

      const sparkGeo = new THREE.SphereGeometry(0.1, 10, 10);
      const sparkMat = new THREE.MeshBasicMaterial({
        color: kind === 'spouse' ? 0xFFE4E6 : 0xFEF08A,
        transparent: true,
        opacity: 0.98,
        blending: THREE.AdditiveBlending,
        depthTest: false,
        depthWrite: false,
      });
      const spark = new THREE.Mesh(sparkGeo, sparkMat);
      spark.renderOrder = 26;

      const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
      tubeMesh.renderOrder = 25;
      const haloMesh = new THREE.Mesh(haloGeo, haloMat);
      haloMesh.renderOrder = 24;

      const linkGroup = new THREE.Group();
      linkGroup.add(tubeMesh);
      linkGroup.add(haloMesh);
      linkGroup.add(spark);
      linkGroup.visible = false;
      group.add(linkGroup);

      this.leylineLinks.push({
        group: linkGroup,
        curve,
        tubeGeo,
        haloGeo,
        sparkGeo,
        tubeMat,
        haloMat,
        sparkMat,
        spark,
        fromId,
        toId,
        kind,
        isDirect: false,
        phase: (idx * 0.23) % 1,
      });
      idx += 1;
    };

    for (const [memberId, member] of this.graph.membersById.entries()) {
      for (const pid of member.parentIds || []) {
        addEdge(pid, memberId, 'lineage');
      }
      for (const sid of member.spouseIds || []) {
        addEdge(memberId, sid, 'spouse');
      }
    }

    this.leylinesGroup = group;
    this.treeGroup.add(group);
  }

   setCameraPreset(preset, immediate = false) {
    const bounds = this.layout?.boundsRadius ?? 7.5;
    const height = this.layout?.treeHeight ?? 9.5;
    const midY = height * 0.43;

    const fovRad = THREE.MathUtils.degToRad(this.camera.fov);
    const halfV = Math.tan(fovRad * 0.5);
    const halfH = halfV * Math.max(0.65, this.camera.aspect);

    if (preset === 'full-oak') {
      const distV = (height * 0.48) / (halfV * 0.9);
      const distH = (bounds * 0.76) / (halfH * 0.9);
      const fitDist = THREE.MathUtils.clamp(Math.max(distV, distH), 9.8, 17.0);
      this.desiredTarget.set(0, midY, 0);
      this.desiredCamPos.set(0, midY + 1.05, fitDist);
    } else if (preset === 'roots-trunk') {
      this.desiredTarget.set(0, 1.45, 0);
      this.desiredCamPos.set(3.2, 1.9, 5.4);
    } else if (preset === 'canopy') {
      this.desiredTarget.set(0, height * 0.6, 0);
      this.desiredCamPos.set(-4.6, height * 0.84, Math.max(8.5, bounds * 1.15));
    }

    if (immediate) {
      this.camera.position.copy(this.desiredCamPos);
      this.controls.target.copy(this.desiredTarget);
      this.controls.update();
      this.cameraFlyActive = false;
    } else {
      this.cameraFlyActive = true;
    }
  }

   setAtmosphere(preset) {
    this.currentAtmosphere = preset;
    const atm = ATMOSPHERES[preset];
    this.scene.background = new THREE.Color(atm.skyColor);
    this.scene.fog = new THREE.FogExp2(atm.fogColor, atm.fogDensity);

    this.sunLight.color.setHex(atm.sunColor);
    this.sunLight.intensity = atm.sunIntensity;
    this.sunLight.position.set(...atm.sunPosition);

    this.hemiLight.color.setHex(atm.hemiSky);
    this.hemiLight.groundColor.setHex(atm.hemiGround);
    this.hemiLight.intensity = atm.hemiIntensity;

    this.rimLight.color.setHex(atm.rimColor);
    this.rimLight.intensity = atm.rimIntensity;

    this.renderer.toneMappingExposure = atm.exposure;
    if (this.oakMeshes) {
      this.oakMeshes.canopyUniforms.uSunDir.value.copy(this.sunLight.position).normalize();
    }
  }

   getMemberById(id) {
    return this.graph?.membersById.get(id) ?? null;
  }

   getAllMembers() {
    return this.graph ? [...this.graph.membersById.values()] : [];
  }

   updatePointerNDC(clientX, clientY) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  }

   onPointerDown = (e) => {
    this.pointerDownPos.set(e.clientX, e.clientY);
  };

   onPointerUp = (e) => {
    const moveDist = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
    if (moveDist > 7) return; // Ignore orbit drags

    if (!this.medallionRig) return;
    this.updatePointerNDC(e.clientX, e.clientY);
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);
    const hits = this.raycaster.intersectObjects(this.medallionRig.hitProxies, false);
    if (hits.length > 0) {
      const mid = hits[0].object.userData.memberId ;
      if (mid) {
        this.selectMember(mid, true);
      }
    } else if (this.selectedMemberId !== null) {
      this.selectMember(null, false);
    }
  };

   onPointerMove = (e) => {
    const now = performance.now();
    if (now - this.lastHoverRaycast < 45) return;
    this.lastHoverRaycast = now;
    if (!this.medallionRig) return;

    this.updatePointerNDC(e.clientX, e.clientY);
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);
    const hits = this.raycaster.intersectObjects(this.medallionRig.hitProxies, false);
    const nextHover = hits.length > 0 ? ((hits[0].object.userData.memberId ) ?? null) : null;

    if (nextHover !== this.hoveredMemberId) {
      this.hoveredMemberId = nextHover;
      this.renderer.domElement.style.cursor = nextHover ? 'pointer' : 'grab';
      this.applyHighlight();
      const member = nextHover ? this.getMemberById(nextHover) : null;
      this.callbacks.onHoverMember?.(member);
    }
  };

   onContextLost = (e) => {
    e.preventDefault();
    this.callbacks.onWebGLContextLost?.(true);
  };

   onContextRestored = () => {
    this.callbacks.onWebGLContextLost?.(false);
  };

   bindEvents() {
    const canvas = this.renderer.domElement;
    canvas.addEventListener('pointerdown', this.onPointerDown);
    canvas.addEventListener('pointerup', this.onPointerUp);
    canvas.addEventListener('pointermove', this.onPointerMove);
    canvas.addEventListener('webglcontextlost', this.onContextLost);
    canvas.addEventListener('webglcontextrestored', this.onContextRestored);
    window.addEventListener('resize', this.resize);
  }

   resize = () => {
    if (this.disposed) return;
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

   afterDraw(cb) {
    const gl = this.renderer.getContext() ;
    const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (!sync) {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        gl.deleteSync(sync);
        return;
      }
      const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  paused = false;

  setPaused(nextPaused) {
    const wasPaused = this.paused;
    this.paused = Boolean(nextPaused);
    if (wasPaused && !this.paused && !this.disposed) {
      this.clock.getDelta();
      this.startLoop();
    }
  }

   startLoop() {
    cancelAnimationFrame(this.frameId);
    const tick = () => {
      if (this.disposed || this.paused) return;

      const delta = Math.min(0.05, this.clock.getDelta());
      const elapsed = this.clock.getElapsedTime();

      // Update shaders & two-stage neat crest line reveal
      if (this.oakMeshes) {
        this.oakMeshes.barkUniforms.uTime.value = elapsed;
        this.oakMeshes.canopyUniforms.uTime.value = elapsed;
        if (this.selectedMemberId !== null) {
          const animMs = performance.now() - this.selectionAnimStartMs;
          this.oakMeshes.updateSelectionAnimation(animMs);
          const pulse = 0.88 + 0.12 * Math.sin(elapsed * 3.4);
          const fadeIn = Math.min(1, animMs / 420);
          for (const link of this.leylineLinks) {
            if (!link.group.visible) continue;
            const t = (elapsed * 0.44 + link.phase) % 1;
            link.curve.getPointAt(t, link.spark.position);
            const baseTube = link.isDirect ? 0.94 : 0.48;
            const baseHalo = link.isDirect ? 0.28 : 0.13;
            link.tubeMat.opacity = baseTube * fadeIn * pulse;
            link.haloMat.opacity = baseHalo * fadeIn * pulse;
            link.sparkMat.opacity = 0.96 * fadeIn;
          }
        }
      }

      // Gentle atmospheric pollen drift
      const pAttr = this.pollenPoints.geometry.attributes.position ;
      for (let i = 0; i < pAttr.count; i++) {
        let py = pAttr.getY(i) + delta * 0.14;
        if (py > 10.5) py = 0.8;
        pAttr.setY(i, py);
      }
      pAttr.needsUpdate = true;
      this.pollenPoints.rotation.y = elapsed * 0.025;

      // Smooth exponentially damped camera fly-to
      if (this.cameraFlyActive) {
        this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, this.desiredCamPos.x, 4.6, delta);
        this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, this.desiredCamPos.y, 4.6, delta);
        this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, this.desiredCamPos.z, 4.6, delta);

        this.controls.target.x = THREE.MathUtils.damp(this.controls.target.x, this.desiredTarget.x, 5.2, delta);
        this.controls.target.y = THREE.MathUtils.damp(this.controls.target.y, this.desiredTarget.y, 5.2, delta);
        this.controls.target.z = THREE.MathUtils.damp(this.controls.target.z, this.desiredTarget.z, 5.2, delta);

        const distCam = this.camera.position.distanceTo(this.desiredCamPos);
        const distTgt = this.controls.target.distanceTo(this.desiredTarget);
        if (distCam < 0.03 && distTgt < 0.03) {
          this.cameraFlyActive = false;
        }
      }

      this.controls.update();
      this.medallionRig?.updateFrame(this.camera, elapsed, delta);
      this.renderer.render(this.scene, this.camera);

      if (this.isSoftwareGl) {
        this.afterDraw(tick);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };

    if (this.isSoftwareGl) {
      this.renderer.render(this.scene, this.camera);
      this.afterDraw(tick);
    } else {
      this.frameId = requestAnimationFrame(tick);
    }
  }

   dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);

    const canvas = this.renderer.domElement;
    canvas.removeEventListener('pointerdown', this.onPointerDown);
    canvas.removeEventListener('pointerup', this.onPointerUp);
    canvas.removeEventListener('pointermove', this.onPointerMove);
    canvas.removeEventListener('webglcontextlost', this.onContextLost);
    canvas.removeEventListener('webglcontextrestored', this.onContextRestored);
    window.removeEventListener('resize', this.resize);

    this.oakMeshes?.dispose();
    this.medallionRig?.dispose();
    this.disposeLeylines();
    this.textures.dispose();
    this.pollenPoints.geometry.dispose();
    (this.pollenPoints.material ).dispose();
    this.environmentGroup.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });

    this.controls.dispose();
    this.renderer.dispose();
    if (canvas.parentElement === this.container) {
      this.container.removeChild(canvas);
    }
  }
}

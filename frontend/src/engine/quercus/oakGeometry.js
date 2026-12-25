import * as THREE from 'three';
import * as BufferGeometryUtils from 'three/examples/jsm/utils/BufferGeometryUtils.js';







































/**
 * Builds a single tapered, fluted spline tube BufferGeometry using Bishop parallel-transport frames
 * (prevents twist pinching on gnarled oak branches).
 */
function createTaperedBranchGeometry(segment) {
  const curve = new THREE.CatmullRomCurve3(segment.points, false, 'catmullrom', 0.45);
  const tubularSegs = Math.max(4, segment.tubularSegments);
  const radialSegs = Math.max(6, segment.radialSegments);

  const ringCount = tubularSegs + 1;
  const vertsPerRing = radialSegs + 1;
  const vertexCount = ringCount * vertsPerRing;

  const positions = new Float32Array(vertexCount * 3);
  const normals = new Float32Array(vertexCount * 3);
  const uvs = new Float32Array(vertexCount * 2);
  const colors = new Float32Array(vertexCount * 3);
  const highlights = new Float32Array(vertexCount);
  const pathProgress = new Float32Array(vertexCount);

  const tangents = [];
  const centers = [];
  for (let i = 0; i <= tubularSegs; i++) {
    const t = i / tubularSegs;
    centers.push(curve.getPointAt(t));
    tangents.push(curve.getTangentAt(t).normalize());
  }

  // Initial Bishop frame normal
  const t0 = tangents[0];
  const ref = Math.abs(t0.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
  let frameN = new THREE.Vector3().crossVectors(t0, ref).normalize();
  let frameB = new THREE.Vector3().crossVectors(t0, frameN).normalize();

  const tempPos = new THREE.Vector3();
  const tempNorm = new THREE.Vector3();
  const rotQ = new THREE.Quaternion();

  const arcLen = Math.max(0.4, curve.getLength());
  const uvTileU = segment.kind === 'trunk' ? 2.4 : segment.kind === 'root' ? 1.4 : 1.0;
  const uvTileV = Math.max(0.8, arcLen * 0.55);

  for (let i = 0; i <= tubularSegs; i++) {
    const t = i / tubularSegs;
    const center = centers[i];
    const tangent = tangents[i];

    if (i > 0) {
      rotQ.setFromUnitVectors(tangents[i - 1], tangent);
      frameN.applyQuaternion(rotQ).normalize();
      frameB.crossVectors(tangent, frameN).normalize();
    }

    // Smooth taper + subtle buttress flare at trunk base
    let baseRadius = THREE.MathUtils.lerp(segment.radiusStart, segment.radiusEnd, Math.pow(t, 0.85));
    if (segment.kind === 'trunk' && t < 0.35) {
      const flare = Math.pow(1 - t / 0.35, 1.8) * 0.24;
      baseRadius *= 1 + flare;
    }

    const pVal = THREE.MathUtils.lerp(segment.pathStart, segment.pathEnd, t);

    for (let j = 0; j <= radialSegs; j++) {
      const u = j / radialSegs;
      const theta = u * Math.PI * 2;

      // Muscular oak bark fluting on trunk & roots
      let flute = 1.0;
      if (segment.kind === 'trunk') {
        flute += Math.sin(theta * 7 + t * 2.2) * 0.085 * (1 - t * 0.65);
      } else if (segment.kind === 'root') {
        flute += Math.sin(theta * 4 + t * 1.5) * 0.1 * (1 - t * 0.4);
      } else if (segment.kind === 'bough') {
        flute += Math.sin(theta * 5 + t * 3.0) * 0.04;
      }

      const r = baseRadius * flute;
      const cos = Math.cos(theta);
      const sin = Math.sin(theta);

      tempNorm
        .set(0, 0, 0)
        .addScaledVector(frameN, cos)
        .addScaledVector(frameB, sin)
        .normalize();

      tempPos.copy(center).addScaledVector(tempNorm, r);

      const vIdx = i * vertsPerRing + j;
      positions[vIdx * 3] = tempPos.x;
      positions[vIdx * 3 + 1] = tempPos.y;
      positions[vIdx * 3 + 2] = tempPos.z;

      normals[vIdx * 3] = tempNorm.x;
      normals[vIdx * 3 + 1] = tempNorm.y;
      normals[vIdx * 3 + 2] = tempNorm.z;

      uvs[vIdx * 2] = u * uvTileU;
      uvs[vIdx * 2 + 1] = t * uvTileV;

      // Vertex color: mossy earth tint near ground (y < 1.35) & upward surfaces
      const groundMoss = THREE.MathUtils.clamp(1.0 - tempPos.y / 1.45, 0, 1);
      const upFacing = Math.max(0, tempNorm.y);
      const mossMix = THREE.MathUtils.clamp(groundMoss * (0.42 + upFacing * 0.55), 0, 0.78);

      const baseR = 0.96;
      const baseG = 0.94;
      const baseB = 0.91;
      colors[vIdx * 3] = THREE.MathUtils.lerp(baseR, 0.42, mossMix);
      colors[vIdx * 3 + 1] = THREE.MathUtils.lerp(baseG, 0.62, mossMix);
      colors[vIdx * 3 + 2] = THREE.MathUtils.lerp(baseB, 0.31, mossMix);

      highlights[vIdx] = 0.0;
      pathProgress[vIdx] = pVal;
    }
  }

  const indices = [];
  for (let i = 0; i < tubularSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * vertsPerRing + j;
      const b = (i + 1) * vertsPerRing + j;
      const c = (i + 1) * vertsPerRing + (j + 1);
      const d = i * vertsPerRing + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setAttribute('aHighlight', new THREE.BufferAttribute(highlights, 1));
  geo.setAttribute('aPathProgress', new THREE.BufferAttribute(pathProgress, 1));
  geo.setIndex(indices);

  return geo;
}

/**
 * Creates a crossed 2-card curved oak leaf cluster geometry with spherized outward normals
 * so canopy clouds shade softly like volumetric foliage.
 */
function createLeafSprayClusterGeometry() {
  const makeCurvedCard = (rotY, tiltX) => {
    const plane = new THREE.PlaneGeometry(1.18, 1.18, 2, 2);
    const pos = plane.attributes.position;
    const norm = plane.attributes.normal;

    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      // Gentle convex leaf dome
      const dist = Math.hypot(v.x, v.y);
      v.z += (0.28 - dist * dist * 0.35);
      pos.setXYZ(i, v.x, v.y, v.z);

      // Spherized soft outward normal for lush canopy shading
      const sn = new THREE.Vector3(v.x * 0.55, v.y * 0.45 + 0.55, v.z + 0.45).normalize();
      norm.setXYZ(i, sn.x, sn.y, sn.z);
    }
    plane.rotateX(tiltX);
    plane.rotateY(rotY);
    return plane;
  };

  const c1 = makeCurvedCard(0, -0.35);
  const c2 = makeCurvedCard(Math.PI * 0.52, -0.42);
  const merged = BufferGeometryUtils.mergeGeometries([c1, c2], false);
  c1.dispose();
  c2.dispose();
  return merged;
}

export function buildOakMeshes(
  layout,
  textures,
) {
  // 1. Build & merge all procedural oak bark segments
  const branchRanges = [];
  const subGeos = [];
  let cursor = 0;

  for (const seg of layout.branches) {
    const g = createTaperedBranchGeometry(seg);
    const count = g.attributes.position.count;
    branchRanges.push({
      segment: seg,
      vertexStart: cursor,
      vertexCount: count,
    });
    cursor += count;
    subGeos.push(g);
  }

  const barkGeo = BufferGeometryUtils.mergeGeometries(subGeos, false);
  subGeos.forEach((g) => g.dispose());
  barkGeo.computeTangents();
  barkGeo.computeBoundingSphere();

  const barkUniforms = {
    uTime: { value: 0 },
    uHasSelection: { value: 0 },
  };

  const barkMaterial = new THREE.MeshStandardMaterial({
    map: textures.barkAlbedo,
    normalMap: textures.barkNormal,
    normalScale: new THREE.Vector2(1.25, 1.25),
    roughnessMap: textures.barkRoughness,
    roughness: 0.92,
    metalness: 0.02,
    vertexColors: true,
  });

  barkMaterial.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = barkUniforms.uTime;
    shader.uniforms.uHasSelection = barkUniforms.uHasSelection;

    shader.vertexShader =
      `
      attribute float aHighlight;
      attribute float aPathProgress;
      varying float vHighlight;
      varying float vPathProgress;
      ` + shader.vertexShader;

    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
      #include <begin_vertex>
      vHighlight = aHighlight;
      vPathProgress = aPathProgress;
      `,
    );

    shader.fragmentShader =
      `
      uniform float uTime;
      uniform float uHasSelection;
      varying float vHighlight;
      varying float vPathProgress;
      ` + shader.fragmentShader;

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `
      #include <emissivemap_fragment>
      if (uHasSelection > 0.5) {
        if (vHighlight > 0.5) {
          // Animated Golden Sap pulse traveling along ancestor/descendant lineage
          float wave = 0.5 + 0.5 * sin(vPathProgress * 18.0 - uTime * 3.4);
          float secondaryWave = 0.5 + 0.5 * sin(vPathProgress * 42.0 - uTime * 5.8);
          float sapMask = smoothstep(0.15, 0.95, wave * 0.72 + secondaryWave * 0.28);
          vec3 sapGold = vec3(0.98, 0.74, 0.24);
          vec3 sapAmber = vec3(0.85, 0.45, 0.10);
          vec3 sapColor = mix(sapAmber, sapGold, sapMask);
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.22 + sapAmber * 0.16, 0.7);
          totalEmissiveRadiance += sapColor * (0.28 + 0.52 * sapMask);
        } else {
          // Softly dim unrelated branches while keeping natural bark silhouette
          float lum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(lum), 0.35) * 0.44;
        }
      }
      `,
    );
  };
  barkMaterial.customProgramCacheKey = () => 'oak-bark-golden-sap-v1';

  const barkMesh = new THREE.Mesh(barkGeo, barkMaterial);
  barkMesh.castShadow = true;
  barkMesh.receiveShadow = true;

  // 2. Build GPU-Instanced Oak Canopy Foliage Clouds
  const clusterGeo = createLeafSprayClusterGeometry();
  const instanceList




 = [];

  const dummy = new THREE.Object3D();
  const tmpColor = new THREE.Color();

  layout.canopyClusters.forEach((cluster, cIdx) => {
    const count = Math.round(56 * cluster.density);
    for (let i = 0; i < count; i++) {
      // Deterministic golden-angle spherical cloud distribution
      const seed = cIdx * 97 + i * 31;
      const r1 = ((Math.sin(seed * 12.9898) * 43758.5453) % 1 + 1) % 1;
      const r2 = ((Math.sin(seed * 78.233) * 43758.5453) % 1 + 1) % 1;
      const r3 = ((Math.sin(seed * 45.164) * 43758.5453) % 1 + 1) % 1;

      const phi = r1 * Math.PI * 2;
      const cosTheta = r2 * 2 - 1;
      const sinTheta = Math.sqrt(Math.max(0, 1 - cosTheta * cosTheta));
      const rad = cluster.radius * (0.28 + Math.pow(r3, 0.55) * 0.78);

      dummy.position.set(
        cluster.center.x + sinTheta * Math.cos(phi) * rad,
        cluster.center.y + cosTheta * rad * 0.72,
        cluster.center.z + sinTheta * Math.sin(phi) * rad,
      );

      dummy.rotation.set(
        (r2 - 0.5) * 1.35,
        phi + r1 * 2.5,
        (r3 - 0.5) * 1.1,
      );
      const scale = 0.78 + r1 * 0.44;
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();

      // Sunlit olive, deep English oak green, and warm crown-top chartreuse tints
      const heightTint = THREE.MathUtils.clamp((dummy.position.y - 4.0) / 6.0, 0, 1);
      tmpColor.setHSL(
        0.23 + (r2 - 0.5) * 0.055 - heightTint * 0.025,
        0.44 + r3 * 0.16,
        0.34 + heightTint * 0.14 + (r1 - 0.5) * 0.08,
      );

      instanceList.push({
        matrix: dummy.matrix.clone(),
        color: tmpColor.clone(),
        meta: {
          unionIds: cluster.unionIds,
          memberIds: cluster.memberIds,
        },
        phase: seed * 0.37,
      });
    }
  });

  const instanceCount = instanceList.length;
  const canopyMesh = new THREE.InstancedMesh(clusterGeo, new THREE.MeshStandardMaterial(), instanceCount);
  const canopyHighlightAttr = new THREE.InstancedBufferAttribute(new Float32Array(instanceCount), 1);
  const canopyPhaseAttr = new THREE.InstancedBufferAttribute(new Float32Array(instanceCount), 1);

  for (let i = 0; i < instanceCount; i++) {
    canopyMesh.setMatrixAt(i, instanceList[i].matrix);
    canopyMesh.setColorAt(i, instanceList[i].color);
    canopyHighlightAttr.setX(i, 1.0);
    canopyPhaseAttr.setX(i, instanceList[i].phase);
  }
  canopyMesh.instanceMatrix.needsUpdate = true;
  if (canopyMesh.instanceColor) canopyMesh.instanceColor.needsUpdate = true;

  clusterGeo.setAttribute('aCanopyHighlight', canopyHighlightAttr);
  clusterGeo.setAttribute('aWindPhase', canopyPhaseAttr);

  const canopyUniforms = {
    uTime: { value: 0 },
    uHasSelection: { value: 0 },
    uSunDir: { value: new THREE.Vector3(0.6, 0.72, 0.35).normalize() },
  };

  const canopyMaterial = new THREE.MeshStandardMaterial({
    map: textures.leafAlbedo,
    normalMap: textures.leafNormal,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap: textures.leafRoughness,
    roughness: 0.62,
    metalness: 0.0,
    alphaTest: 0.42,
    side: THREE.DoubleSide,
  });

  canopyMaterial.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = canopyUniforms.uTime;
    shader.uniforms.uHasSelection = canopyUniforms.uHasSelection;
    shader.uniforms.uSunDir = canopyUniforms.uSunDir;

    shader.vertexShader =
      `
      attribute float aCanopyHighlight;
      attribute float aWindPhase;
      uniform float uTime;
      varying float vCanopyHighlight;
      varying vec3 vWorldPos;
      ` + shader.vertexShader;

    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
      #include <begin_vertex>
      vCanopyHighlight = aCanopyHighlight;
      vec4 wp = instanceMatrix * vec4(transformed, 1.0);
      float heightWeight = clamp((wp.y - 2.5) * 0.14, 0.0, 1.2);
      float swayX = sin(uTime * 1.45 + wp.x * 0.7 + aWindPhase) * 0.055 * heightWeight;
      float swayZ = cos(uTime * 1.15 + wp.z * 0.65 + aWindPhase * 1.3) * 0.045 * heightWeight;
      float flutter = sin(uTime * 3.6 + position.x * 4.0 + aWindPhase) * 0.018;
      transformed.x += swayX + flutter;
      transformed.z += swayZ;
      transformed.y += flutter * 0.6;
      vWorldPos = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
      `,
    );

    shader.fragmentShader =
      `
      uniform float uHasSelection;
      uniform vec3 uSunDir;
      varying float vCanopyHighlight;
      varying vec3 vWorldPos;
      ` + shader.fragmentShader;

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `
      #include <emissivemap_fragment>
      // Backlit leaf subsurface translucency when looking toward the sun
      vec3 viewToCam = normalize(cameraPosition - vWorldPos);
      float backLight = pow(clamp(dot(-viewToCam, normalize(uSunDir)), 0.0, 1.0), 2.5);
      vec3 sssTint = vec3(0.45, 0.56, 0.12) * backLight * 0.42;
      totalEmissiveRadiance += sssTint;

      if (uHasSelection > 0.5) {
        if (vCanopyHighlight > 0.5) {
          totalEmissiveRadiance += vec3(0.18, 0.14, 0.03);
        } else {
          diffuseColor.rgb *= 0.52;
        }
      }
      `,
    );
  };
  canopyMaterial.customProgramCacheKey = () => 'oak-canopy-sss-wind-v1';

  canopyMesh.material = canopyMaterial;
  canopyMesh.castShadow = true;
  canopyMesh.receiveShadow = true;
  canopyMesh.computeBoundingSphere();

  // 3. Build Separate Non-Coincident Floating Connection Arcs (Distinct Colors vs Golden Sap Bark)
  const lineageLinesGroup = new THREE.Group();
  const ancestorLineMaterial = new THREE.MeshStandardMaterial({
    color: 0x9ef7ff,
    emissive: 0x22d3ee,
    emissiveIntensity: 1.85,
    roughness: 0.2,
    metalness: 0.15,
  });
  const spouseLineMaterial = new THREE.MeshStandardMaterial({
    color: 0xffb3da,
    emissive: 0xf43f8e,
    emissiveIntensity: 1.8,
    roughness: 0.2,
    metalness: 0.15,
  });
  const descendantLineMaterial = new THREE.MeshStandardMaterial({
    color: 0xa7f3d0,
    emissive: 0x10e58a,
    emissiveIntensity: 1.8,
    roughness: 0.2,
    metalness: 0.15,
  });

  const medallionPosMap = new Map();
  for (const med of layout.medallions) {
    medallionPosMap.set(med.memberId, med.hangPosition.clone());
  }

  












  const separateLines = [];

  for (const link of layout.connectionLinks) {
    const aPos = medallionPosMap.get(link.fromMemberId);
    const bPos = medallionPosMap.get(link.toMemberId);
    if (!aPos || !bPos) continue;

    const arcPts = [];
    if (link.kind === 'root') {
      const horizLen = Math.hypot(bPos.x, bPos.z) || 1;
      const outX = bPos.x / horizLen;
      const outZ = bPos.z / horizLen;
      // Start from a floating root halo clear outside the trunk base and bow radially outward
      arcPts.push(new THREE.Vector3(outX * 1.45, 0.35, outZ * 1.45));
      arcPts.push(new THREE.Vector3(outX * 1.95, bPos.y * 0.48, outZ * 1.95));
      arcPts.push(new THREE.Vector3((outX * 1.55 + bPos.x) * 0.5, bPos.y * 0.86, (outZ * 1.55 + bPos.z) * 0.5));
      arcPts.push(bPos.clone().add(new THREE.Vector3(outX * 0.24, -0.05, outZ * 0.24)));
    } else if (link.kind === 'spouse') {
      const mid = aPos.clone().lerp(bPos, 0.5);
      const horizLen = Math.hypot(mid.x, mid.z) || 1;
      const outX = mid.x / horizLen;
      const outZ = mid.z / horizLen;
      const span = aPos.distanceTo(bPos);
      // Separate forward/upward bridge arc clear of the couple fork
      const apex = new THREE.Vector3(
        mid.x + outX * 0.58,
        Math.max(aPos.y, bPos.y) + 0.42 + span * 0.14,
        mid.z + outZ * 0.58,
      );
      arcPts.push(aPos.clone().add(new THREE.Vector3(outX * 0.22, 0.08, outZ * 0.22)));
      arcPts.push(aPos.clone().lerp(apex, 0.55));
      arcPts.push(apex);
      arcPts.push(bPos.clone().lerp(apex, 0.55));
      arcPts.push(bPos.clone().add(new THREE.Vector3(outX * 0.22, 0.08, outZ * 0.22)));
    } else {
      const mid = aPos.clone().lerp(bPos, 0.5);
      const horizLen = Math.hypot(mid.x, mid.z) || 1;
      const outX = mid.x / horizLen;
      const outZ = mid.z / horizLen;
      const span = aPos.distanceTo(bPos);
      // High-clearance floating lineage arc well clear of wooden boughs
      const startPt = aPos.clone().add(new THREE.Vector3(outX * 0.24, 0.12, outZ * 0.24));
      const endPt = bPos.clone().add(new THREE.Vector3(outX * 0.24, 0.12, outZ * 0.24));
      const apex = new THREE.Vector3(
        mid.x + outX * (0.68 + span * 0.08),
        Math.max(aPos.y, bPos.y) + 0.58 + span * 0.15,
        mid.z + outZ * (0.68 + span * 0.08),
      );
      arcPts.push(startPt);
      arcPts.push(startPt.clone().lerp(apex, 0.52));
      arcPts.push(apex);
      arcPts.push(endPt.clone().lerp(apex, 0.52));
      arcPts.push(endPt);
    }

    const lineCurve = new THREE.CatmullRomCurve3(arcPts, false, 'catmullrom', 0.45);
    const tubularSegs = 32;
    const radialSegs = 6;
    const lineGeo = new THREE.TubeGeometry(lineCurve, tubularSegs, 0.017, radialSegs, false);
    const totalIndices = lineGeo.index ? lineGeo.index.count : tubularSegs * radialSegs * 6;
    lineGeo.setDrawRange(0, 0);

    const mesh = new THREE.Mesh(
      lineGeo,
      link.kind === 'spouse' ? spouseLineMaterial : ancestorLineMaterial,
    );
    mesh.renderOrder = 2;
    mesh.visible = false;
    lineageLinesGroup.add(mesh);

    separateLines.push({
      mesh,
      totalIndices,
      tubularSegs,
      radialSegs,
      kind: link.kind,
      fromMemberId: link.fromMemberId,
      toMemberId: link.toMemberId,
      generation: link.generation,
      delayMs: 280,
      durationMs: 280,
      active: false,
    });
  }

  let activeHighlight = {
    selectedMemberId: null,
    highlightedMemberIds: new Set(),
    highlightedUnionIds: new Set(),
    ancestorMemberIds: new Set(),
    descendantMemberIds: new Set(),
  };

  const applyBarkAttributeMask = (elapsedMs) => {
    const hasSel = activeHighlight.selectedMemberId !== null;
    barkUniforms.uHasSelection.value = hasSel ? 1.0 : 0.0;
    canopyUniforms.uHasSelection.value = hasSel ? 1.0 : 0.0;

    const attr = barkGeo.attributes.aHighlight ;
    const arr = attr.array ;
    const stage2Ready = elapsedMs >= 280;

    for (const range of branchRanges) {
      let active = false;
      if (hasSel) {
        if (range.segment.kind === 'trunk' || range.segment.kind === 'root') {
          active = true;
        } else {
          const touchesAncestor = range.segment.memberIds.some((id) =>
            activeHighlight.ancestorMemberIds.has(id),
          );
          const touchesSelectedOrDescendant =
            range.segment.memberIds.some((id) => activeHighlight.highlightedMemberIds.has(id)) ||
            range.segment.unionIds.some((uid) => activeHighlight.highlightedUnionIds.has(uid));

          // Stage 1 (t < 280ms): highlight parent/ancestor branches first; Stage 2: expand to selected + descendants
          active = touchesAncestor || (stage2Ready && touchesSelectedOrDescendant);
        }
      }
      arr.fill(active ? 1.0 : 0.0, range.vertexStart, range.vertexStart + range.vertexCount);
    }
    attr.needsUpdate = true;

    const cArr = canopyHighlightAttr.array ;
    for (let i = 0; i < instanceCount; i++) {
      if (!hasSel) {
        cArr[i] = 1.0;
      } else {
        const meta = instanceList[i].meta;
        const active =
          meta.memberIds.some((id) => activeHighlight.highlightedMemberIds.has(id)) ||
          meta.unionIds.some((uid) => activeHighlight.highlightedUnionIds.has(uid));
        cArr[i] = active ? 1.0 : 0.0;
      }
    }
    canopyHighlightAttr.needsUpdate = true;
  };

  const updateLineageHighlight = (highlight) => {
    activeHighlight = highlight;
    const selId = highlight.selectedMemberId;
    const hasSel = selId !== null;

    const ancestorsAndSelf = new Set(highlight.ancestorMemberIds);
    const descendantsAndSelf = new Set(highlight.descendantMemberIds);
    if (selId) {
      ancestorsAndSelf.add(selId);
      descendantsAndSelf.add(selId);
    }

    for (const entry of separateLines) {
      if (!hasSel) {
        entry.active = false;
        entry.mesh.visible = false;
        entry.mesh.geometry.setDrawRange(0, 0);
        continue;
      }

      let inLineage = false;
      if (entry.kind === 'root') {
        inLineage = true;
        entry.mesh.material = ancestorLineMaterial;
        entry.delayMs = 280;
        entry.durationMs = 240;
      } else if (entry.kind === 'spouse') {
        const touchesLineage =
          highlight.highlightedMemberIds.has(entry.fromMemberId) &&
          highlight.highlightedMemberIds.has(entry.toMemberId);
        if (touchesLineage) {
          inLineage = true;
          entry.mesh.material = spouseLineMaterial;
          const isDirect = entry.fromMemberId === selId || entry.toMemberId === selId;
          entry.delayMs = isDirect ? 520 : 400;
          entry.durationMs = 260;
        }
      } else {
        const isAncestorEdge =
          ancestorsAndSelf.has(entry.fromMemberId) && ancestorsAndSelf.has(entry.toMemberId);
        const isDescendantEdge =
          descendantsAndSelf.has(entry.fromMemberId) && descendantsAndSelf.has(entry.toMemberId);

        if (isAncestorEdge || isDescendantEdge) {
          inLineage = true;
          if (entry.toMemberId === selId) {
            entry.mesh.material = ancestorLineMaterial;
            entry.delayMs = 460;
            entry.durationMs = 320;
          } else if (isAncestorEdge) {
            entry.mesh.material = ancestorLineMaterial;
            entry.delayMs = 340 + entry.generation * 70;
            entry.durationMs = 240;
          } else {
            entry.mesh.material = descendantLineMaterial;
            entry.delayMs = 580 + entry.generation * 65;
            entry.durationMs = 260;
          }
        }
      }

      entry.active = inLineage;
      if (!inLineage) {
        entry.mesh.visible = false;
        entry.mesh.geometry.setDrawRange(0, 0);
      }
    }

    applyBarkAttributeMask(0);
  };

  const updateSelectionAnimation = (elapsedMs) => {
    if (activeHighlight.selectedMemberId === null) return;
    if (elapsedMs <= 340) {
      applyBarkAttributeMask(elapsedMs);
    }
    for (const entry of separateLines) {
      if (!entry.active) continue;
      if (elapsedMs < entry.delayMs) {
        entry.mesh.visible = false;
        entry.mesh.geometry.setDrawRange(0, 0);
      } else {
        const t = Math.min(1, (elapsedMs - entry.delayMs) / entry.durationMs);
        const segCount = Math.ceil(t * entry.tubularSegs);
        const idxCount = Math.min(entry.totalIndices, segCount * entry.radialSegs * 6);
        entry.mesh.visible = idxCount > 0;
        entry.mesh.geometry.setDrawRange(0, idxCount);
      }
    }
  };

  return {
    barkMesh,
    barkMaterial,
    barkUniforms,
    canopyMesh,
    canopyMaterial,
    canopyUniforms,
    lineageLinesGroup,
    updateLineageHighlight,
    updateSelectionAnimation,
    dispose: () => {
      barkGeo.dispose();
      barkMaterial.dispose();
      clusterGeo.dispose();
      canopyMaterial.dispose();
      separateLines.forEach((e) => e.mesh.geometry.dispose());
      ancestorLineMaterial.dispose();
      spouseLineMaterial.dispose();
      descendantLineMaterial.dispose();
    },
  };
}

import * as THREE from 'three';


import {
  createMemberNameplateTexture,
  createMemberPortraitTexture,
} from './proceduralTextures';






























export function buildMedallionRig(
  sockets,
  membersById,
  maxAnisotropy,
  onAsyncTextureReady,
) {
  const group = new THREE.Group();
  const instances = [];
  const hitProxies = [];
  const byMemberId = new Map();

  // Shared geometries across all medallions (clear, readable, and balanced to the oak)
  const woodRingGeo = new THREE.TorusGeometry(0.32, 0.04, 14, 36);
  const brassRimGeo = new THREE.TorusGeometry(0.28, 0.015, 12, 36);
  const portraitGeo = new THREE.CircleGeometry(0.275, 32);
  const backDiscGeo = new THREE.CircleGeometry(0.315, 28);
  const bailRingGeo = new THREE.TorusGeometry(0.038, 0.01, 10, 20);
  const pegGeo = new THREE.CylinderGeometry(0.026, 0.032, 0.065, 10);
  const plaqueBackGeo = new THREE.BoxGeometry(0.72, 0.21, 0.028);
  const plaqueFrontGeo = new THREE.PlaneGeometry(0.68, 0.19);
  const hitSphereGeo = new THREE.SphereGeometry(0.45, 12, 10);
  const memoryOrbGeo = new THREE.OctahedronGeometry(0.036, 1);

  const sharedHitMat = new THREE.MeshBasicMaterial({ visible: false });
  const sharedOakBackMat = new THREE.MeshStandardMaterial({
    color: 0x3b2818,
    roughness: 0.78,
    metalness: 0.05,
  });
  const sharedMemoryOrbMat = new THREE.MeshStandardMaterial({
    color: 0xffd275,
    emissive: new THREE.Color(0xf5a623),
    emissiveIntensity: 1.35,
    roughness: 0.18,
    metalness: 0.25,
  });

  sockets.forEach((socket, idx) => {
    const member = membersById.get(socket.memberId);
    if (!member) return;

    const rootGroup = new THREE.Group();
    rootGroup.position.copy(socket.hangPosition);

    // 1. Twig socket cord & oak peg connecting twigTip -> hangPosition cleanly
    const cordVec = new THREE.Vector3().subVectors(socket.twigEnd, socket.hangPosition);
    const cordLen = Math.max(0.12, cordVec.length() - 0.24);
    const cordGeo = new THREE.CylinderGeometry(0.009, 0.009, cordLen, 8);
    const cordMat = new THREE.MeshStandardMaterial({
      color: 0x9c7b41,
      metalness: 0.85,
      roughness: 0.28,
    });
    const cordMesh = new THREE.Mesh(cordGeo, cordMat);
    const cordMid = cordVec.clone().multiplyScalar(0.5).add(new THREE.Vector3(0, 0.12, 0));
    cordMesh.position.copy(cordMid);
    const upAxis = new THREE.Vector3(0, 1, 0);
    const dirNorm = cordVec.clone().normalize();
    if (dirNorm.lengthSq() > 0.01) {
      cordMesh.quaternion.setFromUnitVectors(upAxis, dirNorm);
    }
    rootGroup.add(cordMesh);

    const pegMesh = new THREE.Mesh(pegGeo, sharedOakBackMat);
    pegMesh.position.copy(cordVec);
    rootGroup.add(pegMesh);

    // 2. Billboarded Medallion Assembly
    const billboardPivot = new THREE.Group();
    rootGroup.add(billboardPivot);

    const oakFrameMaterial = new THREE.MeshStandardMaterial({
      color: 0x4b321d,
      roughness: 0.72,
      metalness: 0.04,
    });

    const brassMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xd4aa5a,
      metalness: 0.88,
      roughness: 0.24,
      anisotropy: 0.75,
      emissive: new THREE.Color(0x000000),
      emissiveIntensity: 0,
    });

    const portraitTexture = createMemberPortraitTexture(member, maxAnisotropy, onAsyncTextureReady);
    const portraitMaterial = new THREE.MeshPhysicalMaterial({
      map: portraitTexture,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: portraitTexture,
      emissiveIntensity: 0.36,
      toneMapped: false,
      roughness: 0.34,
      metalness: 0.02,
      clearcoat: 0.55,
      clearcoatRoughness: 0.2,
    });

    const normalNameplateTex = createMemberNameplateTexture(member, maxAnisotropy, false);
    const selectedNameplateTex = createMemberNameplateTexture(member, maxAnisotropy, true);
    const nameplateMaterial = new THREE.MeshStandardMaterial({
      map: normalNameplateTex,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: normalNameplateTex,
      emissiveIntensity: 0.55,
      toneMapped: false,
      roughness: 0.45,
      metalness: 0.05,
    });

    // Carved Oak Outer Frame
    const woodRing = new THREE.Mesh(woodRingGeo, oakFrameMaterial);
    woodRing.castShadow = true;
    billboardPivot.add(woodRing);

    // Aged Brass Inner Bezel
    const brassRim = new THREE.Mesh(brassRimGeo, brassMaterial);
    brassRim.position.z = 0.012;
    billboardPivot.add(brassRim);

    // Top Brass Bail Ring
    const bail = new THREE.Mesh(bailRingGeo, brassMaterial);
    bail.position.set(0, 0.355, 0);
    billboardPivot.add(bail);

    // Portrait Disc
    const portraitDisc = new THREE.Mesh(portraitGeo, portraitMaterial);
    portraitDisc.position.z = 0.01;
    billboardPivot.add(portraitDisc);

    // Oak Backplate (if camera orbits behind)
    const backDisc = new THREE.Mesh(backDiscGeo, sharedOakBackMat);
    backDisc.rotation.y = Math.PI;
    backDisc.position.z = -0.018;
    billboardPivot.add(backDisc);

    // Hanging Nameplate Plaque below medallion
    const plaqueGroup = new THREE.Group();
    plaqueGroup.position.set(0, -0.46, 0.02);

    const plaqueBack = new THREE.Mesh(plaqueBackGeo, oakFrameMaterial);
    plaqueBack.castShadow = true;
    plaqueGroup.add(plaqueBack);

    const plaqueFront = new THREE.Mesh(plaqueFrontGeo, nameplateMaterial);
    plaqueFront.position.z = 0.017;
    plaqueGroup.add(plaqueFront);

    billboardPivot.add(plaqueGroup);

    // Simplified Raycast Hit Sphere on Layer 1
    const hitProxy = new THREE.Mesh(hitSphereGeo, sharedHitMat);
    hitProxy.position.set(0, -0.08, 0);
    hitProxy.layers.set(1);
    hitProxy.userData.memberId = member.id;
    billboardPivot.add(hitProxy);

    // Keepsake Memory Firefly Orbs for members with recorded memories
    let memoryOrbPivot = null;
    const memCount = member.memories?.length ?? 0;
    if (memCount > 0) {
      memoryOrbPivot = new THREE.Group();
      const orbCount = Math.min(3, memCount);
      for (let mIdx = 0; mIdx < orbCount; mIdx++) {
        const orb = new THREE.Mesh(memoryOrbGeo, sharedMemoryOrbMat);
        const angle = (mIdx / orbCount) * Math.PI * 2;
        orb.position.set(Math.cos(angle) * 0.49, 0.08 + (mIdx % 2) * 0.12, Math.sin(angle) * 0.49);
        memoryOrbPivot.add(orb);
      }
      rootGroup.add(memoryOrbPivot);
    }

    group.add(rootGroup);
    hitProxies.push(hitProxy);

    const instance = {
      member,
      socket,
      rootGroup,
      billboardPivot,
      hitProxy,
      brassMaterial,
      oakFrameMaterial,
      portraitMaterial,
      nameplateMaterial,
      portraitTexture,
      normalNameplateTex,
      selectedNameplateTex,
      memoryOrbPivot,
      targetScale: 1.0,
      currentScale: 1.0,
      swayPhase: idx * 1.37,
    };

    instances.push(instance);
    byMemberId.set(member.id, instance);
  });

  const updateStates = (highlight, hoveredMemberId) => {
    const hasSel = highlight.selectedMemberId !== null;
    for (const inst of instances) {
      const id = inst.member.id;
      const isSelected = id === highlight.selectedMemberId;
      const isLineage = highlight.highlightedMemberIds.has(id);
      const isHovered = id === hoveredMemberId;

      if (isSelected) {
        inst.targetScale = 1.42;
        inst.brassMaterial.emissive.setHex(0xe8a832);
        inst.brassMaterial.emissiveIntensity = 0.85;
        inst.portraitMaterial.color.setHex(0xffffff);
        inst.portraitMaterial.emissiveIntensity = 0.52;
        inst.nameplateMaterial.map = inst.selectedNameplateTex;
        inst.nameplateMaterial.emissiveMap = inst.selectedNameplateTex;
        inst.nameplateMaterial.emissive.setHex(0xffffff);
        inst.nameplateMaterial.emissiveIntensity = 0.72;
      } else if (isLineage) {
        inst.targetScale = isHovered ? 1.16 : 1.08;
        inst.brassMaterial.emissive.setHex(0xc98924);
        inst.brassMaterial.emissiveIntensity = 0.48;
        inst.portraitMaterial.color.setHex(0xffffff);
        inst.portraitMaterial.emissiveIntensity = 0.42;
        inst.nameplateMaterial.map = inst.selectedNameplateTex;
        inst.nameplateMaterial.emissiveMap = inst.selectedNameplateTex;
        inst.nameplateMaterial.emissive.setHex(0xffffff);
        inst.nameplateMaterial.emissiveIntensity = 0.62;
      } else if (hasSel) {
        inst.targetScale = isHovered ? 1.04 : 0.92;
        inst.brassMaterial.emissive.setHex(0x000000);
        inst.brassMaterial.emissiveIntensity = 0.0;
        inst.portraitMaterial.color.setHex(0xbab3a8);
        inst.portraitMaterial.emissiveIntensity = 0.16;
        inst.nameplateMaterial.map = inst.normalNameplateTex;
        inst.nameplateMaterial.emissiveMap = inst.normalNameplateTex;
        inst.nameplateMaterial.emissive.setHex(0xffffff);
        inst.nameplateMaterial.emissiveIntensity = 0.22;
      } else {
        inst.targetScale = isHovered ? 1.14 : 1.0;
        inst.brassMaterial.emissive.setHex(isHovered ? 0xb78932 : 0x000000);
        inst.brassMaterial.emissiveIntensity = isHovered ? 0.4 : 0.0;
        inst.portraitMaterial.color.setHex(0xffffff);
        inst.portraitMaterial.emissiveIntensity = 0.36;
        inst.nameplateMaterial.map = inst.normalNameplateTex;
        inst.nameplateMaterial.emissiveMap = inst.normalNameplateTex;
        inst.nameplateMaterial.emissive.setHex(0xffffff);
        inst.nameplateMaterial.emissiveIntensity = 0.55;
      }
      inst.nameplateMaterial.needsUpdate = true;
    }
  };

  const _camPos = new THREE.Vector3();
  const _worldPos = new THREE.Vector3();

  const updateFrame = (camera, elapsed, delta) => {
    camera.getWorldPosition(_camPos);
    for (const inst of instances) {
      // Smooth scale damping
      inst.currentScale = THREE.MathUtils.damp(inst.currentScale, inst.targetScale, 9, delta);
      inst.billboardPivot.scale.setScalar(inst.currentScale);

      // Constrained Y-billboard with gentle upward/downward tilt toward camera + natural breeze pendulum
      inst.rootGroup.getWorldPosition(_worldPos);
      const dx = _camPos.x - _worldPos.x;
      const dz = _camPos.z - _worldPos.z;
      const dy = _camPos.y - _worldPos.y;
      const horizDist = Math.max(0.5, Math.hypot(dx, dz));
      const yaw = Math.atan2(dx, dz);
      const pitch = THREE.MathUtils.clamp(-Math.atan2(dy, horizDist) * 0.45, -0.32, 0.32);

      const windSwingZ = Math.sin(elapsed * 1.45 + inst.swayPhase) * 0.025;
      inst.billboardPivot.rotation.set(pitch, yaw, windSwingZ, 'YXZ');

      if (inst.memoryOrbPivot) {
        inst.memoryOrbPivot.rotation.y = elapsed * 0.72 + inst.swayPhase;
        inst.memoryOrbPivot.position.y = Math.sin(elapsed * 1.9 + inst.swayPhase) * 0.04;
      }
    }
  };

  const dispose = () => {
    woodRingGeo.dispose();
    brassRimGeo.dispose();
    portraitGeo.dispose();
    backDiscGeo.dispose();
    bailRingGeo.dispose();
    pegGeo.dispose();
    plaqueBackGeo.dispose();
    plaqueFrontGeo.dispose();
    hitSphereGeo.dispose();
    memoryOrbGeo.dispose();
    sharedHitMat.dispose();
    sharedOakBackMat.dispose();
    sharedMemoryOrbMat.dispose();

    for (const inst of instances) {
      inst.brassMaterial.dispose();
      inst.oakFrameMaterial.dispose();
      inst.portraitMaterial.dispose();
      inst.nameplateMaterial.dispose();
      inst.portraitTexture.dispose();
      inst.normalNameplateTex.dispose();
      inst.selectedNameplateTex.dispose();
      inst.rootGroup.traverse((child) => {
        if (child instanceof THREE.Mesh && child.geometry !== woodRingGeo && child.geometry !== brassRimGeo && child.geometry !== portraitGeo && child.geometry !== backDiscGeo && child.geometry !== bailRingGeo && child.geometry !== pegGeo && child.geometry !== plaqueBackGeo && child.geometry !== plaqueFrontGeo && child.geometry !== hitSphereGeo && child.geometry !== memoryOrbGeo) {
          child.geometry.dispose();
          if (child.material instanceof THREE.Material && child.material !== sharedOakBackMat && child.material !== sharedHitMat && child.material !== sharedMemoryOrbMat) {
            child.material.dispose();
          }
        }
      });
    }
  };

  return {
    group,
    instances,
    hitProxies,
    byMemberId,
    updateStates,
    updateFrame,
    dispose,
  };
}

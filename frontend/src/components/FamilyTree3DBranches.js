import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { Eye, Loader2, Pause, Play, RotateCcw, Sparkles, X } from 'lucide-react';

let cachedOriginalTree = null;
let cachedBranchUnit = null;

function createWoodMedallionSprite(person, isSelf) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 300;
    const ctx = canvas.getContext('2d');
    if (ctx) {
        ctx.fillStyle = isSelf ? '#D4A359' : '#6D4C41';
        ctx.beginPath();
        ctx.arc(128, 110, 72, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = isSelf ? '#FFE082' : '#C89B54';
        ctx.lineWidth = 6;
        ctx.stroke();

        ctx.fillStyle = person.avatarBg || '#2D6A4F';
        ctx.beginPath();
        ctx.arc(128, 110, 58, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 42px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(person.initials, 128, 112);

        if (person.isVerified) {
            ctx.fillStyle = '#0EA5E9';
            ctx.beginPath();
            ctx.arc(176, 154, 18, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 3.5;
            ctx.stroke();

            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 4;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.beginPath();
            ctx.moveTo(167, 154);
            ctx.lineTo(173, 160);
            ctx.lineTo(185, 147);
            ctx.stroke();
        }

        ctx.fillStyle = '#3E2723';
        ctx.beginPath();
        ctx.roundRect(22, 198, 212, 62, 14);
        ctx.fill();
        ctx.strokeStyle = '#A1887F';
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.fillStyle = '#FAF8F2';
        ctx.font = 'bold 23px Plus Jakarta Sans, sans-serif';
        ctx.fillText(person.name.split(' ')[0] + (isSelf ? ' (You)' : ''), 128, 220);

        ctx.fillStyle = '#D7CCC8';
        ctx.font = '600 16px Plus Jakarta Sans, sans-serif';
        ctx.fillText(person.roleLabel.slice(0, 20), 128, 245);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;

    if (person.avatarUrl && ctx) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
            ctx.save();
            ctx.beginPath();
            ctx.arc(128, 110, 58, 0, Math.PI * 2);
            ctx.closePath();
            ctx.clip();
            ctx.drawImage(img, 70, 52, 116, 116);
            ctx.restore();
            texture.needsUpdate = true;
        };
        img.src = person.avatarUrl;
    }

    const mat = new THREE.SpriteMaterial({
        map: texture,
        transparent: true,
        alphaTest: 0.08,
        depthTest: true,
        depthWrite: false,
    });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(1.18, 1.38, 1);
    return sprite;
}

export const FamilyTree3DBranches = ({ people, currentUserId, fullPage = false, onSelectPerson, }) => {
    const mountRef = useRef(null);
    const [autoRotate, setAutoRotate] = useState(true);
    const autoRotateRef = useRef(true);
    const [isLoaded, setIsLoaded] = useState(Boolean(cachedOriginalTree));
    const [loadProgress, setLoadProgress] = useState(0);
    const [selectedPersonId, setSelectedPersonId] = useState(null);
    const [hoveredPerson, setHoveredPerson] = useState(null);

    const controlsRef = useRef(null);
    const cameraRef = useRef(null);
    const personPosRef = useRef(new Map());
    const personSpriteRef = useRef(new Map());
    const highlightGroupRef = useRef(null);

    useEffect(() => {
        autoRotateRef.current = autoRotate;
        if (controlsRef.current)
            controlsRef.current.autoRotate = autoRotate;
    }, [autoRotate]);

    // Highlight connected parents, spouses & children in 3D whenever selectedPersonId changes!
    useEffect(() => {
        const hGroup = highlightGroupRef.current;
        if (!hGroup)
            return;
        hGroup.clear();

        const selected = selectedPersonId
            ? people.find((p) => p.id === selectedPersonId) ?? null
            : null;

        if (!selected) {
            personSpriteRef.current.forEach((sprite) => {
                sprite.material.opacity = 1;
                sprite.scale.set(1.18, 1.38, 1);
            });
            return;
        }

        const connectedIds = new Set([selected.id]);
        selected.parentIds.forEach((id) => connectedIds.add(id));
        selected.spouseIds.forEach((sp) => connectedIds.add(sp.partnerId));
        people.forEach((p) => {
            if (p.parentIds.includes(selected.id))
                connectedIds.add(p.id);
        });

        personSpriteRef.current.forEach((sprite, pid) => {
            if (pid === selected.id) {
                sprite.material.opacity = 1;
                sprite.scale.set(1.42, 1.66, 1);
            }
            else if (connectedIds.has(pid)) {
                sprite.material.opacity = 1;
                sprite.scale.set(1.26, 1.48, 1);
            }
            else {
                sprite.material.opacity = 0.24;
                sprite.scale.set(1.02, 1.2, 1);
            }
        });

        const origin = personPosRef.current.get(selected.id);
        if (!origin)
            return;

        const addBeam = (targetId, colorHex) => {
            const dest = personPosRef.current.get(targetId);
            if (!dest)
                return;
            const mid = origin.clone().add(dest).multiplyScalar(0.5);
            mid.y += 0.65;
            const curve = new THREE.QuadraticBezierCurve3(origin, mid, dest);
            const beamGeo = new THREE.TubeGeometry(curve, 24, 0.055, 8, false);
            const beamMat = new THREE.MeshBasicMaterial({
                color: colorHex,
                transparent: true,
                opacity: 0.92,
            });
            hGroup.add(new THREE.Mesh(beamGeo, beamMat));
        };

        // Color-coded glowing 3D connection beams: Gold for Parents, Rose for Spouse, Emerald for Children
        selected.parentIds.forEach((id) => addBeam(id, '#FFD166'));
        selected.spouseIds.forEach((sp) => addBeam(sp.partnerId, '#FF6B8B'));
        people.forEach((p) => {
            if (p.parentIds.includes(selected.id))
                addBeam(p.id, '#4ADE80');
        });
    }, [selectedPersonId, people]);

    useEffect(() => {
        const container = mountRef.current;
        if (!container)
            return;

        const width = container.clientWidth || 380;
        const height = container.clientHeight || 480;

        const scene = new THREE.Scene();
        scene.background = new THREE.Color('#19281A');
        scene.fog = new THREE.FogExp2('#1D2E1E', 0.018);

        const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 140);
        camera.position.set(0, 8.2, 18.5);
        cameraRef.current = camera;

        const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        container.innerHTML = '';
        container.appendChild(renderer.domElement);

        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.06;
        controls.autoRotate = autoRotateRef.current;
        controls.autoRotateSpeed = 0.38;
        controls.target.set(0, 5.4, 0);
        controls.minDistance = 6;
        controls.maxDistance = 32;
        controls.maxPolarAngle = Math.PI * 0.52;
        controlsRef.current = controls;

        const hemi = new THREE.HemisphereLight('#DCEFD0', '#2E4627', 1.35);
        scene.add(hemi);
        const sun = new THREE.DirectionalLight('#FFF3D1', 1.85);
        sun.position.set(9, 19, 10);
        sun.castShadow = true;
        sun.shadow.mapSize.set(1024, 1024);
        scene.add(sun);

        const ground = new THREE.Mesh(new THREE.CircleGeometry(42, 48), new THREE.MeshStandardMaterial({ color: '#466D36', roughness: 0.92 }));
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;
        scene.add(ground);

        const pineMat = new THREE.MeshStandardMaterial({ color: '#1F3420', roughness: 0.95 });
        for (let i = 0; i < 14; i++) {
            const ang = (i / 14) * Math.PI * 2 + 0.2;
            const dist = 16.5 + (i % 3) * 3.5;
            const cone = new THREE.Mesh(new THREE.ConeGeometry(1.2 + (i % 2) * 0.4, 4.2 + (i % 3), 7), pineMat);
            cone.position.set(Math.cos(ang) * dist, 2.1, Math.sin(ang) * dist);
            scene.add(cone);
        }

        const clickableSprites = [];
        const spriteToPerson = new Map();
        personPosRef.current.clear();
        personSpriteRef.current.clear();

        const highlightGroup = new THREE.Group();
        highlightGroupRef.current = highlightGroup;
        scene.add(highlightGroup);

        const buildTallerOriginalTree = (rawBaseGlb, rawBranchUnitGlb) => {
            // 1. Reuse ORIGINAL /models/clan1-tree.glb with expanded height (+32%) and wider canopy!
            const baseModel = rawBaseGlb.clone();
            const box = new THREE.Box3().setFromObject(baseModel);
            const size = new THREE.Vector3();
            box.getSize(size);
            const maxDim = Math.max(size.x, size.y, size.z) || 1;
            const xzScale = (8.6 / maxDim) * 1.15;
            const yScale = (8.6 / maxDim) * 1.38;
            baseModel.scale.set(xzScale, yScale, xzScale);

            const scaledBox = new THREE.Box3().setFromObject(baseModel);
            const center = new THREE.Vector3();
            scaledBox.getCenter(center);
            baseModel.position.x -= center.x;
            baseModel.position.z -= center.z;
            baseModel.position.y -= scaledBox.min.y;

            baseModel.traverse((child) => {
                if (child.isMesh) {
                    child.castShadow = true;
                    child.receiveShadow = true;
                }
            });
            scene.add(baseModel);

            // Optional modular sculpted branch extensions along the 3 wide sub-branch directions
            let unitTemplate = null;
            if (rawBranchUnitGlb) {
                const clone = rawBranchUnitGlb.clone();
                const uBox = new THREE.Box3().setFromObject(clone);
                const uSize = new THREE.Vector3();
                uBox.getSize(uSize);
                const uMax = Math.max(uSize.x, uSize.y, uSize.z) || 1;
                clone.scale.setScalar(3.1 / uMax);
                const uScaled = new THREE.Box3().setFromObject(clone);
                const uCenter = new THREE.Vector3();
                uScaled.getCenter(uCenter);
                clone.position.x -= uScaled.min.x;
                clone.position.y -= uCenter.y;
                clone.position.z -= uCenter.z;
                unitTemplate = new THREE.Group();
                unitTemplate.add(clone);
            }

            // 2. Partition into Roots + 3 wide spacious main sub-branches (extra vertical & radial spacing!)
            const minGen = people.length > 0 ? Math.min(...people.map((p) => p.generation)) : 0;
            const roots = people.filter((p) => p.generation === minGen);
            const nonRoots = people.filter((p) => p.generation > minGen);

            const gen1 = nonRoots.filter((p) => p.generation === minGen + 1);
            const branchCount = Math.max(3, gen1.length);
            const divisionAnchors = gen1.slice(0, branchCount);
            const divisions = Array.from({ length: branchCount }, () => []);

            const findDivision = (person) => {
                const directIdx = divisionAnchors.findIndex((a) => a.id === person.id);
                if (directIdx !== -1)
                    return directIdx;
                for (let d = 0; d < divisionAnchors.length; d++) {
                    const anchor = divisionAnchors[d];
                    if (person.parentIds.includes(anchor.id) ||
                        person.spouseIds.some((s) => s.partnerId === anchor.id)) {
                        return d;
                    }
                }
                return nonRoots.indexOf(person) % branchCount;
            };

            nonRoots.forEach((p) => {
                divisions[findDivision(p)].push(p);
            });

            const baseAngles = [-Math.PI * 0.78, -Math.PI * 0.25, Math.PI * 0.28];
            const divisionAngles = Array.from({ length: branchCount }, (_, idx) => idx < baseAngles.length
                ? baseAngles[idx]
                : ((idx - baseAngles.length + 1) / (branchCount - baseAngles.length + 1)) * Math.PI * 2);

            const cordMat = new THREE.LineBasicMaterial({
                color: '#FFE082',
                transparent: true,
                opacity: 0.35,
            });

            const placeNode = (person, pos, attachTo) => {
                const sprite = createWoodMedallionSprite(person, person.id === currentUserId);
                sprite.position.copy(pos);
                scene.add(sprite);
                clickableSprites.push(sprite);
                spriteToPerson.set(sprite, person);
                personPosRef.current.set(person.id, pos.clone());
                personSpriteRef.current.set(person.id, sprite);

                const cordGeo = new THREE.BufferGeometry().setFromPoints([attachTo, pos]);
                scene.add(new THREE.Line(cordGeo, cordMat));
            };

            // Roots cleanly spaced around the taller trunk base
            roots.forEach((p, idx) => {
                const offset = (idx - (roots.length - 1) / 2) * 2.15;
                placeNode(p, new THREE.Vector3(offset, 2.25, 1.85), new THREE.Vector3(offset * 0.22, 3.0, 0.2));
            });

            // Wide 3 main sub-branches with generous vertical height & radial spacing!
            divisionAngles.forEach((ang, bIdx) => {
                const list = divisions[bIdx] ?? [];
                if (unitTemplate) {
                    const bough = unitTemplate.clone();
                    bough.position.set(Math.cos(ang) * 2.1, 5.2, Math.sin(ang) * 2.1);
                    bough.rotation.set(0, -ang, 0.26);
                    scene.add(bough);
                }

                list.forEach((p, idx) => {
                    const genOffset = Math.max(0, p.generation - (minGen + 1));
                    const radialDist = 3.6 + idx * 1.45;
                    const twigAng = ang + (idx % 2 === 0 ? -1 : 1) * (0.28 + Math.floor(idx / 2) * 0.2);
                    const pos = new THREE.Vector3(Math.cos(twigAng) * radialDist, 5.0 + genOffset * 1.65 + (idx % 2) * 0.42, Math.sin(twigAng) * radialDist);
                    const anchor = new THREE.Vector3(Math.cos(ang) * Math.min(5.6, radialDist * 0.7), pos.y + 0.9, Math.sin(ang) * Math.min(5.6, radialDist * 0.7));
                    placeNode(p, pos, anchor);
                });
            });

            setIsLoaded(true);
        };

        const dracoLoader = new DRACOLoader();
        dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
        const loader = new GLTFLoader();
        loader.setDRACOLoader(dracoLoader);

        const loadGlb = (url, onProgress) => new Promise((resolve) => {
            loader.load(url, (gltf) => resolve(gltf.scene), (xhr) => {
                if (onProgress && xhr.total > 0) {
                    onProgress(Math.round((xhr.loaded / xhr.total) * 100));
                }
            }, () => resolve(null));
        });

        const loadAll = async () => {
            const [origScene, unitScene] = await Promise.all([
                cachedOriginalTree
                    ? Promise.resolve(cachedOriginalTree)
                    : loadGlb('/models/clan1-tree.glb', setLoadProgress).then((g) => {
                        if (g)
                            cachedOriginalTree = g;
                        return g;
                    }),
                cachedBranchUnit
                    ? Promise.resolve(cachedBranchUnit)
                    : loadGlb('/models/clan1-branch-unit.glb').then((g) => {
                        if (g)
                            cachedBranchUnit = g;
                        return g;
                    }),
            ]);

            if (origScene) {
                buildTallerOriginalTree(origScene, unitScene);
            }
            else {
                setIsLoaded(true);
            }
        };
        void loadAll();

        const raycaster = new THREE.Raycaster();
        const pointer = new THREE.Vector2();
        let downPos = { x: 0, y: 0 };

        const setPtr = (e) => {
            const rect = renderer.domElement.getBoundingClientRect();
            pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        };

        const onDown = (e) => {
            downPos = { x: e.clientX, y: e.clientY };
        };

        const onMove = (e) => {
            setPtr(e);
            raycaster.setFromCamera(pointer, camera);
            const hits = raycaster.intersectObjects(clickableSprites, false);
            if (hits.length > 0) {
                renderer.domElement.style.cursor = 'pointer';
                setHoveredPerson(spriteToPerson.get(hits[0].object) ?? null);
            }
            else {
                renderer.domElement.style.cursor = 'grab';
                setHoveredPerson(null);
            }
        };

        const onUp = (e) => {
            if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6)
                return;
            setPtr(e);
            raycaster.setFromCamera(pointer, camera);
            const hits = raycaster.intersectObjects(clickableSprites, false);
            if (hits.length > 0) {
                const person = spriteToPerson.get(hits[0].object);
                if (person) {
                    setSelectedPersonId((prev) => (prev === person.id ? null : person.id));
                }
            }
            else {
                setSelectedPersonId(null);
            }
        };

        renderer.domElement.addEventListener('pointerdown', onDown);
        renderer.domElement.addEventListener('pointermove', onMove);
        renderer.domElement.addEventListener('pointerup', onUp);

        let raf = 0;
        const animate = () => {
            raf = requestAnimationFrame(animate);
            controls.update();
            renderer.render(scene, camera);
        };
        animate();

        const onResize = () => {
            if (!container)
                return;
            const w = container.clientWidth || 380;
            const h = container.clientHeight || 480;
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
        };
        window.addEventListener('resize', onResize);

        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener('resize', onResize);
            renderer.domElement.removeEventListener('pointerdown', onDown);
            renderer.domElement.removeEventListener('pointermove', onMove);
            renderer.domElement.removeEventListener('pointerup', onUp);
            controls.dispose();
            renderer.dispose();
        };
    }, [people, currentUserId]);

    const handleReset = () => {
        setSelectedPersonId(null);
        if (!cameraRef.current || !controlsRef.current)
            return;
        cameraRef.current.position.set(0, 8.2, 18.5);
        controlsRef.current.target.set(0, 5.4, 0);
        controlsRef.current.update();
    };

    const selectedPerson = selectedPersonId
        ? people.find((p) => p.id === selectedPersonId) ?? null
        : null;

    return (<div className={fullPage ? 'flex-1 flex flex-col gap-2 h-full' : 'space-y-2'}>
      <div className={`relative rounded-3xl border border-[#2F4A31] overflow-hidden shadow-lg bg-[#19281A] ${fullPage ? 'flex-1 flex flex-col' : ''}`}>
        <div ref={mountRef} className={`w-full touch-none ${fullPage ? 'flex-1 min-h-[72dvh]' : 'h-[480px] sm:h-[520px]'}`}/>

        {!isLoaded && (<div className="absolute inset-0 bg-[#19281A]/90 flex flex-col items-center justify-center gap-2 text-white pointer-events-none">
            <Loader2 className="w-6 h-6 text-[#9EC96B] animate-spin"/>
            <span className="text-xs font-semibold">
              Loading Expanded Original Tree{loadProgress > 0 ? ` (${loadProgress}%)` : '...'}
            </span>
          </div>)}

        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/55 backdrop-blur-xs border border-white/15 text-[10px] font-bold text-[#DCEFD0]">
            <Sparkles className="w-3 h-3 text-[#F4A261]"/>
            <span>Expanded Original 3D Tree (Tap node to highlight)</span>
          </span>

          <div className="flex items-center gap-1 pointer-events-auto">
            <button onClick={() => setAutoRotate((v) => !v)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/55 border border-white/15 text-[10px] font-semibold text-white cursor-pointer">
              {autoRotate ? <Pause className="w-3 h-3"/> : <Play className="w-3 h-3"/>}
              <span>{autoRotate ? 'Pause' : 'Orbit'}</span>
            </button>
            <button onClick={handleReset} className="p-1.5 rounded-full bg-black/55 border border-white/15 text-white cursor-pointer" title="Reset camera">
              <RotateCcw className="w-3 h-3"/>
            </button>
          </div>
        </div>

        {/* Highlight Legend + Selected Connection Card */}
        {selectedPerson ? (<div className="absolute bottom-3 left-3 right-3 rounded-2xl bg-[#19281A]/95 backdrop-blur-md border border-[#C89B54]/60 p-3 text-white shadow-xl space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-xs font-bold truncate">
                  {selectedPerson.name} • {selectedPerson.roleLabel}
                </div>
                <div className="flex items-center gap-2.5 text-[10px] text-[#DCEFD0] mt-0.5">
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-[#FFD166]"/> Parents
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-[#FF6B8B]"/> Spouse
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-[#4ADE80]"/> Children
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button onClick={() => onSelectPerson(selectedPerson)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#D4A359] text-[#1B2A1E] text-[10px] font-bold cursor-pointer">
                  <Eye className="w-3 h-3"/>
                  <span>Open Profile</span>
                </button>
                <button onClick={() => setSelectedPersonId(null)} className="p-1.5 rounded-xl bg-white/10 text-white hover:bg-white/20 cursor-pointer" title="Clear Highlight">
                  <X className="w-3.5 h-3.5"/>
                </button>
              </div>
            </div>
          </div>) : (hoveredPerson && (<div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3.5 py-1.5 rounded-full bg-black/75 border border-[#C89B54]/60 text-white text-xs font-semibold pointer-events-none">
              {hoveredPerson.name} • Tap to highlight connections
            </div>))}
      </div>
    </div>);
};


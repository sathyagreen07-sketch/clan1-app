import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { Pause, Play, Maximize2, Loader2, X, User } from 'lucide-react';

const TREE_THEMES = {
    spring: {
        label: '🌸 Spring',
        swatch: '#F472B6',
        leafTint: '#FF8FB8',
        leafMix: 0.94,
        bg: '#FBF2F4',
        pedestal: '#EEDCE0',
    },
    summer: {
        label: '☀️ Summer',
        swatch: '#2E7D32',
        leafTint: '#2E7D32',
        leafMix: 0.0,
        bg: '#F5F2EA',
        pedestal: '#EAE4D5',
    },
    autumn: {
        label: '🍂 Autumn',
        swatch: '#F59E0B',
        leafTint: '#F59E0B',
        leafMix: 0.92,
        bg: '#FAF3EA',
        pedestal: '#EADBC8',
    },
    winter: {
        label: '❄️ Winter',
        swatch: '#93C5FD',
        leafTint: '#BFDBFE',
        leafMix: 0.9,
        bg: '#EFF6FF',
        pedestal: '#DCE7F5',
    },
};

function getCurrentSeasonKey() {
    const month = new Date().getMonth(); // 0 = Jan ... 11 = Dec
    if (month >= 2 && month <= 4) return 'spring';
    if (month >= 5 && month <= 7) return 'summer';
    if (month >= 8 && month <= 10) return 'autumn';
    return 'winter';
}

function createCompactMedallionSprite(person, isCurrentUser, tier) {
    const canvas = document.createElement('canvas');
    const dpr = 2;
    canvas.width = 96 * dpr;
    canvas.height = 96 * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    const ringColor = tier === 'flower'
        ? '#E76F51'
        : tier === 'root' || tier === 'elder'
            ? '#8D6E63'
            : '#1B4D2B';

    ctx.shadowColor = 'rgba(0, 0, 0, 0.28)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 2;

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(48, 48, 34, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = isCurrentUser ? '#F4A261' : ringColor;
    ctx.lineWidth = isCurrentUser ? 4.5 : 3.5;
    ctx.stroke();

    ctx.fillStyle = person.avatarBg;
    ctx.beginPath();
    ctx.arc(48, 48, 28, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 20px Plus Jakarta Sans, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(person.initials, 48, 49);

    if (person.birthOrder && tier === 'trunk') {
        ctx.fillStyle = '#1B4D2B';
        ctx.beginPath();
        ctx.arc(74, 22, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 11px Plus Jakarta Sans, sans-serif';
        ctx.fillText(String(person.birthOrder), 74, 22.5);
    }

    // Verified checkmark badge (bottom-right of 3D medallion)
    if (person.isVerified) {
        ctx.fillStyle = '#0EA5E9';
        ctx.beginPath();
        ctx.arc(73, 73, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2.2;
        ctx.stroke();

        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(67.5, 73);
        ctx.lineTo(71.5, 77);
        ctx.lineTo(78.5, 69);
        ctx.stroke();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;

    // Draw custom profile picture into medallion when available
    if (person.avatarUrl) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
            ctx.save();
            ctx.beginPath();
            ctx.arc(48, 48, 30, 0, Math.PI * 2);
            ctx.closePath();
            ctx.clip();
            ctx.drawImage(img, 18, 18, 60, 60);
            ctx.restore();

            if (person.isVerified) {
                ctx.fillStyle = '#0EA5E9';
                ctx.beginPath();
                ctx.arc(73, 73, 12, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = '#FFFFFF';
                ctx.lineWidth = 2.2;
                ctx.stroke();

                ctx.strokeStyle = '#FFFFFF';
                ctx.lineWidth = 2.4;
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                ctx.beginPath();
                ctx.moveTo(67.5, 73);
                ctx.lineTo(71.5, 77);
                ctx.lineTo(78.5, 69);
                ctx.stroke();
            }
            texture.needsUpdate = true;
        };
        img.src = person.avatarUrl;
    }

    const material = new THREE.SpriteMaterial({
        map: texture,
        color: '#FFFFFF',
        transparent: true,
        alphaTest: 0.12,
        toneMapped: false,
        depthTest: true,
        depthWrite: false,
    });
    const sprite = new THREE.Sprite(material);
    sprite.scale.set(0.78, 0.78, 1);
    return sprite;
}

// Hanging brass-and-walnut medallion with nameplate plaque (for 3D Tree 2)
function createHangingSignMedallion(person, isCurrentUser, tier) {
    const canvas = document.createElement('canvas');
    const dpr = 2;
    const w = 160;
    const h = 200;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    const cx = w / 2;
    const cy = 76;

    // Brass hanging ring at top
    ctx.strokeStyle = '#C59B43';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(cx, 12, 6, 0, Math.PI * 2);
    ctx.stroke();

    // Soft drop shadow
    ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;

    // Outer dark walnut wood ring
    ctx.fillStyle = '#3D2618';
    ctx.beginPath();
    ctx.arc(cx, cy, 56, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowColor = 'transparent';

    // Inner gold/brass bezel
    ctx.strokeStyle = isCurrentUser ? '#FBBF24' : '#D4A359';
    ctx.lineWidth = isCurrentUser ? 4.5 : 3.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 47, 0, Math.PI * 2);
    ctx.stroke();

    // Deep forest / navy circular face
    const faceColor = tier === 'flower' ? '#1E3A2F' : tier === 'root' || tier === 'elder' ? '#1E3454' : '#1B3B2B';
    ctx.fillStyle = faceColor;
    ctx.beginPath();
    ctx.arc(cx, cy, 44, 0, Math.PI * 2);
    ctx.fill();

    const drawOverlay = () => {
        // Subtle verified or heart emblem at top inside medallion
        if (person.isVerified) {
            ctx.fillStyle = '#0EA5E9';
            ctx.beginPath();
            ctx.arc(cx, cy - 28, 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(cx - 3.5, cy - 28);
            ctx.lineTo(cx - 1, cy - 25.5);
            ctx.lineTo(cx + 4, cy - 30.5);
            ctx.stroke();
        }
        else {
            ctx.strokeStyle = '#C59B43';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(cx, cy - 28, 4.5, 0, Math.PI * 2);
            ctx.stroke();
        }

        // Crisp initials
        ctx.fillStyle = '#F7F3E8';
        ctx.font = 'bold 28px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(person.initials, cx, cy + 2);

        // Generation tag
        ctx.fillStyle = '#C9B37E';
        ctx.font = 'bold 10px Plus Jakarta Sans, sans-serif';
        ctx.fillText(`GEN ${person.generation ?? 1}`, cx, cy + 25);
    };

    drawOverlay();

    // Dark rectangular nameplate plaque beneath medallion
    const px = 14;
    const py = 138;
    const pw = w - 28;
    const ph = 46;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 2;
    ctx.fillStyle = '#18120E';
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, 5);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#9A7B45';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#F7F3E8';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const shortName = person.name.length > 16 ? `${person.name.slice(0, 15)}…` : person.name;
    ctx.fillText(shortName, cx, py + 16);

    ctx.fillStyle = '#C9B37E';
    ctx.font = '600 9.5px Plus Jakarta Sans, sans-serif';
    const yearLabel = person.deathYear ? `${person.birthYear}–${person.deathYear}` : `${person.birthYear}–`;
    ctx.fillText(yearLabel, cx, py + 32);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;

    if (person.avatarUrl) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
            ctx.save();
            ctx.beginPath();
            ctx.arc(cx, cy, 43, 0, Math.PI * 2);
            ctx.closePath();
            ctx.clip();
            ctx.drawImage(img, cx - 43, cy - 43, 86, 86);
            ctx.restore();
            // Darken slightly at bottom for GEN readability
            if (person.isVerified) {
                ctx.fillStyle = '#0EA5E9';
                ctx.beginPath();
                ctx.arc(cx + 30, cy + 30, 9, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = '#FFFFFF';
                ctx.lineWidth = 2;
                ctx.stroke();
            }
            texture.needsUpdate = true;
        };
        img.src = person.avatarUrl;
    }

    const material = new THREE.SpriteMaterial({
        map: texture,
        color: '#FFFFFF',
        transparent: true,
        alphaTest: 0.12,
        toneMapped: false,
        depthTest: true,
        depthWrite: false,
    });
    const sprite = new THREE.Sprite(material);
    sprite.scale.set(0.88, 1.1, 1);
    return sprite;
}

// Module-level GLB scene cache so switching tabs reloads in <0.1s
const cachedTreeScenes = new Map();
let cachedFlowerScene = null;

export const FamilyTree3D = ({ people, currentUserId, fullPage = false, active = true, isCircleTree = false, modelPath = '/models/clan1-tree.glb', onSelectPerson, }) => {
    const mountRef = useRef(null);
    const activeRef = useRef(active);
    const resumeAnimRef = useRef(null);
    const [autoRotate, setAutoRotate] = useState(true);
    const autoRotateRef = useRef(true);
    const [tierFilter, setTierFilter] = useState('all');
    const tierFilterRef = useRef('all');
    const [themeKey, setThemeKey] = useState(() => getCurrentSeasonKey());
    const initialSeasonTheme = TREE_THEMES[themeKey] ?? TREE_THEMES.summer;
    const leafUniformsRef = useRef({
        uLeafTint: { value: new THREE.Color(initialSeasonTheme.leafTint) },
        uLeafMix: { value: initialSeasonTheme.leafMix },
    });
    const [selectedPersonId, setSelectedPersonId] = useState(null);
    const selectedPersonIdRef = useRef(null);
    const [hoveredPerson, setHoveredPerson] = useState(null);
    const [loadProgress, setLoadProgress] = useState(0);
    const [isLoaded, setIsLoaded] = useState(false);
    const [loadingElapsedSec, setLoadingElapsedSec] = useState('0.0');
    const [lastLoadSec, setLastLoadSec] = useState(null);

    const controlsRef = useRef(null);
    const cameraRef = useRef(null);
    const sceneRef = useRef(null);
    const dynamicGroupRef = useRef(null);
    const treeMeshesRef = useRef([]);
    const treeHeightRef = useRef(6.5);
    const prebuiltSlotsRef = useRef([]);
    const flowerModelRef = useRef(null);
    const clickableTargetsRef = useRef([]);
    const objToPersonRef = useRef(new Map());

    const pedestalRef = useRef(null);
    const hemiLightRef = useRef(null);
    const keyLightRef = useRef(null);
    const fillLightRef = useRef(null);
    const tierSpotRef = useRef(null);
    const zoneRingRef = useRef(null);
    const targetYRef = useRef(3.0);

    const nodeVisualsRef = useRef([]);

    const flowerInstancesRef = useRef([]);

    const linkVisualsRef = useRef([]);

    const applySelectionAndFilter = useCallback((selId, filter) => {
        const connectedIds = new Set();
        if (selId)
            connectedIds.add(selId);

        linkVisualsRef.current.forEach(({ fromId, toId, mesh, sparkMesh }) => {
            const isConnected = selId !== null && (fromId === selId || toId === selId);
            mesh.visible = isConnected;
            if (sparkMesh)
                sparkMesh.visible = isConnected;
            if (isConnected) {
                connectedIds.add(fromId);
                connectedIds.add(toId);
                mesh.material.opacity = 0.92;
            }
        });

        nodeVisualsRef.current.forEach((item) => {
            const { person, tier, sprite, halo, anchor, baseScaleX = 0.78, baseScaleY = 0.78 } = item;
            const matchesTier = filter === 'all' ||
                (filter === 'root' && (tier === 'root' || tier === 'elder')) ||
                tier === filter;

            const isRelevant = selId ? connectedIds.has(person.id) : matchesTier;
            const isSelected = person.id === selId;
            const isConnectedHighlight = Boolean(selId && connectedIds.has(person.id) && !isSelected);
            sprite.material.opacity = isRelevant ? 1.0 : 0.48;
            sprite.material.color.set(isRelevant ? '#FFFFFF' : '#CBD5E1');
            sprite.material.depthTest = !(isSelected || isConnectedHighlight);
            sprite.renderOrder = isSelected ? 25 : isConnectedHighlight ? 15 : 2;
            anchor.material.opacity = isRelevant ? 1.0 : 0.45;
            anchor.material.transparent = !isRelevant;
            const mult = isSelected ? 1.65 : isConnectedHighlight ? 1.2 : 1.0;
            item.targetScaleX = baseScaleX * mult;
            item.targetScaleY = baseScaleY * mult;
            halo.visible =
                isSelected || (matchesTier && filter !== 'all');
            halo.material.color.set(isSelected ? '#FBBF24' : '#F4A261');
            halo.material.depthTest = !isSelected;
            halo.renderOrder = isSelected ? 20 : 1;
        });
    }, []);

    // Build / rebuild all roots, hanging aerial roots, twigs, medallions, and leylines dynamically whenever `people` changes!
    const rebuildTreeMembers = useCallback(() => {
        const group = dynamicGroupRef.current;
        if (!group)
            return;

        // Clear previous dynamic stems, medallions, and leylines
        while (group.children.length > 0) {
            group.remove(group.children[0]);
        }
        clickableTargetsRef.current = [];
        objToPersonRef.current.clear();
        nodeVisualsRef.current = [];
        linkVisualsRef.current = [];
        flowerInstancesRef.current = [];

        const treeMeshes = treeMeshesRef.current;
        const treeHeight = treeHeightRef.current;

        // Group ALL people cleanly by generation (or evenly around outer canopy for Circle Shared Trees!)
        const targetNodes = [];

        if (isCircleTree) {
            const perRing = 16;
            people.forEach((person, idx) => {
                const ringIdx = Math.floor(idx / perRing);
                const start = ringIdx * perRing;
                const countInRing = Math.min(perRing, people.length - start);
                const posInRing = idx - start;
                const angle = (posInRing / Math.max(1, countInRing)) * Math.PI * 2 + ringIdx * 0.24;
                const radius = 2.45 + ringIdx * 1.15;
                const yRatio = Math.min(0.84, 0.38 + ringIdx * 0.14 + (idx % 2) * 0.05);
                targetNodes.push({
                    person,
                    tier: 'circle',
                    angle,
                    yRatio,
                    fallbackRadius: radius,
                });
            });
        } else {
            // 1. Roots (Gen 0 & Gen 1)
            const rootPeople = people.filter((p) => p.generation <= 1);
            rootPeople.forEach((person, idx) => {
                const angle = (idx / Math.max(1, rootPeople.length)) * Math.PI * 2;
                targetNodes.push({
                    person,
                    tier: person.generation === 0 ? 'elder' : 'root',
                    angle,
                    yRatio: person.generation === 0 ? 0.08 : 0.15,
                    fallbackRadius: 1.25 + (idx >= 8 ? 0.45 : 0),
                });
            });
        }

        // 2. Trunk (Gen 2, sorted by birthOrder; automatically fans across rings for 15–50+ cousins)
        const trunkPeople = isCircleTree ? [] : people
            .filter((p) => p.generation === 2)
            .sort((a, b) => (a.birthOrder ?? 99) - (b.birthOrder ?? 99) || a.birthYear - b.birthYear);
        const trunkPhase = Math.PI / Math.max(2, Math.min(16, trunkPeople.length));
        const trunkAngleById = new Map();
        const trunkPerRing = 14;

        trunkPeople.forEach((person, idx) => {
            const ringIdx = Math.floor(idx / trunkPerRing);
            const countInRing = Math.min(trunkPerRing, trunkPeople.length - ringIdx * trunkPerRing);
            const posInRing = idx - ringIdx * trunkPerRing;
            const angle = (posInRing / Math.max(1, countInRing)) * Math.PI * 2 + trunkPhase + ringIdx * 0.22;
            trunkAngleById.set(person.id, angle);
            targetNodes.push({
                person,
                tier: 'trunk',
                angle,
                yRatio: 0.42 + (ringIdx * 0.07) + (idx % 2) * 0.04,
                fallbackRadius: 1.2 + ringIdx * 0.85,
            });
        });

        // 3. Flowers (Gen 3+, grouped near their parent's sector if available)
        const flowerPeople = isCircleTree ? [] : people.filter((p) => p.generation >= 3);
        flowerPeople.forEach((person, idx) => {
            const parentAngle = person.parentIds
                .map((pid) => trunkAngleById.get(pid))
                .find((a) => a !== undefined);
            const baseAngle = parentAngle !== undefined
                ? parentAngle + ((idx % 3) - 1) * 0.42 + 0.22
                : (idx / Math.max(1, flowerPeople.length)) * Math.PI * 2 + 0.35;

            targetNodes.push({
                person,
                tier: 'flower',
                angle: baseAngle,
                yRatio: 0.72 + (idx % 2) * 0.05,
                fallbackRadius: 1.75,
            });
        });

        const surfaceRaycaster = new THREE.Raycaster();
        const posById = new Map();

        const banyanBarkMat = new THREE.MeshStandardMaterial({
            color: '#5A3E32',
            roughness: 0.88,
            metalness: 0.04,
        });

        const addOrganicStem = (start, end, radius, sway = 0.08, stemMat = banyanBarkMat) => {
            const mid = new THREE.Vector3().lerpVectors(start, end, 0.5);
            mid.x += sway;
            mid.z += sway * 0.5;
            const curve = new THREE.CatmullRomCurve3([start, mid, end]);
            const geo = new THREE.TubeGeometry(curve, 18, radius, 8, false);
            const mesh = new THREE.Mesh(geo, stemMat);
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            group.add(mesh);
        };

        const flowerStemMat = new THREE.MeshStandardMaterial({
            color: '#4E6E44',
            roughness: 0.75,
        });

        // Procedural veined gradient petal texture (rich coral-rose throat -> luminous blush tip)
        const createPetalTexture = () => {
            const c = document.createElement('canvas');
            c.width = 128;
            c.height = 128;
            const ctx = c.getContext('2d');
            const grad = ctx.createLinearGradient(0, 128, 0, 0);
            grad.addColorStop(0, '#D6456B');
            grad.addColorStop(0.45, '#F2849E');
            grad.addColorStop(1, '#FFF0F4');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, 128, 128);

            // Delicate radial petal veins
            ctx.strokeStyle = 'rgba(180, 40, 80, 0.22)';
            ctx.lineWidth = 1.5;
            for (let v = -3; v <= 3; v++) {
                ctx.beginPath();
                ctx.moveTo(64, 126);
                ctx.quadraticCurveTo(64 + v * 12, 68, 64 + v * 18, 8);
                ctx.stroke();
            }
            const tex = new THREE.CanvasTexture(c);
            tex.needsUpdate = true;
            return tex;
        };

        const petalTex = createPetalTexture();
        const petalMat = new THREE.MeshStandardMaterial({
            map: petalTex,
            emissive: '#E05780',
            emissiveIntensity: 0.16,
            roughness: 0.36,
            side: THREE.DoubleSide,
        });
        const sepalMat = new THREE.MeshStandardMaterial({
            color: '#2E7D32',
            roughness: 0.65,
            side: THREE.DoubleSide,
        });
        const stamenMat = new THREE.MeshStandardMaterial({
            color: '#FFD54F',
            emissive: '#F59E0B',
            emissiveIntensity: 0.45,
            roughness: 0.25,
        });

        // Create a single cupped organic petal geometry
        const createCuppedPetalGeo = (width, length) => {
            const geo = new THREE.PlaneGeometry(width, length, 8, 10);
            geo.translate(0, length / 2, 0);
            const pos = geo.attributes.position;
            for (let i = 0; i < pos.count; i++) {
                const x = pos.getX(i);
                const y = pos.getY(i);
                const ny = Math.max(0, Math.min(1, y / length)); // Clamp to avoid NaN in Math.pow(ny, 0.65)
                // Taper width into a teardrop/lotus petal silhouette
                const silhouette = Math.sin(Math.pow(ny, 0.65) * Math.PI);
                pos.setX(i, x * silhouette);
                // Gentle cupped bowl curve + soft outward tip curl
                const cup = -Math.pow(x / (width * 0.5), 2) * 0.035 + Math.sin(ny * Math.PI) * 0.055;
                const curl = ny > 0.7 ? -Math.pow(ny - 0.7, 2) * 0.35 : 0;
                pos.setZ(i, cup + curl);
            }
            geo.computeVertexNormals();
            return geo;
        };

        const outerPetalGeo = createCuppedPetalGeo(0.22, 0.3);
        const innerPetalGeo = createCuppedPetalGeo(0.17, 0.23);
        const sepalGeo = createCuppedPetalGeo(0.1, 0.18);

        const createBlossomFruitCluster = (pos, outDir) => {
            // Use custom Meshy 3D flower .glb if loaded!
            if (flowerModelRef.current) {
                const flowerClone = flowerModelRef.current.clone(true);
                flowerClone.position.copy(pos);
                // Gently tilt outward from the canopy edge
                const tiltAxis = new THREE.Vector3(-outDir.z, 0, outDir.x).normalize();
                if (tiltAxis.lengthSq() > 0.001) {
                    flowerClone.rotateOnWorldAxis(tiltAxis, 0.35);
                }
                flowerClone.rotation.y = Math.atan2(outDir.x, outDir.z);
                group.add(flowerClone);
                flowerInstancesRef.current.push({
                    obj: flowerClone,
                    baseRotZ: flowerClone.rotation.z,
                    baseY: flowerClone.position.y,
                    phase: flowerInstancesRef.current.length * 1.3,
                });
                return;
            }

            const cluster = new THREE.Group();
            cluster.position.copy(pos);
            const lookTarget = pos.clone().add(new THREE.Vector3(outDir.x, 0.55, outDir.z));
            cluster.lookAt(lookTarget);

            // Green calyx sepals cradling the back
            for (let s = 0; s < 5; s++) {
                const a = (s / 5) * Math.PI * 2 + 0.3;
                const sepal = new THREE.Mesh(sepalGeo, sepalMat);
                sepal.rotation.z = a;
                sepal.rotation.x = 0.85;
                sepal.position.z = -0.02;
                cluster.add(sepal);
            }

            // Outer ring of 5 large cupped petals
            for (let p = 0; p < 5; p++) {
                const a = (p / 5) * Math.PI * 2;
                const petal = new THREE.Mesh(outerPetalGeo, petalMat);
                petal.rotation.z = a;
                petal.rotation.x = 0.58;
                petal.castShadow = true;
                cluster.add(petal);
            }

            // Inner staggered ring of 5 upturned petals
            for (let p = 0; p < 5; p++) {
                const a = (p / 5) * Math.PI * 2 + Math.PI / 5;
                const petal = new THREE.Mesh(innerPetalGeo, petalMat);
                petal.rotation.z = a;
                petal.rotation.x = 0.32;
                petal.position.z = 0.02;
                petal.castShadow = true;
                cluster.add(petal);
            }

            // Golden stamen crown
            const core = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 12), stamenMat);
            core.position.z = 0.05;
            cluster.add(core);

            const filamentGeo = new THREE.CylinderGeometry(0.006, 0.008, 0.09, 6);
            const tipGeo = new THREE.SphereGeometry(0.016, 8, 8);
            for (let f = 0; f < 7; f++) {
                const a = (f / 7) * Math.PI * 2;
                const filGroup = new THREE.Group();
                filGroup.rotation.z = a;
                filGroup.rotation.x = 0.35;
                filGroup.position.z = 0.05;

                const fil = new THREE.Mesh(filamentGeo, stamenMat);
                fil.position.y = 0.045;
                fil.rotation.x = Math.PI / 2;
                const tip = new THREE.Mesh(tipGeo, stamenMat);
                tip.position.set(0, 0.03, 0.075);
                filGroup.add(fil, tip);
                cluster.add(filGroup);
            }

            // Glossy ripe fruit bud nestled beside the calyx
            const fruitGeo = new THREE.SphereGeometry(0.085, 16, 16);
            const fruitMat = new THREE.MeshStandardMaterial({
                color: '#E76F51',
                emissive: '#C84B31',
                emissiveIntensity: 0.16,
                roughness: 0.18,
                metalness: 0.08,
            });
            const fruitMesh = new THREE.Mesh(fruitGeo, fruitMat);
            fruitMesh.position.set(0.16, -0.14, -0.04);
            fruitMesh.castShadow = true;
            cluster.add(fruitMesh);

            group.add(cluster);
            flowerInstancesRef.current.push({
                obj: cluster,
                baseRotZ: cluster.rotation.z,
                baseY: cluster.position.y,
                phase: flowerInstancesRef.current.length * 1.3,
            });
        };

        if (prebuiltSlotsRef.current.length > 0) {
            prebuiltSlotsRef.current.forEach((slot, slotIdx) => {
                slot.obj.visible = slotIdx < targetNodes.length;
            });
        }

        const isOakTree2 = modelPath.includes('clan1-tree-2');

        targetNodes.forEach(({ person, tier, angle, yRatio, fallbackRadius }, idx) => {
            const dirX = Math.sin(angle);
            const dirZ = Math.cos(angle);
            const sway = idx % 2 === 0 ? 0.09 : -0.09;

            let tipPos;
            const prebuiltSlots = prebuiltSlotsRef.current;

            if (isOakTree2 && prebuiltSlots.length === 0) {
                // Connect each hanging sign medallion to the oak tree via a small curved branch
                const sampleY = tier === 'root' || tier === 'elder'
                    ? treeHeight * 0.28
                    : tier === 'trunk'
                        ? treeHeight * 0.48
                        : treeHeight * 0.64;
                let branchOrigin = new THREE.Vector3(dirX * fallbackRadius * 0.68, sampleY, dirZ * fallbackRadius * 0.68);
                if (treeMeshes.length > 0) {
                    const origin = new THREE.Vector3(dirX * 6, sampleY, dirZ * 6);
                    const direction = new THREE.Vector3(-dirX, 0, -dirZ).normalize();
                    surfaceRaycaster.set(origin, direction);
                    const hits = surfaceRaycaster.intersectObjects(treeMeshes, false);
                    if (hits.length > 0) {
                        branchOrigin = hits[0].point.clone();
                    }
                }
                const hookPos = new THREE.Vector3(
                    branchOrigin.x + dirX * (0.48 + (idx % 2) * 0.14),
                    Math.max(1.35, branchOrigin.y - 0.16),
                    branchOrigin.z + dirZ * (0.48 + (idx % 2) * 0.14)
                );
                addOrganicStem(branchOrigin, hookPos, 0.036, sway);
                tipPos = new THREE.Vector3(hookPos.x, hookPos.y - 0.36, hookPos.z);
            }
            else if (prebuiltSlots.length > 0) {
                // Place directly on the prebuilt hanging signs inside the GLB without creating new branches
                if (idx < prebuiltSlots.length) {
                    const slot = prebuiltSlots[idx];
                    tipPos = slot.center.clone();
                    slot.obj.traverse((child) => {
                        if (child.isMesh) {
                            clickableTargetsRef.current.push(child);
                            objToPersonRef.current.set(child, person);
                        }
                    });
                }
                else {
                    const extraIdx = idx - prebuiltSlots.length;
                    const extraAngle = extraIdx * 2.399963 + 0.45;
                    const extraRadius = 1.65 + (extraIdx % 3) * 0.42;
                    const extraY = treeHeight * (0.46 + (extraIdx % 4) * 0.11);
                    tipPos = new THREE.Vector3(Math.sin(extraAngle) * extraRadius, extraY, Math.cos(extraAngle) * extraRadius);
                }
            }
            else if (tier === 'root' || tier === 'elder') {
                // Place EVERY Root user cleanly above ground around the spreading roots!
                const rootEndY = 0.74;
                tipPos = new THREE.Vector3(dirX * 1.65, rootEndY, dirZ * 1.65);
                if (treeMeshes.length > 0) {
                    const origin = new THREE.Vector3(dirX * 4.5, 0.25, dirZ * 4.5);
                    const direction = new THREE.Vector3(-dirX, 0, -dirZ).normalize();
                    surfaceRaycaster.set(origin, direction);
                    const hits = surfaceRaycaster.intersectObjects(treeMeshes, false);
                    if (hits.length > 0) {
                        const hit = hits[0].point.clone();
                        const radialDist = Math.hypot(hit.x, hit.z);
                        if (radialDist >= 1.38) {
                            tipPos.set(hit.x, Math.max(0.74, hit.y + 0.52), hit.z);
                        }
                    }
                }
            }
            else if (tier === 'circle') {
                const circleRadius = fallbackRadius + (idx % 2) * 0.28;
                const circleY = treeHeight * yRatio;
                tipPos = new THREE.Vector3(dirX * circleRadius, circleY, dirZ * circleRadius);
                const hubOrigin = new THREE.Vector3(dirX * 0.45, treeHeight * Math.max(0.36, yRatio - 0.08), dirZ * 0.45);
                addOrganicStem(hubOrigin, tipPos, people.length > 20 ? 0.022 : 0.032, sway);
            }
            else if (tier === 'trunk') {
                // Raycast onto upper .glb bough and fan multi-ring aerial stems for dense cousin branches
                const sampleY = treeHeight * Math.min(0.78, yRatio + 0.14);
                let branchOrigin = new THREE.Vector3(dirX * fallbackRadius * 0.6, sampleY, dirZ * fallbackRadius * 0.6);
                if (treeMeshes.length > 0) {
                    const origin = new THREE.Vector3(dirX * 6, sampleY, dirZ * 6);
                    const direction = new THREE.Vector3(-dirX, 0, -dirZ).normalize();
                    surfaceRaycaster.set(origin, direction);
                    const hits = surfaceRaycaster.intersectObjects(treeMeshes, false);
                    if (hits.length > 0) {
                        branchOrigin = hits[0].point.clone();
                    }
                }
                const extraRingOffset = Math.max(0, fallbackRadius - 1.2);
                const hangDrop = 1.15 - extraRingOffset * 0.25 + (idx % 2) * 0.22;
                tipPos = new THREE.Vector3(
                    branchOrigin.x + dirX * (0.38 + extraRingOffset),
                    Math.max(1.85, branchOrigin.y - hangDrop),
                    branchOrigin.z + dirZ * (0.38 + extraRingOffset)
                );
                addOrganicStem(branchOrigin, tipPos, people.length > 24 ? 0.024 : 0.036, sway);
            }
            else {
                // Flower/Grandchild: extend cleanly onto the OUTER EDGE of the upper canopy with a real 3D blossom & fruit!
                const sampleY = treeHeight * (yRatio + 0.04);
                let canopyEdge = new THREE.Vector3(dirX * fallbackRadius, sampleY, dirZ * fallbackRadius);
                if (treeMeshes.length > 0) {
                    const origin = new THREE.Vector3(dirX * 6, sampleY, dirZ * 6);
                    const direction = new THREE.Vector3(-dirX, 0, -dirZ).normalize();
                    surfaceRaycaster.set(origin, direction);
                    const hits = surfaceRaycaster.intersectObjects(treeMeshes, false);
                    if (hits.length > 0) {
                        canopyEdge = hits[0].point.clone();
                    }
                }
                // Push outward onto the clear outer edge so leaves never clip the flower or medallion
                tipPos = new THREE.Vector3(canopyEdge.x + dirX * 0.34, canopyEdge.y + 0.22, canopyEdge.z + dirZ * 0.34);
                addOrganicStem(canopyEdge, tipPos, 0.022, sway * 0.5, flowerStemMat);
                createBlossomFruitCluster(tipPos, new THREE.Vector3(dirX, 0, dirZ));
            }

            posById.set(person.id, { pos: tipPos.clone(), tier });

            const nodeColor = tier === 'flower'
                ? '#E76F51'
                : tier === 'root' || tier === 'elder'
                    ? '#8D6E63'
                    : '#1B4D2B';

            const anchorGeo = new THREE.SphereGeometry(0.1, 16, 16);
            const anchorMat = new THREE.MeshStandardMaterial({
                color: nodeColor,
                roughness: 0.25,
                metalness: 0.2,
            });
            const anchor = new THREE.Mesh(anchorGeo, anchorMat);
            anchor.position.copy(tipPos);
            group.add(anchor);

            const haloGeo = new THREE.TorusGeometry(tier === 'flower' ? 0.28 : 0.22, 0.025, 12, 32);
            const haloMat = new THREE.MeshBasicMaterial({
                color: '#F4A261',
                transparent: true,
                opacity: 0.9,
            });
            const halo = new THREE.Mesh(haloGeo, haloMat);
            halo.position.set(tipPos.x, tier === 'flower' ? tipPos.y - 0.16 : tipPos.y, tipPos.z);
            halo.rotation.x = Math.PI / 2;
            halo.visible = false;
            group.add(halo);

            const sprite = isOakTree2
                ? createHangingSignMedallion(person, person.id === currentUserId, tier)
                : createCompactMedallionSprite(person, person.id === currentUserId, tier);
            if (isCircleTree) {
                const circleScale = people.length > 30 ? 0.78 : people.length > 16 ? 0.94 : 1.24;
                sprite.scale.set(circleScale, circleScale * 1.24, 1);
                sprite.material.depthTest = false;
                sprite.renderOrder = 10;
            } else if (people.length > 24) {
                sprite.scale.multiplyScalar(0.82);
            }
            // Attach icon directly at tipPos so there is zero floating gap from branches/roots
            const baseSpriteY = tipPos.y;
            sprite.position.set(tipPos.x, baseSpriteY, tipPos.z);
            group.add(sprite);

            nodeVisualsRef.current.push({
                person,
                tier,
                sprite,
                halo,
                anchor,
                baseSpriteY,
                baseScaleX: sprite.scale.x,
                baseScaleY: sprite.scale.y,
                phase: idx * 0.85,
            });
            clickableTargetsRef.current.push(anchor, sprite);
            objToPersonRef.current.set(anchor, person);
            objToPersonRef.current.set(sprite, person);
        });

        const addHierarchyLeyline = (fromId, toId, color) => {
            const from = posById.get(fromId);
            const to = posById.get(toId);
            if (!from || !to)
                return;

            const mid = new THREE.Vector3().lerpVectors(from.pos, to.pos, 0.5);
            const outward = new THREE.Vector3(mid.x, 0, mid.z);
            if (outward.lengthSq() > 0.001) {
                outward.normalize().multiplyScalar(0.28);
                mid.add(outward);
            }
            mid.y += 0.14;

            const curve = new THREE.CatmullRomCurve3([from.pos, mid, to.pos]);
            const tubeGeo = new THREE.TubeGeometry(curve, 24, 0.032, 8, false);
            const tubeMat = new THREE.MeshBasicMaterial({
                color,
                transparent: true,
                opacity: 0.88,
            });
            const mesh = new THREE.Mesh(tubeGeo, tubeMat);
            mesh.visible = false;
            group.add(mesh);

            // Subtle "magic lore" flowing spark orb traveling along the connection
            const sparkGeo = new THREE.SphereGeometry(0.068, 10, 10);
            const sparkMat = new THREE.MeshBasicMaterial({
                color: '#FDE68A',
                transparent: true,
                opacity: 0.95,
                toneMapped: false,
            });
            const sparkMesh = new THREE.Mesh(sparkGeo, sparkMat);
            sparkMesh.visible = false;
            group.add(sparkMesh);

            linkVisualsRef.current.push({
                fromId,
                toId,
                mesh,
                sparkMesh,
                curve,
                phase: (linkVisualsRef.current.length * 0.23) % 1,
            });
        };

        const seenSpousePairs = new Set();
        targetNodes.forEach(({ person }) => {
            person.spouseIds.forEach((sp) => {
                if (!posById.has(sp.partnerId))
                    return;
                const pairKey = [person.id, sp.partnerId].sort().join('--');
                if (seenSpousePairs.has(pairKey))
                    return;
                seenSpousePairs.add(pairKey);
                addHierarchyLeyline(person.id, sp.partnerId, '#EF4444');
            });
        });

        targetNodes.forEach(({ person, tier }) => {
            person.parentIds.forEach((pid) => {
                if (!posById.has(pid))
                    return;
                const color = tier === 'flower'
                    ? '#F4A261'
                    : tier === 'trunk'
                        ? '#4ADE80'
                        : '#D4A373';
                addHierarchyLeyline(pid, person.id, color);
            });
        });

        if (isCircleTree && targetNodes.length > 1) {
            const hubNode = targetNodes.find((n) => n.person.id === currentUserId) || targetNodes[0];
            targetNodes.forEach(({ person }) => {
                if (person.id !== hubNode.person.id) {
                    addHierarchyLeyline(hubNode.person.id, person.id, '#34D399');
                }
            });
        }

        applySelectionAndFilter(selectedPersonIdRef.current, tierFilterRef.current);
    }, [people, currentUserId, isCircleTree, applySelectionAndFilter]);

    useEffect(() => {
        autoRotateRef.current = autoRotate;
        if (controlsRef.current) {
            controlsRef.current.autoRotate = autoRotate;
        }
    }, [autoRotate]);

    useEffect(() => {
        const t = TREE_THEMES[themeKey];
        leafUniformsRef.current.uLeafTint.value.set(t.leafTint);
        leafUniformsRef.current.uLeafMix.value = t.leafMix;

        if (sceneRef.current) {
            sceneRef.current.background = new THREE.Color(t.bg);
            sceneRef.current.fog = new THREE.Fog(t.bg, 20, 38);
        }
        if (pedestalRef.current) {
            pedestalRef.current.material.color.set(t.pedestal);
        }
    }, [themeKey]);

    useEffect(() => {
        selectedPersonIdRef.current = selectedPersonId;
        applySelectionAndFilter(selectedPersonId, tierFilter);
    }, [selectedPersonId, tierFilter, applySelectionAndFilter]);

    useEffect(() => {
        tierFilterRef.current = tierFilter;
        const spot = tierSpotRef.current;
        const hemi = hemiLightRef.current;
        const zoneRing = zoneRingRef.current;

        if (tierFilter === 'all') {
            targetYRef.current = 3.0;
            if (hemi)
                hemi.intensity = 1.25;
            if (spot)
                spot.intensity = 0;
            if (zoneRing)
                zoneRing.visible = false;
        }
        else {
            const zoneConfig = tierFilter === 'root'
                ? { y: 0.75, radius: 1.75, color: '#D4A373' }
                : tierFilter === 'trunk'
                    ? { y: 2.95, radius: 1.65, color: '#43A047' }
                    : { y: 4.85, radius: 2.15, color: '#E76F51' };

            targetYRef.current = zoneConfig.y;
            if (hemi)
                hemi.intensity = 0.58;
            if (spot) {
                spot.intensity = 6.5;
                spot.color.set(zoneConfig.color);
                spot.position.set(0, zoneConfig.y + 3.8, 6.2);
                spot.target.position.set(0, zoneConfig.y, 0);
                spot.target.updateMatrixWorld();
            }
            if (zoneRing) {
                zoneRing.visible = true;
                zoneRing.position.y = zoneConfig.y;
                zoneRing.scale.setScalar(zoneConfig.radius);
                zoneRing.material.color.set(zoneConfig.color);
            }
        }
    }, [tierFilter]);

    // Load .glb ONCE on mount
    useEffect(() => {
        const container = mountRef.current;
        if (!container)
            return;

        const width = container.clientWidth || 380;
        const height = container.clientHeight || 520;
        const initTheme = TREE_THEMES[themeKey];

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(initTheme.bg);
        scene.fog = new THREE.Fog(initTheme.bg, 20, 38);
        sceneRef.current = scene;

        const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
        camera.position.set(0, 4.2, 13.8);
        cameraRef.current = camera;

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, window.innerWidth < 768 ? 1.5 : 2));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.15;
        container.innerHTML = '';
        container.appendChild(renderer.domElement);

        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.06;
        controls.target.set(0, 3.0, 0);
        controls.minDistance = 5.5;
        controls.maxDistance = 22;
        controls.maxPolarAngle = Math.PI * 0.49;
        controls.minPolarAngle = Math.PI * 0.16;
        controls.autoRotate = autoRotateRef.current;
        controls.autoRotateSpeed = 0.45;
        controlsRef.current = controls;

        const hemiLight = new THREE.HemisphereLight('#FFFDF7', '#8D6E63', 1.25);
        scene.add(hemiLight);
        hemiLightRef.current = hemiLight;

        const keyLight = new THREE.DirectionalLight('#FFF6E5', 1.8);
        keyLight.position.set(7, 15, 10);
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.width = 1024;
        keyLight.shadow.mapSize.height = 1024;
        scene.add(keyLight);
        keyLightRef.current = keyLight;

        const fillLight = new THREE.DirectionalLight('#DCECDF', 0.85);
        fillLight.position.set(-8, 7, -6);
        scene.add(fillLight);
        fillLightRef.current = fillLight;

        const tierSpot = new THREE.SpotLight('#F4A261', 0, 18, Math.PI / 4, 0.6, 1.2);
        tierSpot.position.set(0, 6, 6);
        scene.add(tierSpot);
        scene.add(tierSpot.target);
        tierSpotRef.current = tierSpot;

        const zoneRingGeo = new THREE.TorusGeometry(1, 0.025, 12, 64);
        const zoneRingMat = new THREE.MeshBasicMaterial({
            color: '#F4A261',
            transparent: true,
            opacity: 0.45,
        });
        const zoneRing = new THREE.Mesh(zoneRingGeo, zoneRingMat);
        zoneRing.rotation.x = Math.PI / 2;
        zoneRing.visible = false;
        scene.add(zoneRing);
        zoneRingRef.current = zoneRing;

        const baseGeo = new THREE.CylinderGeometry(4.2, 4.4, 0.12, 64);
        const baseMat = new THREE.MeshStandardMaterial({
            color: initTheme.pedestal,
            roughness: 0.9,
            metalness: 0.02,
        });
        const base = new THREE.Mesh(baseGeo, baseMat);
        base.position.y = -0.06;
        base.receiveShadow = true;
        scene.add(base);
        pedestalRef.current = base;

        const dynamicGroup = new THREE.Group();
        scene.add(dynamicGroup);
        dynamicGroupRef.current = dynamicGroup;

        // Floating Sunlit Pollen / Firefly Particles around the canopy
        const particleCount = 85;
        const particlePositions = new Float32Array(particleCount * 3);
        const particlePhases = new Float32Array(particleCount);
        for (let i = 0; i < particleCount; i++) {
            const a = Math.random() * Math.PI * 2;
            const r = 0.8 + Math.random() * 2.8;
            particlePositions[i * 3] = Math.cos(a) * r;
            particlePositions[i * 3 + 1] = 0.6 + Math.random() * 5.8;
            particlePositions[i * 3 + 2] = Math.sin(a) * r;
            particlePhases[i] = Math.random() * Math.PI * 2;
        }
        const particleGeo = new THREE.BufferGeometry();
        particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
        const pCanvas = document.createElement('canvas');
        pCanvas.width = 32;
        pCanvas.height = 32;
        const pCtx = pCanvas.getContext('2d');
        const pGrad = pCtx.createRadialGradient(16, 16, 1, 16, 16, 15);
        pGrad.addColorStop(0, 'rgba(255, 240, 175, 1)');
        pGrad.addColorStop(0.5, 'rgba(244, 162, 97, 0.55)');
        pGrad.addColorStop(1, 'rgba(244, 162, 97, 0)');
        pCtx.fillStyle = pGrad;
        pCtx.fillRect(0, 0, 32, 32);
        const pTex = new THREE.CanvasTexture(pCanvas);
        const particleMat = new THREE.PointsMaterial({
            size: 0.16,
            map: pTex,
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
        });
        const particles = new THREE.Points(particleGeo, particleMat);
        scene.add(particles);

        const loadStartMs = performance.now();
        const timerId = window.setInterval(() => {
            setLoadingElapsedSec(((performance.now() - loadStartMs) / 1000).toFixed(1));
        }, 100);

        const applyTreeModel = (rawModel) => {
            const model = rawModel.clone();
            const box = new THREE.Box3().setFromObject(model);
            const size = new THREE.Vector3();
            box.getSize(size);
            const maxDim = Math.max(size.x, size.y, size.z) || 1;
            const scale = 8.4 / maxDim;
            model.scale.setScalar(scale);

            const scaledBox = new THREE.Box3().setFromObject(model);
            const center = new THREE.Vector3();
            scaledBox.getCenter(center);
            model.position.x -= center.x;
            model.position.z -= center.z;
            model.position.y -= scaledBox.min.y;

            const treeMeshes = [];
            model.traverse((child) => {
                if (child.isMesh) {
                    const mesh = child;
                    mesh.castShadow = true;
                    mesh.receiveShadow = true;
                    treeMeshes.push(mesh);

                    // Inject GPU shader hook to recolor ONLY green leaves while keeping walnut bark & stone intact!
                    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
                    mats.forEach((mat) => {
                        if (mat && mat instanceof THREE.MeshStandardMaterial) {
                            mat.onBeforeCompile = (shader) => {
                                shader.uniforms.uLeafTint = leafUniformsRef.current.uLeafTint;
                                shader.uniforms.uLeafMix = leafUniformsRef.current.uLeafMix;
                                shader.fragmentShader =
                                    'uniform vec3 uLeafTint;\nuniform float uLeafMix;\n' +
                                        shader.fragmentShader;
                                shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
                  float isLeaf = smoothstep(0.015, 0.10, diffuseColor.g - max(diffuseColor.r, diffuseColor.b));
                  float leafLum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
                  vec3 themedLeaf = uLeafTint * (0.72 + leafLum * 1.65);
                  diffuseColor.rgb = mix(diffuseColor.rgb, themedLeaf, isLeaf * uLeafMix);`);
                            };
                            mat.needsUpdate = true;
                        }
                    });
                }
            });

            scene.add(model);
            model.updateMatrixWorld(true);

            // Keep prebuilt hanging signs visible and map each slot object so we attach user icons onto them
            const medallionGroup = model.getObjectByName('family_medallions');
            if (medallionGroup && medallionGroup.children.length > 0) {
                medallionGroup.visible = true;
                const slots = medallionGroup.children.map((slotObj) => {
                    const b = new THREE.Box3().setFromObject(slotObj);
                    const c = new THREE.Vector3();
                    b.getCenter(c);
                    return { center: c, obj: slotObj };
                }).sort((a, b) => a.center.y - b.center.y);
                prebuiltSlotsRef.current = slots;
            }
            else {
                prebuiltSlotsRef.current = [];
            }

            const finalBox = new THREE.Box3().setFromObject(model);
            treeMeshesRef.current = treeMeshes;
            treeHeightRef.current = finalBox.max.y - finalBox.min.y || 6.5;
            rebuildTreeMembers();
            window.clearInterval(timerId);
            setLoadProgress(100);
            setLastLoadSec(((performance.now() - loadStartMs) / 1000).toFixed(2));
            setIsLoaded(true);
        };

        const applyFlowerModel = (rawFlower) => {
            const flower = rawFlower.clone();
            const box = new THREE.Box3().setFromObject(flower);
            const size = new THREE.Vector3();
            box.getSize(size);
            const maxDim = Math.max(size.x, size.y, size.z) || 1;
            const scale = 0.62 / maxDim;
            flower.scale.setScalar(scale);

            const scaledBox = new THREE.Box3().setFromObject(flower);
            const center = new THREE.Vector3();
            scaledBox.getCenter(center);
            flower.position.x -= center.x;
            flower.position.z -= center.z;
            flower.position.y -= scaledBox.min.y + 0.08;

            flower.traverse((child) => {
                if (child.isMesh) {
                    child.castShadow = true;
                    child.receiveShadow = true;
                }
            });

            const wrapper = new THREE.Group();
            wrapper.add(flower);
            flowerModelRef.current = wrapper;
            if (treeMeshesRef.current.length > 0) {
                rebuildTreeMembers();
            }
        };

        const dracoLoader = new DRACOLoader();
        dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
        const loader = new GLTFLoader();
        loader.setDRACOLoader(dracoLoader);

        if (cachedFlowerScene) {
            applyFlowerModel(cachedFlowerScene);
        }
        else {
            // Load custom Meshy 3D flower .glb (non-blocking)
            loader.load('/models/clan1-flower.glb', (gltf) => {
                cachedFlowerScene = gltf.scene;
                applyFlowerModel(gltf.scene);
            }, undefined, () => {
                // Fallback to procedural 2-layer flower if unavailable
            });
        }

        setIsLoaded(false);
        setLoadProgress(0);
        const cachedModel = cachedTreeScenes.get(modelPath);
        if (cachedModel) {
            applyTreeModel(cachedModel);
        }
        else {
            loader.load(modelPath, (gltf) => {
                cachedTreeScenes.set(modelPath, gltf.scene);
                applyTreeModel(gltf.scene);
            }, (xhr) => {
                if (xhr.total > 0) {
                    setLoadProgress(Math.round((xhr.loaded / xhr.total) * 100));
                }
            }, () => {
                window.clearInterval(timerId);
                treeMeshesRef.current = [];
                treeHeightRef.current = 6.5;
                rebuildTreeMembers();
                setLastLoadSec(((performance.now() - loadStartMs) / 1000).toFixed(2));
                setIsLoaded(true);
            });
        }

        const raycaster = new THREE.Raycaster();
        const pointer = new THREE.Vector2();
        let pointerDownPos = { x: 0, y: 0 };

        const updatePointer = (e) => {
            const rect = renderer.domElement.getBoundingClientRect();
            pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        };

        const onPointerDown = (e) => {
            pointerDownPos = { x: e.clientX, y: e.clientY };
        };

        const onPointerMove = (e) => {
            updatePointer(e);
            raycaster.setFromCamera(pointer, camera);
            const hits = raycaster.intersectObjects(clickableTargetsRef.current, false);
            if (hits.length > 0) {
                const p = objToPersonRef.current.get(hits[0].object) ?? null;
                renderer.domElement.style.cursor = 'pointer';
                setHoveredPerson(p);
            }
            else {
                renderer.domElement.style.cursor = 'grab';
                setHoveredPerson(null);
            }
        };

        const onPointerUp = (e) => {
            const dx = e.clientX - pointerDownPos.x;
            const dy = e.clientY - pointerDownPos.y;
            if (Math.hypot(dx, dy) > 6)
                return;

            updatePointer(e);
            raycaster.setFromCamera(pointer, camera);
            const hits = raycaster.intersectObjects(clickableTargetsRef.current, false);
            if (hits.length > 0) {
                const p = objToPersonRef.current.get(hits[0].object);
                if (p) {
                    setSelectedPersonId((prev) => (prev === p.id ? null : p.id));
                }
            }
            else {
                setSelectedPersonId(null);
            }
        };

        renderer.domElement.addEventListener('pointerdown', onPointerDown);
        renderer.domElement.addEventListener('pointermove', onPointerMove);
        renderer.domElement.addEventListener('pointerup', onPointerUp);

        const handleResize = () => {
            if (!container)
                return;
            const w = container.clientWidth || 380;
            const h = container.clientHeight || 520;
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
        };
        window.addEventListener('resize', handleResize);

        let animId = 0;
        const clock = new THREE.Clock();
        const animate = () => {
            if (!activeRef.current) {
                animId = 0;
                return;
            }
            animId = requestAnimationFrame(animate);
            const t = clock.getElapsedTime();

            // Living motion: gentle float on medallions + halo pulse
            nodeVisualsRef.current.forEach((item) => {
                const { halo, sprite, baseSpriteY, phase } = item;
                sprite.position.y = baseSpriteY + Math.sin(t * 1.4 + phase) * 0.035;
                if (item.targetScaleX && item.targetScaleY) {
                    sprite.scale.x += (item.targetScaleX - sprite.scale.x) * 0.16;
                    sprite.scale.y += (item.targetScaleY - sprite.scale.y) * 0.16;
                }
                if (halo.visible) {
                    const s = 1 + Math.sin(t * 4) * 0.12;
                    halo.scale.set(s, s, 1);
                }
            });

            // Subtle magic-lore flow along connected leylines
            linkVisualsRef.current.forEach(({ mesh, sparkMesh, curve, phase = 0 }) => {
                if (mesh.visible && sparkMesh && curve) {
                    const u = (t * 0.38 + phase) % 1;
                    curve.getPointAt(u, sparkMesh.position);
                    const pulse = 0.85 + Math.sin(t * 4.5 + phase * 6.28) * 0.25;
                    sparkMesh.scale.setScalar(pulse);
                    mesh.material.opacity = 0.62 + 0.28 * Math.sin(t * 2.8 + phase * 6.28);
                }
            });

            // Gentle breeze sway on 3D flowers
            flowerInstancesRef.current.forEach(({ obj, baseRotZ, baseY, phase }) => {
                obj.rotation.z = baseRotZ + Math.sin(t * 1.7 + phase) * 0.06;
                obj.position.y = baseY + Math.cos(t * 1.3 + phase) * 0.02;
            });

            // Drifting sunlit pollen particles
            const pAttr = particleGeo.attributes.position;
            for (let i = 0; i < particleCount; i++) {
                let py = pAttr.getY(i) + 0.004;
                if (py > 6.5)
                    py = 0.5;
                pAttr.setY(i, py);
                pAttr.setX(i, pAttr.getX(i) + Math.sin(t * 0.8 + particlePhases[i]) * 0.0018);
            }
            pAttr.needsUpdate = true;

            controls.target.y += (targetYRef.current - controls.target.y) * 0.08;
            controls.update();
            renderer.render(scene, camera);
        };
        resumeAnimRef.current = () => {
            if (activeRef.current && !animId) {
                clock.getDelta();
                animate();
            }
        };
        if (activeRef.current) {
            animate();
        }

        return () => {
            cancelAnimationFrame(animId);
            window.removeEventListener('resize', handleResize);
            renderer.domElement.removeEventListener('pointerdown', onPointerDown);
            renderer.domElement.removeEventListener('pointermove', onPointerMove);
            renderer.domElement.removeEventListener('pointerup', onPointerUp);
            controls.dispose();
            dracoLoader.dispose();
            // Full WebGL memory cleanup to prevent GPU leaks across tab switches
            scene.traverse((obj) => {
                if (obj.geometry) {
                    obj.geometry.dispose();
                }
                const mat = obj.material;
                if (mat) {
                    const mats = Array.isArray(mat) ? mat : [mat];
                    mats.forEach((m) => {
                        Object.values(m).forEach((val) => {
                            if (val && typeof val.dispose === 'function') {
                                val.dispose();
                            }
                        });
                        m.dispose();
                    });
                }
            });
            renderer.dispose();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [modelPath]);

    const handleResetCamera = useCallback(() => {
        if (!cameraRef.current || !controlsRef.current) return;
        const cam = cameraRef.current;
        const nodes = nodeVisualsRef.current;
        const aspect = Math.max(0.55, cam.aspect || 1);
        const fovRad = THREE.MathUtils.degToRad(cam.fov || 40);
        const halfV = Math.tan(fovRad * 0.5);
        const halfH = halfV * aspect;

        let maxR = isCircleTree
            ? Math.max(3.2, 2.5 + Math.floor(Math.max(0, nodes.length - 1) / 16) * 1.2)
            : Math.max(2.5, 2.5 + Math.floor(Math.max(0, nodes.length - 1) / 18) * 0.95);
        let minY = 0.5;
        let maxY = treeHeightRef.current || 6.5;
        if (nodes.length > 0) {
            nodes.forEach((n) => {
                const p = n.sprite.position;
                maxR = Math.max(maxR, Math.hypot(p.x, p.z) + 0.9);
                minY = Math.min(minY, p.y - 0.6);
                maxY = Math.max(maxY, p.y + 0.9);
            });
        }
        const midY = (minY + maxY) * 0.5;
        const spanY = Math.max(3.8, maxY - minY);
        const distV = (spanY * 0.58) / halfV;
        const distH = (maxR * 1.15) / halfH;
        const fitDist = Math.min(26, Math.max(10.5, distV, distH));
        cam.position.set(0, midY + 1.1, fitDist);
        controlsRef.current.target.set(0, midY, 0);
        controlsRef.current.update();
    }, [isCircleTree]);

    useEffect(() => {
        activeRef.current = active;
        if (active) {
            resumeAnimRef.current?.();
            window.dispatchEvent(new Event('resize'));
        }
    }, [active]);

    // Instantly re-render roots, hanging branches, twigs & leylines when `people` changes!
    useEffect(() => {
        if (isLoaded) {
            rebuildTreeMembers();
            handleResetCamera();
        }
    }, [people, isLoaded, rebuildTreeMembers, handleResetCamera]);

    const selectedPerson = selectedPersonId
        ? people.find((p) => p.id === selectedPersonId) ?? null
        : null;
    const activeFocusPerson = selectedPerson ?? hoveredPerson;
    const activeTheme = TREE_THEMES[themeKey];

    return (<div className={fullPage ? 'flex-1 flex flex-col gap-2 h-full' : 'space-y-2.5'}>
      <div className={`relative rounded-3xl border border-[#DFD8C8] overflow-hidden shadow-inner transition-colors ${fullPage ? 'flex-1 flex flex-col' : ''}`} style={{ backgroundColor: activeTheme.bg }}>
        <div ref={mountRef} className={`w-full touch-none ${fullPage ? 'flex-1 min-h-[70dvh]' : 'h-[460px] sm:h-[520px]'}`}/>

        {!isLoaded && (<div className="absolute inset-0 bg-[#F5F2EA]/90 backdrop-blur-xs flex flex-col items-center justify-center gap-3 px-6 pointer-events-none">
            <div className="w-12 h-12 rounded-2xl bg-[#E6EFE6] border border-[#CFE0D0] flex items-center justify-center shadow-xs">
              <Loader2 className="w-6 h-6 text-[#1B4D2B] animate-spin"/>
            </div>
            <div className="text-center space-y-1">
              <div className="text-xs font-bold text-[#1B2A1E]">
                Generating 3D Family Tree • {loadingElapsedSec}s
                {loadProgress > 0 ? ` • ${loadProgress}%` : ''}
              </div>
              <div className="w-48 h-1.5 rounded-full bg-[#E5E0D5] overflow-hidden mx-auto">
                <div className="h-full bg-[#1B4D2B] transition-all duration-150" style={{ width: `${Math.max(12, loadProgress)}%` }}/>
              </div>
              <div className="text-[10px] text-[#5C6B5E]">
                Optimizing Draco geometry &amp; verified medallions...
              </div>
            </div>
          </div>)}

        {isLoaded && lastLoadSec && (<div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-white/90 border border-[#E5E0D5] text-[10px] font-semibold text-[#1B4D2B] shadow-2xs pointer-events-none">
            3D Tree ready in {lastLoadSec}s
          </div>)}

        {/* Top Generation Focus Filter + Orbit Controls */}
        <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-1.5">
          <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white/95 border border-[#E5E0D5] shadow-xs">
            {[
            ['all', 'All'],
            ['root', 'Roots'],
            ['trunk', 'Trunk'],
            ['flower', 'Flowers'],
        ].map(([key, label]) => (<button key={key} onClick={() => setTierFilter(key)} className={`px-2 py-0.5 rounded-full text-[10px] font-bold transition cursor-pointer ${tierFilter === key
                ? 'bg-[#1B4D2B] text-white'
                : 'text-[#5C6B5E] hover:text-[#1B2A1E]'}`}>
                {label}
              </button>))}
          </div>

          <div className="flex items-center gap-1">
            <button onClick={() => setAutoRotate((v) => !v)} className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-white/95 border border-[#E5E0D5] text-[10px] font-semibold text-[#1B2A1E] hover:bg-white cursor-pointer shadow-xs">
              {autoRotate ? <Pause className="w-3 h-3"/> : <Play className="w-3 h-3"/>}
              <span>{autoRotate ? 'Pause' : 'Orbit'}</span>
            </button>
            <button onClick={handleResetCamera} className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-white/95 border border-[#E5E0D5] text-[10px] font-semibold text-[#1B2A1E] hover:bg-white cursor-pointer shadow-xs" title="Auto-Fit 3D camera">
              <Maximize2 className="w-3 h-3"/>
              <span>Auto Fit</span>
            </button>
          </div>
        </div>

        {/* Bottom Selected / Hover Focus Card */}
        {activeFocusPerson ? (<div className="absolute bottom-3 left-3 right-3 mx-auto max-w-xs px-3 py-2 rounded-2xl bg-white/95 backdrop-blur-xs border border-[#1B4D2B]/30 shadow-lg flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-xs font-bold text-[#1B2A1E] truncate">
                {activeFocusPerson.name}
              </div>
              <div className="text-[10px] text-[#6D4C41] font-medium truncate">
                {activeFocusPerson.roleLabel} • {activeFocusPerson.birthYear} •{' '}
                {activeFocusPerson.city}
              </div>
              {selectedPerson && (<div className="flex items-center gap-2 text-[9px] text-[#5C6B5E] mt-0.5">
                  <span className="inline-flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#4ADE80]"/> Hierarchy
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#EF4444]"/> Spouse
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#F4A261]"/> Branch
                  </span>
                </div>)}
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button onClick={() => onSelectPerson(activeFocusPerson)} className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#1B4D2B] text-white cursor-pointer hover:bg-[#143B20]">
                <User className="w-3 h-3"/>
                <span>Edit / Profile</span>
              </button>
              {selectedPerson && (<button onClick={() => {
                    setSelectedPersonId(null);
                    setHoveredPerson(null);
                }} aria-label="Clear selection" className="p-1 rounded-full bg-[#EFEBE2] text-[#4A584C] hover:bg-[#E2DDD1] cursor-pointer">
                  <X className="w-3 h-3"/>
                </button>)}
            </div>
          </div>) : (<div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/90 border border-[#E5E0D5] text-[10px] font-medium text-[#5C6B5E] pointer-events-none whitespace-nowrap shadow-2xs">
            Tap any user to reveal their leylines • Drag to orbit
          </div>)}
      </div>

      {/* Bottom Seasonal Tree Leaves Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 px-3 py-2 rounded-2xl bg-white border border-[#E5E0D5] shadow-2xs">
        <span className="text-[11px] font-bold text-[#5C6B5E]">Season Leaves</span>
        <div className="flex flex-wrap items-center gap-1">
          {Object.keys(TREE_THEMES).map((key) => {
            const theme = TREE_THEMES[key];
            const active = themeKey === key;
            return (<button key={key} onClick={() => setThemeKey(key)} className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-semibold transition cursor-pointer border ${active
                    ? 'bg-[#1B4D2B] text-white border-[#1B4D2B]'
                    : 'bg-[#FAF8F2] text-[#4A584C] border-[#E5E0D5] hover:border-[#1B4D2B]/40'}`}>
                <span className="w-2.5 h-2.5 rounded-full border border-black/15" style={{ backgroundColor: theme.swatch }}/>
                <span>{theme.label}</span>
              </button>);
        })}
        </div>
      </div>
    </div>);
};


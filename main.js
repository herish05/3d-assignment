import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { DragControls } from 'three/addons/controls/DragControls.js';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';

// --- 1. INITIALIZATION ---
const scene = new THREE.Scene();
// Start in Dark Mode
scene.background = new THREE.Color(0x080808);
scene.fog = new THREE.Fog(0x080808, 10, 50);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(12, 8, 12);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

// --- 2. LIGHTING SYSTEM ---
const ambientLight = new THREE.AmbientLight(0x404040, 0.4);
scene.add(ambientLight);

const ceilingLights = [];
const lightPositions = [
    {x: -4, z: -4}, {x: 0, z: -4}, {x: 4, z: -4},
    {x: -4, z: 0}, {x: 0, z: 0}, {x: 4, z: 0},
    {x: -4, z: 4}, {x: 0, z: 4}, {x: 4, z: 4}
];

lightPositions.forEach(pos => {
    const light = new THREE.PointLight(0xffffff, 15, 10);
    light.position.set(pos.x, 5.8, pos.z);
    light.castShadow = true;
    scene.add(light);
    ceilingLights.push(light);

    const panel = new THREE.Mesh(
        new THREE.PlaneGeometry(1, 1),
        new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.5 })
    );
    panel.rotation.x = Math.PI / 2;
    panel.position.set(pos.x, 5.9, pos.z);
    scene.add(panel);
});

// Neon Light (Blue)
const neonLight = new THREE.PointLight(0x00f2ff, 30, 20);
neonLight.position.set(0, 3, -8);
neonLight.visible = false;
scene.add(neonLight);

// NEW: Warm Yellow Lights
const yellowLights = [];
const yellowLightPositions = [{x: -8, z: 0}, {x: 8, z: 0}];
yellowLightPositions.forEach(pos => {
    const yLight = new THREE.PointLight(0xffaa00, 25, 15);
    yLight.position.set(pos.x, 4, pos.z);
    yLight.visible = false;
    scene.add(yLight);
    yellowLights.push(yLight);
});

// Projector Light
const projectorLight = new THREE.SpotLight(0xffffff, 100, 15, Math.PI/6, 0.5);
projectorLight.position.set(0, 5, 5);
projectorLight.target.position.set(0, 2, -8);
projectorLight.visible = false;
scene.add(projectorLight);
scene.add(projectorLight.target);

// --- 3. ROOM, WALLS & TEXTURE ---
const textureLoader = new THREE.TextureLoader();
const wallTexture = textureLoader.load('https://threejs.org/examples/textures/brick_diffuse.jpg');
wallTexture.wrapS = THREE.RepeatWrapping;
wallTexture.wrapT = THREE.RepeatWrapping;
wallTexture.repeat.set(4, 2);

const floorMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.3, metalness: 0.4 });
const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), floorMat);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

const wallMat = new THREE.MeshStandardMaterial({ map: wallTexture, color: 0x666666 });
const plainWallMat = new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: 0.9 });

// Back Wall
const backWall = new THREE.Mesh(new THREE.BoxGeometry(20, 6, 0.5), wallMat);
backWall.position.set(0, 3, -10);
backWall.receiveShadow = true;
scene.add(backWall);

// NEW: Left & Right Walls
const leftWall = new THREE.Mesh(new THREE.BoxGeometry(20, 6, 0.5), plainWallMat);
leftWall.position.set(-10, 3, 0);
leftWall.rotation.y = Math.PI / 2;
leftWall.receiveShadow = true;
scene.add(leftWall);

const rightWall = new THREE.Mesh(new THREE.BoxGeometry(20, 6, 0.5), plainWallMat);
rightWall.position.set(10, 3, 0);
rightWall.rotation.y = Math.PI / 2;
rightWall.receiveShadow = true;
scene.add(rightWall);

// NEW: Front Wall with Entry Gate (Gate is from x = -2 to 2)
const frontWallLeft = new THREE.Mesh(new THREE.BoxGeometry(8, 6, 0.5), plainWallMat);
frontWallLeft.position.set(-6, 3, 10);
scene.add(frontWallLeft);

const frontWallRight = new THREE.Mesh(new THREE.BoxGeometry(8, 6, 0.5), plainWallMat);
frontWallRight.position.set(6, 3, 10);
scene.add(frontWallRight);

const frontWallTop = new THREE.Mesh(new THREE.BoxGeometry(4, 2, 0.5), plainWallMat);
frontWallTop.position.set(0, 5, 10); // Placed above the 4-unit high gate
scene.add(frontWallTop);

// Screen
const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 4.5),
    new THREE.MeshStandardMaterial({ color: 0xcccccc, emissive: 0x000000 })
);
screen.position.set(0, 3, -9.7);
scene.add(screen);

// --- 4. POSTERS ---
// Using reliable placeholder images to simulate good looking wall posters
const posterGeo = new THREE.PlaneGeometry(3, 4);

const posterTex1 = textureLoader.load('https://picsum.photos/seed/cyberpunk/400/600');
const poster1 = new THREE.Mesh(posterGeo, new THREE.MeshStandardMaterial({ map: posterTex1, roughness: 0.4 }));
poster1.position.set(-9.7, 3, 0);
poster1.rotation.y = Math.PI / 2;
scene.add(poster1);

const posterTex2 = textureLoader.load('https://picsum.photos/seed/abstractart/400/600');
const poster2 = new THREE.Mesh(posterGeo, new THREE.MeshStandardMaterial({ map: posterTex2, roughness: 0.4 }));
poster2.position.set(9.7, 3, 0);
poster2.rotation.y = -Math.PI / 2;
scene.add(poster2);

// --- 5. FURNITURE ---
const table = new THREE.Mesh(
    new THREE.BoxGeometry(8, 0.2, 4),
    new THREE.MeshStandardMaterial({ color: 0x1a1a1a, metalness: 0.8, roughness: 0.2 })
);
table.position.y = 1.2;
table.castShadow = true;
table.receiveShadow = true;
scene.add(table);

const tableLegGeo = new THREE.BoxGeometry(0.2, 1.2, 0.2);
const legPositions = [{x: 3.8, z: 1.8}, {x: -3.8, z: 1.8}, {x: 3.8, z: -1.8}, {x: -3.8, z: -1.8}];
legPositions.forEach(pos => {
    const leg = new THREE.Mesh(tableLegGeo, new THREE.MeshStandardMaterial({color: 0x000000}));
    leg.position.set(pos.x, 0.6, pos.z);
    scene.add(leg);
});

function createChair(x, z, rotY) {
    const chair = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: 0x333333 });
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.1, 0.8), mat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1, 0.1), mat);
    back.position.set(0, 0.5, -0.4);
    const legGeo = new THREE.BoxGeometry(0.05, 0.6, 0.05);
    const l1 = new THREE.Mesh(legGeo, mat); l1.position.set(0.3, -0.3, 0.3);
    const l2 = new THREE.Mesh(legGeo, mat); l2.position.set(-0.3, -0.3, 0.3);
    const l3 = new THREE.Mesh(legGeo, mat); l3.position.set(0.3, -0.3, -0.3);
    const l4 = new THREE.Mesh(legGeo, mat); l4.position.set(-0.3, -0.3, -0.3);
    chair.add(seat, back, l1, l2, l3, l4);
    chair.position.set(x, 0.6, z);
    chair.rotation.y = rotY;
    scene.add(chair);
}

const seatPositions = [
    {x: -3, z: 2.5, r: Math.PI}, {x: -1, z: 2.5, r: Math.PI}, {x: 1, z: 2.5, r: Math.PI}, {x: 3, z: 2.5, r: Math.PI},
    {x: -3, z: -2.5, r: 0}, {x: -1, z: -2.5, r: 0}, {x: 1, z: -2.5, r: 0}, {x: 3, z: -2.5, r: 0}
];

// --- 6. DRAGGABLE OBJECTS ---
const draggableObjects = [];
seatPositions.forEach(pos => {
    createChair(pos.x, pos.z, pos.r);
    const laptop = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.03, 0.3), new THREE.MeshStandardMaterial({color: 0x888888}));
    laptop.position.set(pos.x, 1.3, pos.z > 0 ? 1.5 : -1.5);
    laptop.castShadow = true;
    scene.add(laptop);
    draggableObjects.push(laptop);
});

// --- 7. FANS ---
const fans = [];
const fanPositions = [{x: -6, z: -6}, {x: 6, z: -6}];
fanPositions.forEach(pos => {
    const fanGroup = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 5), new THREE.MeshStandardMaterial({color: 0x555555}));
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), new THREE.MeshStandardMaterial({color: 0x333333}));
    head.position.y = 2.5;
    const blades = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.05, 0.2), new THREE.MeshStandardMaterial({color: 0x000000}));
    blades.position.set(0, 2.5, 0.3);
    fanGroup.add(base, head, blades);
    fanGroup.position.set(pos.x, 0, pos.z);
    scene.add(fanGroup);
    fans.push({ group: fanGroup, blades: blades });
});

// --- 8. WALKTHROUGH SYSTEM ---
const orbit = new OrbitControls(camera, renderer.domElement);
const walkControls = new PointerLockControls(camera, document.body);
let isWalking = false;
const moveState = { forward: false, backward: false, left: false, right: false };

window.toggleWalkthrough = () => {
    isWalking = !isWalking;
    const btn = document.getElementById('walkBtn');
    const hint = document.getElementById('controls-hint');
    
    if (isWalking) {
        walkControls.lock();
        btn.innerText = "🚶 Walkthrough: ON";
        hint.style.display = "block";
        orbit.enabled = false;
    } else {
        walkControls.unlock();
        btn.innerText = "🚶 Walkthrough: OFF";
        hint.style.display = "none";
        orbit.enabled = true;
    }
};

window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyW') moveState.forward = true;
    if (e.code === 'KeyS') moveState.backward = true;
    if (e.code === 'KeyA') moveState.left = true;
    if (e.code === 'KeyD') moveState.right = true;
});
window.addEventListener('keyup', (e) => {
    if (e.code === 'KeyW') moveState.forward = false;
    if (e.code === 'KeyS') moveState.backward = false;
    if (e.code === 'KeyA') moveState.left = false;
    if (e.code === 'KeyD') moveState.right = false;
});

// --- 9. INTERACTIVE LOGIC ---
const dragControls = new DragControls(draggableObjects, camera, renderer.domElement);
dragControls.addEventListener('dragstart', () => { orbit.enabled = false; walkControls.unlock(); });
dragControls.addEventListener('dragend', () => { orbit.enabled = true; });
dragControls.addEventListener('drag', (event) => { event.object.position.y = 1.3; });

let isLightMode = false;

window.toggleLightMode = () => {
    isLightMode = !isLightMode;
    const btn = document.getElementById('lightModeBtn');
    
    if (isLightMode) {
        // Switch to Light Mode
        scene.background = new THREE.Color(0xdddddd);
        scene.fog = new THREE.Fog(0xdddddd, 10, 50);
        ambientLight.intensity = 1.2;
        ambientLight.color.setHex(0xffffff);
        floor.material.color.setHex(0x999999);
        plainWallMat.color.setHex(0xaaaaaa);
        wallMat.color.setHex(0xbbbbbb);
        btn.innerText = "☀️ Light Mode: ON";
    } else {
        // Switch to Dark Mode
        scene.background = new THREE.Color(0x080808);
        scene.fog = new THREE.Fog(0x080808, 10, 50);
        ambientLight.intensity = ceilingLights[0].visible ? 0.5 : 0.1;
        ambientLight.color.setHex(0x404040);
        floor.material.color.setHex(0x111111);
        plainWallMat.color.setHex(0x2a2a2a);
        wallMat.color.setHex(0x666666);
        btn.innerText = "🌙 Light Mode: OFF";
    }
};

window.toggleMainLights = () => {
    ceilingLights.forEach(l => l.visible = !l.visible);
    if (!isLightMode) {
        gsap.to(ambientLight, { intensity: ceilingLights[0].visible ? 0.5 : 0.1, duration: 0.5 });
    }
};

window.toggleNeon = () => { neonLight.visible = !neonLight.visible; };
window.toggleYellowLights = () => { yellowLights.forEach(l => l.visible = !l.visible); };

window.toggleProjector = () => {
    projectorLight.visible = !projectorLight.visible;
    gsap.to(screen.material.emissive, { r: projectorLight.visible ? 0.5 : 0, g: projectorLight.visible ? 0.5 : 0, b: projectorLight.visible ? 0.8 : 0, duration: 0.5 });
};

window.toggleFans = () => { fans.forEach(f => f.blades.userData.spinning = !f.blades.userData.spinning); };

window.setView = (view) => {
    isWalking = false; walkControls.unlock(); orbit.enabled = true;
    document.getElementById('walkBtn').innerText = "🚶 Walkthrough: OFF";
    document.getElementById('controls-hint').style.display = "none";
    
    if(view === 'wide') {
        gsap.to(camera.position, { x: 12, y: 8, z: 15, duration: 2 });
        gsap.to(orbit.target, { x: 0, y: 0, z: 0, duration: 2 });
    } else if (view === 'table') {
        gsap.to(camera.position, { x: 0, y: 3, z: 5, duration: 2 });
        gsap.to(orbit.target, { x: 0, y: 1, z: 0, duration: 2 });
    } else if (view === 'screen') {
        gsap.to(camera.position, { x: 0, y: 3, z: 2, duration: 2 });
        gsap.to(orbit.target, { x: 0, y: 3, z: -10, duration: 2 });
    }
};

function animate() {
    requestAnimationFrame(animate);
    
    if (isWalking && walkControls.isLocked) {
        const speed = 0.1;
        if (moveState.forward) camera.translateZ(-speed);
        if (moveState.backward) camera.translateZ(speed);
        if (moveState.left) camera.translateX(-speed);
        if (moveState.right) camera.translateX(speed);
        camera.position.y = 1.7; // Keep eye level fixed
    }

    fans.forEach(f => { if (f.blades.userData.spinning) f.blades.rotation.y += 0.2; });
    orbit.update();
    renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

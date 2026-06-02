import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { DragControls } from 'three/addons/controls/DragControls.js';

// --- 1. SCENE SETUP ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050505);
scene.fog = new THREE.Fog(0x050505, 5, 30);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(6, 6, 10);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

// --- 2. LIGHTING SYSTEM ---
const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
scene.add(ambientLight);

// Main Ceiling Light
const ceilingLight = new THREE.PointLight(0xffffff, 60, 20);
ceilingLight.position.set(0, 4.5, 0);
ceilingLight.castShadow = true;
scene.add(ceilingLight);

// Neon Accent Lights
const blueLight = new THREE.PointLight(0x00f2ff, 20, 10);
blueLight.position.set(-4, 2, -4);
scene.add(blueLight);

const pinkLight = new THREE.PointLight(0xff00ff, 20, 10);
pinkLight.position.set(4, 2, -4);
scene.add(pinkLight);

// Table Focus Spotlight
const spotLight = new THREE.SpotLight(0xffffff, 30);
spotLight.position.set(0, 5, 2);
spotLight.castShadow = true;
scene.add(spotLight);

// --- 3. ROOM CONSTRUCTION ---
const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 12),
    new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.2, metalness: 0.5 })
);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

const wallMat = new THREE.MeshStandardMaterial({ color: 0x222222 });
const wall1 = new THREE.Mesh(new THREE.BoxGeometry(12, 5, 0.2), wallMat);
wall1.position.set(0, 2.5, -6);
scene.add(wall1);

const wall2 = new THREE.Mesh(new THREE.BoxGeometry(0.2, 5, 12), wallMat);
wall2.position.set(-6, 2.5, 0);
scene.add(wall2);

// --- 4. FURNITURE ---
const tableTop = new THREE.Mesh(
    new THREE.BoxGeometry(3, 0.2, 2),
    new THREE.MeshStandardMaterial({ color: 0x2a1a10 })
);
tableTop.position.y = 1;
tableTop.castShadow = true;
tableTop.receiveShadow = true;
scene.add(tableTop);

// FIXED: Use unique names for geometries
const tableLegGeo = new THREE.BoxGeometry(0.1, 1, 0.1);
const tableLegMat = new THREE.MeshStandardMaterial({color: 0x000000});
const legPositions = [{x: 1.4, z: 0.9}, {x: -1.4, z: 0.9}, {x: 1.4, z: -0.9}, {x: -1.4, z: -0.9}];
legPositions.forEach(pos => {
    const leg = new THREE.Mesh(tableLegGeo, tableLegMat);
    leg.position.set(pos.x, 0.5, pos.z);
    scene.add(leg);
});

// --- 5. DRAGGABLE OBJECTS ---
const draggableObjects = [];

const mug = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.1, 0.3, 16),
    new THREE.MeshStandardMaterial({ color: 0xeeeeee })
);
mug.position.set(0.5, 1.2, 0.3);
mug.castShadow = true;
scene.add(mug);
draggableObjects.push(mug);

const laptop = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 0.05, 0.6),
    new THREE.MeshStandardMaterial({ color: 0x222222 })
);
laptop.position.set(-0.5, 1.1, 0);
laptop.castShadow = true;
scene.add(laptop);
draggableObjects.push(laptop);

const book = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 0.1, 0.4),
    new THREE.MeshStandardMaterial({ color: 0x880000 })
);
book.position.set(0.5, 1.1, -0.4);
book.castShadow = true;
scene.add(book);
draggableObjects.push(book);

// --- 6. THE DANCING PERSON (Robot) ---
const robot = new THREE.Group();

const head = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.4), new THREE.MeshStandardMaterial({ color: 0xaaaaaa }));
head.position.y = 2.2;
robot.add(head);

const body = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1, 0.5), new THREE.MeshStandardMaterial({ color: 0x00f2ff, metalness: 0.8 }));
body.position.y = 1.5;
robot.add(body);

const armGeo = new THREE.BoxGeometry(0.2, 0.8, 0.2);
const armMat = new THREE.MeshStandardMaterial({ color: 0x888888 });
const leftArm = new THREE.Mesh(armGeo, armMat);
leftArm.position.set(-0.6, 1.6, 0);
robot.add(leftArm);
const rightArm = new THREE.Mesh(armGeo, armMat);
rightArm.position.set(0.6, 1.6, 0);
robot.add(rightArm);

// FIXED: Renamed robotLegGeo to avoid "Already Declared" error
const robotLegGeo = new THREE.BoxGeometry(0.2, 0.8, 0.2);
const robotLegMat = new THREE.MeshStandardMaterial({ color: 0x888888 });
const leftLeg = new THREE.Mesh(robotLegGeo, robotLegMat);
leftLeg.position.set(-0.2, 0.6, 0);
robot.add(leftLeg);
const rightLeg = new THREE.Mesh(robotLegGeo, robotLegMat);
rightLeg.position.set(0.2, 0.6, 0);
robot.add(rightLeg);

robot.position.set(-2, 0, -2);
scene.add(robot);

// Dance Animation Logic
function startDancing() {
    gsap.to(robot.position, { y: 0.3, duration: 0.5, repeat: -1, yoyo: true, ease: "power1.inOut" });
    gsap.to(head.rotation, { z: 0.2, duration: 0.5, repeat: -1, yoyo: true });
    gsap.to(leftArm.rotation, { z: 1, duration: 0.5, repeat: -1, yoyo: true });
    gsap.to(rightArm.rotation, { z: -1, duration: 0.5, repeat: -1, yoyo: true });
    gsap.to(leftLeg.rotation, { x: 0.3, duration: 0.5, repeat: -1, yoyo: true });
    gsap.to(rightLeg.rotation, { x: -0.3, duration: 0.5, repeat: -1, yoyo: true });
}
startDancing();

// --- 7. CONTROLS ---
const orbit = new OrbitControls(camera, renderer.domElement);
orbit.enableDamping = true;

const dragControls = new DragControls(draggableObjects, camera, renderer.domElement);
dragControls.addEventListener('dragstart', () => orbit.enabled = false);
dragControls.addEventListener('dragend', () => orbit.enabled = true);
dragControls.addEventListener('drag', (event) => {
    if (event.object === mug) event.object.position.y = 1.2;
    else event.object.position.y = 1.1;
});

// --- 8. INTERACTION FUNCTIONS ---
window.toggleLight = () => {
    ceilingLight.visible = !ceilingLight.visible;
    spotLight.visible = !spotLight.visible;
    gsap.to(ambientLight, { intensity: ceilingLight.visible ? 0.6 : 0.1, duration: 0.5 });
    const btn = document.getElementById('lightBtn');
    if(btn) btn.style.background = ceilingLight.visible ? "white" : "#444";
};

window.resetCamera = () => {
    gsap.to(camera.position, { x: 6, y: 6, z: 10, duration: 1.5, ease: "power2.inOut" });
    gsap.to(orbit.target, { x: 0, y: 0, z: 0, duration: 1.5 });
};

// --- LOOP ---
function animate() {
    requestAnimationFrame(animate);
    orbit.update();
    renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
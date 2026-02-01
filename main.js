import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// Temperature data for major Argentine cities (2025)
// Format: { name, lat, lon, maxTemp, minTemp, province }
const citiesData = [
    { name: "Buenos Aires", lat: -34.6037, lon: -58.3816, maxTemp: 38.5, minTemp: 2.1, province: "Buenos Aires" },
    { name: "Córdoba", lat: -31.4201, lon: -64.1888, maxTemp: 40.2, minTemp: -1.5, province: "Córdoba" },
    { name: "Rosario", lat: -32.9468, lon: -60.6393, maxTemp: 39.8, minTemp: 0.8, province: "Santa Fe" },
    { name: "Mendoza", lat: -32.8895, lon: -68.8458, maxTemp: 41.5, minTemp: -3.2, province: "Mendoza" },
    { name: "San Miguel de Tucumán", lat: -26.8083, lon: -65.2176, maxTemp: 42.8, minTemp: 3.5, province: "Tucumán" },
    { name: "La Plata", lat: -34.9205, lon: -57.9536, maxTemp: 37.9, minTemp: 1.8, province: "Buenos Aires" },
    { name: "Mar del Plata", lat: -38.0055, lon: -57.5426, maxTemp: 34.2, minTemp: -2.8, province: "Buenos Aires" },
    { name: "Salta", lat: -24.7821, lon: -65.4232, maxTemp: 39.5, minTemp: 1.2, province: "Salta" },
    { name: "Santa Fe", lat: -31.6107, lon: -60.6973, maxTemp: 41.0, minTemp: 1.5, province: "Santa Fe" },
    { name: "San Juan", lat: -31.5375, lon: -68.5364, maxTemp: 43.5, minTemp: -2.0, province: "San Juan" },
    { name: "Resistencia", lat: -27.4513, lon: -58.9867, maxTemp: 43.2, minTemp: 5.8, province: "Chaco" },
    { name: "Neuquén", lat: -38.9516, lon: -68.0591, maxTemp: 39.8, minTemp: -6.5, province: "Neuquén" },
    { name: "Posadas", lat: -27.3671, lon: -55.8961, maxTemp: 41.5, minTemp: 6.2, province: "Misiones" },
    { name: "San Salvador de Jujuy", lat: -24.1858, lon: -65.2995, maxTemp: 38.0, minTemp: 0.5, province: "Jujuy" },
    { name: "Bahía Blanca", lat: -38.7196, lon: -62.2724, maxTemp: 40.5, minTemp: -4.2, province: "Buenos Aires" },
    { name: "Paraná", lat: -31.7413, lon: -60.5115, maxTemp: 40.2, minTemp: 1.0, province: "Entre Ríos" },
    { name: "Formosa", lat: -26.1775, lon: -58.1781, maxTemp: 44.5, minTemp: 7.5, province: "Formosa" },
    { name: "San Luis", lat: -33.2950, lon: -66.3356, maxTemp: 40.8, minTemp: -2.5, province: "San Luis" },
    { name: "Santiago del Estero", lat: -27.7951, lon: -64.2615, maxTemp: 45.2, minTemp: 2.8, province: "Santiago del Estero" },
    { name: "Corrientes", lat: -27.4692, lon: -58.8306, maxTemp: 42.5, minTemp: 5.5, province: "Corrientes" },
    { name: "Comodoro Rivadavia", lat: -45.8656, lon: -67.4997, maxTemp: 35.0, minTemp: -8.5, province: "Chubut" },
    { name: "Río Gallegos", lat: -51.6230, lon: -69.2168, maxTemp: 28.5, minTemp: -15.2, province: "Santa Cruz" },
    { name: "Ushuaia", lat: -54.8019, lon: -68.3030, maxTemp: 22.5, minTemp: -12.8, province: "Tierra del Fuego" },
    { name: "Rawson", lat: -43.3002, lon: -65.1023, maxTemp: 36.5, minTemp: -7.0, province: "Chubut" },
    { name: "Viedma", lat: -40.8135, lon: -62.9967, maxTemp: 38.2, minTemp: -5.5, province: "Río Negro" },
    { name: "La Rioja", lat: -29.4131, lon: -66.8559, maxTemp: 44.8, minTemp: 0.0, province: "La Rioja" },
    { name: "Catamarca", lat: -28.4696, lon: -65.7795, maxTemp: 43.0, minTemp: 1.0, province: "Catamarca" },
    { name: "Santa Rosa", lat: -36.6167, lon: -64.2833, maxTemp: 41.0, minTemp: -5.0, province: "La Pampa" },
    { name: "Río Cuarto", lat: -33.1232, lon: -64.3493, maxTemp: 40.5, minTemp: -3.0, province: "Córdoba" },
    { name: "San Rafael", lat: -34.6177, lon: -68.3301, maxTemp: 40.0, minTemp: -5.8, province: "Mendoza" }
];

// Argentina bounds for coordinate conversion
const ARG_BOUNDS = {
    minLat: -55.0,
    maxLat: -21.5,
    minLon: -73.5,
    maxLon: -53.5
};

// Scene setup
let scene, camera, renderer, controls;
let cityMeshes = [];
let argentinaMesh;
let raycaster, mouse;
let hoveredCity = null;
let animationTime = 0;

// Convert lat/lon to 3D coordinates
function latLonTo3D(lat, lon, radius = 1) {
    const x = ((lon - ARG_BOUNDS.minLon) / (ARG_BOUNDS.maxLon - ARG_BOUNDS.minLon) - 0.5) * 10;
    const z = ((lat - ARG_BOUNDS.minLat) / (ARG_BOUNDS.maxLat - ARG_BOUNDS.minLat) - 0.5) * -15;
    return { x, y: 0, z };
}

// Create gradient texture for bars
function createGradientTexture(colorStart, colorEnd) {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    const gradient = ctx.createLinearGradient(0, 0, 0, 64);
    gradient.addColorStop(0, colorEnd);
    gradient.addColorStop(1, colorStart);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1, 64);
    return new THREE.CanvasTexture(canvas);
}

function init() {
    // Scene
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0a1a);
    scene.fog = new THREE.Fog(0x0a0a1a, 15, 40);

    // Camera
    camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 12, 12);
    camera.lookAt(0, 0, 0);

    // Renderer
    renderer = new THREE.WebGLRenderer({ 
        canvas: document.getElementById('canvas'),
        antialias: true 
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Controls
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 5;
    controls.maxDistance = 30;
    controls.maxPolarAngle = Math.PI / 2.2;

    // Raycaster for interaction
    raycaster = new THREE.Raycaster();
    mouse = new THREE.Vector2();

    // Lights
    const ambientLight = new THREE.AmbientLight(0x404060, 0.5);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(5, 10, 5);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);

    const pointLight1 = new THREE.PointLight(0x74b9ff, 0.5, 20);
    pointLight1.position.set(-5, 5, 5);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0xa29bfe, 0.5, 20);
    pointLight2.position.set(5, 5, -5);
    scene.add(pointLight2);

    // Create Argentina base
    createArgentinaBase();

    // Create city bars
    createCityBars();

    // Create grid
    createGrid();

    // Events
    window.addEventListener('resize', onWindowResize);
    window.addEventListener('mousemove', onMouseMove);

    // Add controls hint
    const hint = document.createElement('div');
    hint.id = 'controls-hint';
    hint.textContent = '🖱️ Arrastrá para rotar • Scroll para zoom';
    document.getElementById('container').appendChild(hint);

    animate();
}

function createArgentinaBase() {
    // Create a simplified Argentina shape using an extruded polygon
    const shape = new THREE.Shape();
    
    // Simplified Argentina outline (normalized coordinates)
    const argentinaPoints = [
        [-0.2, 0.95], [0.3, 0.95], [0.4, 0.85], [0.5, 0.7],
        [0.45, 0.5], [0.5, 0.3], [0.4, 0.1], [0.3, -0.1],
        [0.2, -0.3], [0.1, -0.5], [0.0, -0.7], [-0.1, -0.85],
        [-0.15, -0.95], [-0.25, -0.9], [-0.3, -0.7], [-0.4, -0.5],
        [-0.5, -0.3], [-0.45, -0.1], [-0.5, 0.1], [-0.55, 0.3],
        [-0.5, 0.5], [-0.45, 0.7], [-0.35, 0.85]
    ];

    // Scale and position
    const scaleX = 5;
    const scaleZ = 7.5;
    
    shape.moveTo(argentinaPoints[0][0] * scaleX, argentinaPoints[0][1] * scaleZ);
    for (let i = 1; i < argentinaPoints.length; i++) {
        shape.lineTo(argentinaPoints[i][0] * scaleX, argentinaPoints[i][1] * scaleZ);
    }
    shape.closePath();

    const extrudeSettings = {
        depth: 0.15,
        bevelEnabled: true,
        bevelThickness: 0.05,
        bevelSize: 0.05,
        bevelSegments: 3
    };

    const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    geometry.rotateX(-Math.PI / 2);

    const material = new THREE.MeshStandardMaterial({
        color: 0x1a1a3a,
        metalness: 0.3,
        roughness: 0.7,
        transparent: true,
        opacity: 0.9
    });

    argentinaMesh = new THREE.Mesh(geometry, material);
    argentinaMesh.receiveShadow = true;
    argentinaMesh.position.y = -0.1;
    scene.add(argentinaMesh);

    // Add glowing edge
    const edgeGeometry = new THREE.EdgesGeometry(geometry);
    const edgeMaterial = new THREE.LineBasicMaterial({ 
        color: 0x74b9ff, 
        transparent: true, 
        opacity: 0.5 
    });
    const edges = new THREE.LineSegments(edgeGeometry, edgeMaterial);
    edges.position.copy(argentinaMesh.position);
    scene.add(edges);
}

function createCityBars() {
    const hotTexture = createGradientTexture('#ff6b6b', '#ff8787');
    const coldTexture = createGradientTexture('#4dabf7', '#74c0fc');

    citiesData.forEach((city, index) => {
        const pos = latLonTo3D(city.lat, city.lon);
        
        // Calculate bar heights based on temperature
        const maxHeight = (city.maxTemp / 50) * 3;
        const minHeight = ((city.minTemp + 20) / 40) * 2; // Offset for negative temps
        
        const cityGroup = new THREE.Group();
        cityGroup.userData = { city, index };

        // Hot bar (max temperature)
        const hotGeometry = new THREE.BoxGeometry(0.15, maxHeight, 0.15);
        const hotMaterial = new THREE.MeshStandardMaterial({
            color: 0xff6b6b,
            emissive: 0xff3333,
            emissiveIntensity: 0.2,
            metalness: 0.5,
            roughness: 0.3
        });
        const hotBar = new THREE.Mesh(hotGeometry, hotMaterial);
        hotBar.position.set(-0.12, maxHeight / 2, 0);
        hotBar.castShadow = true;
        cityGroup.add(hotBar);

        // Cold bar (min temperature)
        const coldGeometry = new THREE.BoxGeometry(0.15, minHeight, 0.15);
        const coldMaterial = new THREE.MeshStandardMaterial({
            color: 0x4dabf7,
            emissive: 0x3399ff,
            emissiveIntensity: 0.2,
            metalness: 0.5,
            roughness: 0.3
        });
        const coldBar = new THREE.Mesh(coldGeometry, coldMaterial);
        coldBar.position.set(0.12, minHeight / 2, 0);
        coldBar.castShadow = true;
        cityGroup.add(coldBar);

        // City marker base
        const markerGeometry = new THREE.CylinderGeometry(0.25, 0.3, 0.08, 16);
        const markerMaterial = new THREE.MeshStandardMaterial({
            color: 0x2a2a4a,
            metalness: 0.8,
            roughness: 0.2
        });
        const marker = new THREE.Mesh(markerGeometry, markerMaterial);
        marker.position.y = 0.04;
        cityGroup.add(marker);

        // Position the group
        cityGroup.position.set(pos.x, 0, pos.z);
        
        scene.add(cityGroup);
        cityMeshes.push(cityGroup);
    });
}

function createGrid() {
    const gridHelper = new THREE.GridHelper(20, 20, 0x303050, 0x202040);
    gridHelper.position.y = -0.15;
    scene.add(gridHelper);
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function onMouseMove(event) {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    
    const intersects = raycaster.intersectObjects(cityMeshes, true);
    
    const tooltip = document.getElementById('tooltip');
    const infoPanel = document.getElementById('info-panel');
    
    if (intersects.length > 0) {
        let cityGroup = intersects[0].object;
        while (cityGroup.parent && !cityGroup.userData.city) {
            cityGroup = cityGroup.parent;
        }
        
        if (cityGroup.userData.city) {
            const city = cityGroup.userData.city;
            
            if (hoveredCity !== cityGroup) {
                hoveredCity = cityGroup;
                
                // Update info panel
                infoPanel.innerHTML = `
                    <div class="city-name">${city.name}</div>
                    <div class="temp-row">
                        <span class="temp-label">Máxima 2025</span>
                        <span class="temp-value hot">${city.maxTemp}°C</span>
                    </div>
                    <div class="temp-row">
                        <span class="temp-label">Mínima 2025</span>
                        <span class="temp-value cold">${city.minTemp}°C</span>
                    </div>
                    <div class="temp-row">
                        <span class="temp-label">Provincia</span>
                        <span class="temp-value" style="color: rgba(255,255,255,0.8)">${city.province}</span>
                    </div>
                `;

                // Highlight effect
                cityGroup.children.forEach(child => {
                    if (child.material && child.material.emissiveIntensity !== undefined) {
                        child.material.emissiveIntensity = 0.5;
                    }
                });
            }
            
            tooltip.textContent = city.name;
            tooltip.style.left = event.clientX + 15 + 'px';
            tooltip.style.top = event.clientY + 15 + 'px';
            tooltip.classList.add('visible');
        }
    } else {
        if (hoveredCity) {
            hoveredCity.children.forEach(child => {
                if (child.material && child.material.emissiveIntensity !== undefined) {
                    child.material.emissiveIntensity = 0.2;
                }
            });
            hoveredCity = null;
        }
        tooltip.classList.remove('visible');
    }
}

function animate() {
    requestAnimationFrame(animate);
    
    animationTime += 0.01;
    
    // Subtle bar animation
    cityMeshes.forEach((group, i) => {
        const offset = i * 0.2;
        group.children.forEach((child, j) => {
            if (j < 2) { // Only animate bars
                child.position.y += Math.sin(animationTime + offset) * 0.001;
            }
        });
    });
    
    controls.update();
    renderer.render(scene, camera);
}

// Start
init();

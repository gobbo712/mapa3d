import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// Temperature data for major Argentine cities (2025)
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
    { name: "San Rafael", lat: -34.6177, lon: -68.3301, maxTemp: 40.0, minTemp: -5.8, province: "Mendoza" },
    { name: "Puerto Argentino", lat: -51.6920, lon: -57.8570, maxTemp: 18.5, minTemp: -5.0, province: "Islas Malvinas" }
];

// Argentina bounds for coordinate conversion
const ARG_BOUNDS = {
    minLat: -55.5,
    maxLat: -21.5,
    minLon: -73.5,
    maxLon: -53.5
};

const MAP_SCALE = 0.35;
const CENTER_LON = (ARG_BOUNDS.minLon + ARG_BOUNDS.maxLon) / 2;
const CENTER_LAT = (ARG_BOUNDS.minLat + ARG_BOUNDS.maxLat) / 2;

// Scene setup
let scene, camera, renderer, controls;
let cityMeshes = [];
let raycaster, mouse;
let hoveredCity = null;
let animationTime = 0;

// Convert lat/lon to 3D coordinates
function latLonTo3D(lat, lon) {
    const x = (lon - CENTER_LON) * MAP_SCALE;
    const z = -(lat - CENTER_LAT) * MAP_SCALE;
    return { x, y: 0, z };
}

async function init() {
    // Scene
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0a1a);
    scene.fog = new THREE.Fog(0x0a0a1a, 20, 50);

    // Camera
    camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 15, 10);
    camera.lookAt(0, 0, -2);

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
    controls.minDistance = 8;
    controls.maxDistance = 35;
    controls.maxPolarAngle = Math.PI / 2.2;
    controls.target.set(0, 0, -2);

    // Raycaster for interaction
    raycaster = new THREE.Raycaster();
    mouse = new THREE.Vector2();

    // Lights
    const ambientLight = new THREE.AmbientLight(0x404060, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(5, 15, 5);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    directionalLight.shadow.camera.near = 0.5;
    directionalLight.shadow.camera.far = 50;
    directionalLight.shadow.camera.left = -15;
    directionalLight.shadow.camera.right = 15;
    directionalLight.shadow.camera.top = 15;
    directionalLight.shadow.camera.bottom = -15;
    scene.add(directionalLight);

    const pointLight1 = new THREE.PointLight(0x74b9ff, 0.5, 30);
    pointLight1.position.set(-8, 8, 8);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0xa29bfe, 0.5, 30);
    pointLight2.position.set(8, 8, -8);
    scene.add(pointLight2);

    // Load GeoJSON and create Argentina
    await loadArgentinaGeoJSON();
    
    // Load Malvinas
    await loadMalvinasGeoJSON();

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

async function loadArgentinaGeoJSON() {
    try {
        const response = await fetch('argentina.geo.json');
        const data = await response.json();
        
        const feature = data.features[0];
        const multiPolygon = feature.geometry.coordinates;

        // Material for the country
        const material = new THREE.MeshStandardMaterial({
            color: 0x1e3a5f,
            metalness: 0.3,
            roughness: 0.7,
            side: THREE.DoubleSide
        });

        const edgeMaterial = new THREE.LineBasicMaterial({ 
            color: 0x74b9ff, 
            transparent: true, 
            opacity: 0.8 
        });

        // Process each polygon in the MultiPolygon
        multiPolygon.forEach((polygon) => {
            polygon.forEach((ring) => {
                if (ring.length < 4) return;

                const shape = new THREE.Shape();
                
                // Convert coordinates to 3D space
                const firstPoint = latLonTo3D(ring[0][1], ring[0][0]);
                shape.moveTo(firstPoint.x, -firstPoint.z);

                for (let i = 1; i < ring.length; i++) {
                    const point = latLonTo3D(ring[i][1], ring[i][0]);
                    shape.lineTo(point.x, -point.z);
                }

                // Extrude the shape
                const extrudeSettings = {
                    depth: 0.12,
                    bevelEnabled: true,
                    bevelThickness: 0.03,
                    bevelSize: 0.03,
                    bevelSegments: 2
                };

                const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
                geometry.rotateX(-Math.PI / 2);

                const mesh = new THREE.Mesh(geometry, material);
                mesh.receiveShadow = true;
                mesh.castShadow = true;
                mesh.position.y = -0.12;
                scene.add(mesh);

                // Add glowing edge
                const edgeGeometry = new THREE.EdgesGeometry(geometry);
                const edges = new THREE.LineSegments(edgeGeometry, edgeMaterial);
                edges.position.copy(mesh.position);
                scene.add(edges);
            });
        });

    } catch (error) {
        console.error('Error loading GeoJSON:', error);
        // Fallback to simple shape if GeoJSON fails
        createSimpleArgentina();
    }
}

async function loadMalvinasGeoJSON() {
    try {
        const response = await fetch('malvinas.geo.json');
        const data = await response.json();
        
        const feature = data.features[0];
        const coordinates = feature.geometry.coordinates;

        // Material for Malvinas (same as Argentina)
        const material = new THREE.MeshStandardMaterial({
            color: 0x1e3a5f,
            metalness: 0.3,
            roughness: 0.7,
            side: THREE.DoubleSide
        });

        const edgeMaterial = new THREE.LineBasicMaterial({ 
            color: 0x74b9ff, 
            transparent: true, 
            opacity: 0.8 
        });

        // Process the polygon
        const ring = coordinates[0];
        if (ring.length >= 4) {
            const shape = new THREE.Shape();
            
            const firstPoint = latLonTo3D(ring[0][1], ring[0][0]);
            shape.moveTo(firstPoint.x, -firstPoint.z);

            for (let i = 1; i < ring.length; i++) {
                const point = latLonTo3D(ring[i][1], ring[i][0]);
                shape.lineTo(point.x, -point.z);
            }

            const extrudeSettings = {
                depth: 0.12,
                bevelEnabled: true,
                bevelThickness: 0.03,
                bevelSize: 0.03,
                bevelSegments: 2
            };

            const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
            geometry.rotateX(-Math.PI / 2);

            const mesh = new THREE.Mesh(geometry, material);
            mesh.receiveShadow = true;
            mesh.castShadow = true;
            mesh.position.y = -0.12;
            scene.add(mesh);

            // Add glowing edge
            const edgeGeometry = new THREE.EdgesGeometry(geometry);
            const edges = new THREE.LineSegments(edgeGeometry, edgeMaterial);
            edges.position.copy(mesh.position);
            scene.add(edges);
        }

    } catch (error) {
        console.error('Error loading Malvinas GeoJSON:', error);
    }
}

function createSimpleArgentina() {
    // Fallback simple shape
    const shape = new THREE.Shape();
    shape.moveTo(0, 6);
    shape.lineTo(2, 5);
    shape.lineTo(2.5, 3);
    shape.lineTo(2, 0);
    shape.lineTo(1, -3);
    shape.lineTo(0, -6);
    shape.lineTo(-1, -5);
    shape.lineTo(-2, -2);
    shape.lineTo(-2.5, 1);
    shape.lineTo(-2, 4);
    shape.closePath();

    const extrudeSettings = { depth: 0.15, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05 };
    const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    geometry.rotateX(-Math.PI / 2);

    const material = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, metalness: 0.3, roughness: 0.7 });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.y = -0.1;
    scene.add(mesh);
}

function createCityBars() {
    citiesData.forEach((city, index) => {
        const pos = latLonTo3D(city.lat, city.lon);
        
        // Calculate bar heights based on temperature
        const maxHeight = Math.max(0.3, (city.maxTemp / 50) * 2.5);
        const minHeight = Math.max(0.2, ((city.minTemp + 20) / 40) * 1.8);
        
        const cityGroup = new THREE.Group();
        cityGroup.userData = { city, index };

        // Hot bar (max temperature)
        const hotGeometry = new THREE.BoxGeometry(0.12, maxHeight, 0.12);
        const hotMaterial = new THREE.MeshStandardMaterial({
            color: 0xff6b6b,
            emissive: 0xff3333,
            emissiveIntensity: 0.3,
            metalness: 0.6,
            roughness: 0.3
        });
        const hotBar = new THREE.Mesh(hotGeometry, hotMaterial);
        hotBar.position.set(-0.1, maxHeight / 2, 0);
        hotBar.castShadow = true;
        cityGroup.add(hotBar);

        // Cold bar (min temperature)
        const coldGeometry = new THREE.BoxGeometry(0.12, minHeight, 0.12);
        const coldMaterial = new THREE.MeshStandardMaterial({
            color: 0x4dabf7,
            emissive: 0x3399ff,
            emissiveIntensity: 0.3,
            metalness: 0.6,
            roughness: 0.3
        });
        const coldBar = new THREE.Mesh(coldGeometry, coldMaterial);
        coldBar.position.set(0.1, minHeight / 2, 0);
        coldBar.castShadow = true;
        cityGroup.add(coldBar);

        // City marker base (glowing dot)
        const markerGeometry = new THREE.SphereGeometry(0.08, 16, 16);
        const markerMaterial = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            emissive: 0xffffff,
            emissiveIntensity: 0.5
        });
        const marker = new THREE.Mesh(markerGeometry, markerMaterial);
        marker.position.y = 0.08;
        cityGroup.add(marker);

        // Position the group
        cityGroup.position.set(pos.x, 0, pos.z);
        
        scene.add(cityGroup);
        cityMeshes.push(cityGroup);
    });
}

function createGrid() {
    const gridHelper = new THREE.GridHelper(25, 25, 0x303050, 0x202040);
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
                // Reset previous
                if (hoveredCity) {
                    hoveredCity.children.forEach(child => {
                        if (child.material && child.material.emissiveIntensity !== undefined) {
                            child.material.emissiveIntensity = child.material.color.getHex() === 0xffffff ? 0.5 : 0.3;
                        }
                    });
                }
                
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
                        child.material.emissiveIntensity = 0.8;
                    }
                });
            }
            
            tooltip.textContent = city.name;
            tooltip.style.left = event.clientX + 15 + 'px';
            tooltip.style.top = event.clientY + 15 + 'px';
            tooltip.classList.add('visible');
            document.body.style.cursor = 'pointer';
        }
    } else {
        if (hoveredCity) {
            hoveredCity.children.forEach(child => {
                if (child.material && child.material.emissiveIntensity !== undefined) {
                    child.material.emissiveIntensity = child.material.color.getHex() === 0xffffff ? 0.5 : 0.3;
                }
            });
            hoveredCity = null;
        }
        tooltip.classList.remove('visible');
        document.body.style.cursor = 'default';
    }
}

function animate() {
    requestAnimationFrame(animate);
    
    animationTime += 0.016;
    
    // Subtle floating animation for bars
    cityMeshes.forEach((group, i) => {
        const offset = i * 0.3;
        const floatAmount = Math.sin(animationTime * 2 + offset) * 0.01;
        group.children.forEach((child, j) => {
            if (j < 2) {
                child.position.y = child.geometry.parameters.height / 2 + floatAmount;
            }
        });
    });
    
    controls.update();
    renderer.render(scene, camera);
}

// Start
init();

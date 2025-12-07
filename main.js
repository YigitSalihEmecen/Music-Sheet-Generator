import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { STLExporter } from 'three/addons/exporters/STLExporter.js';

console.log("Music Sheet Generator: Script Loaded");

// --- Scene Setup ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x121212);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(50, 50, 50);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
const canvasContainer = document.getElementById('canvas-container');
if (canvasContainer) {
    canvasContainer.appendChild(renderer.domElement);
} else {
    console.error("Canvas Container not found!");
}

// --- Controls ---
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.target.set(0, 0, 0);

// --- Lighting ---
scene.add(new THREE.AmbientLight(0x404040, 2));
const dirLight = new THREE.DirectionalLight(0xffffff, 2);
dirLight.position.set(10, 20, 10);
scene.add(dirLight);

// --- Helpers ---
scene.add(new THREE.GridHelper(200, 20, 0x444444, 0x222222));
scene.add(new THREE.AxesHelper(20));

// --- State ---
let activeNotes = new Set();
let previousXValue = 4;
const FIXED_WIDTH = 40;
const FIXED_THICKNESS = 0.24;
let mesh;

// --- DOM Elements ---
const rowsInput = document.getElementById('rows');
const downloadBtn = document.getElementById('download-btn');
const resetBtn = document.getElementById('reset-btn');
const matrixContainer = document.getElementById('matrix-container');
const rowLabelsContainer = document.getElementById('row-labels');
const colLabelsContainer = document.getElementById('col-labels');
const scrollContainer = document.getElementById('scroll-container');
const customScrollbar = document.getElementById('custom-scrollbar');
const scrollbarThumb = document.getElementById('scrollbar-thumb');

// --- Initialization ---
// Create initial mesh
updateGeometry();

// Generate initial grid
generateMatrix();

// --- Functions ---

function generateMatrix() {
    console.log("Generating Matrix...");
    try {
        const xValue = parseInt(rowsInput.value) || 1;
        const oldTotalCols = previousXValue * 4;
        const newTotalCols = xValue * 4;

        // Migration Logic
        if (xValue !== previousXValue) {
            const newActiveNotes = new Set();
            activeNotes.forEach(oldIndex => {
                const row = Math.floor(oldIndex / oldTotalCols);
                const col = oldIndex % oldTotalCols;
                if (col < newTotalCols) {
                    const newIndex = row * newTotalCols + col;
                    newActiveNotes.add(newIndex);
                }
            });
            activeNotes = newActiveNotes;
            previousXValue = xValue;
        }

        // Safety Clear
        let maxIndex = 0;
        activeNotes.forEach(i => maxIndex = Math.max(maxIndex, i));
        if (maxIndex >= 15 * xValue * 4) {
            console.warn("Clearing pattern due to format mismatch");
            activeNotes.clear();
        }

        // Update CSS Grid
        matrixContainer.style.gridTemplateColumns = `repeat(${newTotalCols}, 30px)`;
        colLabelsContainer.style.gridTemplateColumns = `repeat(${newTotalCols}, 30px)`;

        // Clear UI
        rowLabelsContainer.innerHTML = '';
        colLabelsContainer.innerHTML = '';
        matrixContainer.innerHTML = '';

        // Labels
        const notes = "CDEFGABCDEFGABC".split('');
        notes.forEach(note => {
            const div = document.createElement('div');
            div.className = 'row-label';
            div.textContent = note;
            rowLabelsContainer.appendChild(div);
        });

        for (let i = 1; i <= xValue; i++) {
            const div = document.createElement('div');
            div.className = 'col-group-label';
            div.textContent = i;
            colLabelsContainer.appendChild(div);
        }

        // Cells
        const totalCells = 15 * newTotalCols;
        for (let i = 0; i < totalCells; i++) {
            const circle = document.createElement('div');
            circle.className = 'note-circle';
            // Dot marker logic: 4 circles per unit. 
            // Marker on 1st of every 4. Col % 4 === 0.
            const col = i % newTotalCols;
            if (col % 4 === 0) circle.classList.add('dot-marker');

            if (activeNotes.has(i)) circle.classList.add('active');

            circle.dataset.index = i;
            circle.addEventListener('click', () => toggleNote(i, circle));
            matrixContainer.appendChild(circle);
        }

        console.log(`Generated ${totalCells} cells.`);
        updateScrollbarDimensions();

    } catch (e) {
        console.error("Error generating matrix:", e);
        alert("Error generating pattern grid. See console.");
    }
}

function toggleNote(index, element) {
    if (activeNotes.has(index)) {
        activeNotes.delete(index);
        element.classList.remove('active');
    } else {
        activeNotes.add(index);
        element.classList.add('active');
    }
}

function updateGeometry() {
    const xValue = parseInt(rowsInput.value) || 1;
    const length = (xValue - 1) * 4 + 20;

    if (mesh) {
        scene.remove(mesh);
        if (mesh.geometry) mesh.geometry.dispose();
    }

    const geometry = createSheetWithHoles(length, xValue);
    const material = new THREE.MeshStandardMaterial({
        color: 0x646cff,
        roughness: 0.5,
        metalness: 0.1
    });

    mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);
}

function createSheetWithHoles(length, xValue) {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(length, 0);
    shape.lineTo(length, 40);
    shape.lineTo(0, 40);
    shape.lineTo(0, 0);

    const totalCols = xValue * 4;

    activeNotes.forEach(index => {
        const row = Math.floor(index / totalCols);
        const col = index % totalCols;

        const unitIndex = Math.floor(col / 4);
        const subCol = col % 4;
        const x = 10 + (unitIndex * 4) + (subCol * 1.0);
        const y = 33 - (row * 2);

        const holePath = new THREE.Path();
        holePath.absarc(x, y, 1.25, 0, Math.PI * 2, true);
        shape.holes.push(holePath);
    });

    const geometry = new THREE.ExtrudeGeometry(shape, {
        steps: 1,
        depth: FIXED_THICKNESS,
        bevelEnabled: false
    });
    geometry.rotateX(-Math.PI / 2);
    geometry.center();
    return geometry;
}

// --- Scrollbar Logic ---
function updateScrollbarDimensions() {
    if (!scrollContainer || !scrollbarThumb) return;
    const contentWidth = scrollContainer.scrollWidth;
    const viewportWidth = scrollContainer.clientWidth;

    if (contentWidth <= viewportWidth + 2) {
        scrollbarThumb.style.display = 'none';
        customScrollbar.style.opacity = '0.3';
        customScrollbar.style.pointerEvents = 'none';
        return;
    }

    scrollbarThumb.style.display = 'block';
    customScrollbar.style.opacity = '1';
    customScrollbar.style.pointerEvents = 'auto';

    const ratio = viewportWidth / contentWidth;
    const thumbWidth = Math.max(ratio * customScrollbar.clientWidth, 50);
    scrollbarThumb.style.width = `${thumbWidth}px`;

    // Sync position
    const scrollMax = contentWidth - viewportWidth;
    const thumbMax = customScrollbar.clientWidth - thumbWidth;
    const scrollRatio = scrollContainer.scrollLeft / scrollMax;

    if (!Number.isNaN(scrollRatio)) {
        scrollbarThumb.style.left = `${scrollRatio * thumbMax}px`;
    }
}

// Resize Observer
const resizeObserver = new ResizeObserver(() => {
    updateScrollbarDimensions();
    // Also update 3D view on resize
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
resizeObserver.observe(document.body);
if (scrollContainer) resizeObserver.observe(scrollContainer);
if (matrixContainer) resizeObserver.observe(matrixContainer);

// Scroll Events
scrollContainer.addEventListener('scroll', () => {
    updateScrollbarDimensions(); // Just reuse the sync logic
});

// Drag Logic
let isDragging = false;
let startX;
let startThumbLeft;

scrollbarThumb.addEventListener('mousedown', (e) => {
    isDragging = true;
    startX = e.clientX;
    startThumbLeft = parseFloat(scrollbarThumb.style.left) || 0;
    document.body.style.userSelect = 'none';
    scrollbarThumb.classList.add('active');
});

document.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - startX;
    const thumbWidth = parseFloat(scrollbarThumb.style.width);
    const trackWidth = customScrollbar.clientWidth;
    const maxLeft = trackWidth - thumbWidth;

    let newLeft = Math.max(0, Math.min(startThumbLeft + dx, maxLeft));
    scrollbarThumb.style.left = `${newLeft}px`;

    const ratio = newLeft / maxLeft;
    const maxScroll = scrollContainer.scrollWidth - scrollContainer.clientWidth;
    scrollContainer.scrollLeft = ratio * maxScroll;
});

document.addEventListener('mouseup', () => {
    isDragging = false;
    document.body.style.userSelect = '';
    scrollbarThumb.classList.remove('active');
});

// --- Event Listeners ---
rowsInput.addEventListener('input', generateMatrix);
resetBtn.addEventListener('click', () => {
    activeNotes.clear();
    generateMatrix();
});
downloadBtn.addEventListener('click', () => {
    updateGeometry();
    const exporter = new STLExporter();
    const result = exporter.parse(mesh, { binary: true });
    const x = parseInt(rowsInput.value);
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([result], { type: 'application/octet-stream' }));
    link.download = `sheet_40x${(x - 1) * 4 + 20}mm.stl`;
    link.click();
});

// --- Animation Loop ---
function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
}
animate();

// Tab Logic
window.document.querySelectorAll('.tab-btn').forEach(btn => {
    // ... same logic ...
    btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        btn.classList.add('active');
        const tabId = btn.dataset.tab;
        document.getElementById(tabId).classList.add('active');
        if (tabId === '3d-view') {
            updateGeometry();
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
        }
    });
});


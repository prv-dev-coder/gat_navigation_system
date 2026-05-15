/**
 * GAT Smart Navigation System
 * Corrected BFS Implementation and Astra-style Theme Updates
 */

const nodesData = [
    { id: 'mainGate', name: 'Main Gate', x: 50, y: 90 },
    { id: 'mainBuilding', name: 'Main Building', x: 50, y: 72 },
    { id: 'library', name: 'Library', x: 38, y: 60 },
    { id: 'canteen', name: 'Canteen', x: 62, y: 62 },
    { id: 'lectureHall', name: 'Lecture Hall', x: 35, y: 45 },
    { id: 'auditorium', name: 'Auditorium', x: 65, y: 45 },
    { id: 'hospital', name: 'Hospital', x: 80, y: 55 },
    { id: 'hostel', name: 'Hostel', x: 82, y: 30 },
    { id: 'sportsGround', name: 'Sports Ground', x: 20, y: 50 },
    { id: 'busStop', name: 'Bus Stop', x: 25, y: 85 },
    { id: 'placementCell', name: 'Placement Cell', x: 75, y: 80 },
    { id: 'lakeSideGate', name: 'Lake Side Gate', x: 50, y: 15 }
];

const edgesData = [
    ['mainGate', 'mainBuilding'],
    ['mainGate', 'busStop'],
    ['mainGate', 'placementCell'],
    ['mainBuilding', 'library'],
    ['mainBuilding', 'canteen'],
    ['mainBuilding', 'lectureHall'],
    ['library', 'lectureHall'],
    ['library', 'sportsGround'],
    ['canteen', 'auditorium'],
    ['canteen', 'hospital'],
    ['lectureHall', 'lakeSideGate'],
    ['lectureHall', 'sportsGround'],
    ['auditorium', 'hostel'],
    ['auditorium', 'lakeSideGate'],
    ['hospital', 'hostel'],
    ['hostel', 'lakeSideGate'],
    ['sportsGround', 'busStop'],
    ['placementCell', 'hospital']
];

const graph = {};
nodesData.forEach(node => graph[node.id] = []);
edgesData.forEach(([u, v]) => {
    graph[u].push(v);
    graph[v].push(u); // Bidirectional mapping
});

// App State Variables
let sourceNode = null;
let destNode = null;
let animationQueue = [];
let shortestPath = [];
let isAnimating = false;
let animationTimer = null;
let visitedCount = 0;
let zoomLevel = 1;

// DOM Elements Reference
const elements = {
    mapContainer: document.getElementById('mapContainer'),
    nodesContainer: document.getElementById('nodesContainer'),
    routeSvg: document.getElementById('routeSvg'),
    sourceSelect: document.getElementById('sourceSelect'),
    destSelect: document.getElementById('destSelect'),
    findPathBtn: document.getElementById('findPathBtn'),
    resetBtn: document.getElementById('resetBtn'),
    playBtn: document.getElementById('playBtn'),
    pauseBtn: document.getElementById('pauseBtn'),
    stepBtn: document.getElementById('stepBtn'),
    zoomInBtn: document.getElementById('zoomInBtn'),
    zoomOutBtn: document.getElementById('zoomOutBtn'),
    resetViewBtn: document.getElementById('resetViewBtn'),
    traversalStatus: document.getElementById('traversalStatus'),
    statusIndicator: document.getElementById('statusIndicator'),
    traversalQueue: document.getElementById('traversalQueue'),
    infoDistance: document.getElementById('infoDistance'),
    infoVisited: document.getElementById('infoVisited'),
    pathDisplay: document.getElementById('pathDisplay')
};

// Application Initialization
function init() {
    renderNodes();
    renderEdges();
    populateSelects();
    attachEventListeners();
}

// Draw nodes on the map
function renderNodes() {
    elements.nodesContainer.innerHTML = '';
    nodesData.forEach(node => {
        const el = document.createElement('div');
        el.className = 'node';
        el.id = `node-${node.id}`;
        el.style.left = `${node.x}%`;
        el.style.top = `${node.y}%`;
        
        el.innerHTML = `
            <span class="node-marker"></span>
            <span class="node-label">${node.name}</span>
        `;
        
        el.addEventListener('click', () => handleNodeClick(node.id));
        elements.nodesContainer.appendChild(el);
    });
}

// Draw SVG lines for routes
function renderEdges() {
    elements.routeSvg.innerHTML = '';
    edgesData.forEach(([u, v]) => {
        const nodeU = nodesData.find(n => n.id === u);
        const nodeV = nodesData.find(n => n.id === v);
        
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', `${nodeU.x}%`);
        line.setAttribute('y1', `${nodeU.y}%`);
        line.setAttribute('x2', `${nodeV.x}%`);
        line.setAttribute('y2', `${nodeV.y}%`);
        line.setAttribute('class', 'route-line');
        line.id = `edge-${u}-${v}`;
        line.setAttribute('data-edge', `${u}-${v}`);
        
        elements.routeSvg.appendChild(line);
    });
}

// Populate dropdown menus
function populateSelects() {
    const sortedNodes = [...nodesData].sort((a,b) => a.name.localeCompare(b.name));
    
    sortedNodes.forEach(node => {
        elements.sourceSelect.appendChild(new Option(node.name, node.id));
        elements.destSelect.appendChild(new Option(node.name, node.id));
    });
}

// Setup Event Listeners
function attachEventListeners() {
    elements.sourceSelect.addEventListener('change', (e) => setSource(e.target.value));
    elements.destSelect.addEventListener('change', (e) => setDest(e.target.value));
    
    elements.findPathBtn.addEventListener('click', startBFS);
    elements.resetBtn.addEventListener('click', resetAll);
    
    elements.playBtn.addEventListener('click', resumeAnimation);
    elements.pauseBtn.addEventListener('click', pauseAnimation);
    elements.stepBtn.addEventListener('click', stepAnimation);

    elements.zoomInBtn.addEventListener('click', () => setZoom(zoomLevel + 0.2));
    elements.zoomOutBtn.addEventListener('click', () => setZoom(zoomLevel - 0.2));
    elements.resetViewBtn.addEventListener('click', () => setZoom(1));
}

// Map Zoom Logic
function setZoom(level) {
    zoomLevel = Math.max(0.5, Math.min(level, 3));
    elements.mapContainer.style.transform = `scale(${zoomLevel})`;
}

// Node Interaction Logic
function handleNodeClick(nodeId) {
    if (isAnimating) return; // Prevent interference during animation
    
    if (!sourceNode) {
        setSource(nodeId);
        elements.sourceSelect.value = nodeId;
    } else if (!destNode && nodeId !== sourceNode) {
        setDest(nodeId);
        elements.destSelect.value = nodeId;
    } else {
        resetAll();
        setSource(nodeId);
        elements.sourceSelect.value = nodeId;
    }
}

function setSource(nodeId) {
    if(sourceNode) {
        document.getElementById(`node-${sourceNode}`).classList.remove('start');
    }
    sourceNode = nodeId;
    document.getElementById(`node-${nodeId}`).classList.add('start');
}

function setDest(nodeId) {
    if(destNode) {
        document.getElementById(`node-${destNode}`).classList.remove('dest');
    }
    destNode = nodeId;
    document.getElementById(`node-${nodeId}`).classList.add('dest');
}

// Full Reset
function resetAll() {
    if (isAnimating) pauseAnimation();
    sourceNode = null;
    destNode = null;
    elements.sourceSelect.value = '';
    elements.destSelect.value = '';
    animationQueue = [];
    shortestPath = [];
    visitedCount = 0;
    
    document.querySelectorAll('.node').forEach(el => el.setAttribute('class', 'node'));
    document.querySelectorAll('.route-line').forEach(el => el.setAttribute('class', 'route-line'));
    
    elements.traversalStatus.textContent = 'Ready';
    elements.statusIndicator.classList.remove('active');
    elements.traversalQueue.innerHTML = '';
    elements.infoDistance.textContent = '-';
    elements.infoVisited.textContent = '-';
    elements.pathDisplay.innerHTML = 'Select points to route';
    
    elements.playBtn.disabled = true;
    elements.pauseBtn.disabled = true;
    elements.stepBtn.disabled = true;
    
    elements.playBtn.classList.remove('hidden');
    elements.pauseBtn.classList.add('hidden');
}

// Soft reset for visuals only
function resetGraphVisuals() {
    document.querySelectorAll('.node').forEach(el => {
        if (el.id !== `node-${sourceNode}` && el.id !== `node-${destNode}`) {
            el.setAttribute('class', 'node');
        }
    });
    document.querySelectorAll('.route-line').forEach(el => {
        el.setAttribute('class', 'route-line');
    });
    elements.traversalQueue.innerHTML = '';
    visitedCount = 0;
}

// Corrected BFS Implementation
function startBFS() {
    if (!sourceNode || !destNode) {
        alert("Please select both starting point and destination.");
        return;
    }
    
    resetGraphVisuals();
    
    const queue = [sourceNode];
    const visited = new Set([sourceNode]);
    const parentMap = { [sourceNode]: null };
    const traversalOrder = [];
    
    let pathFound = false;
    
    while(queue.length > 0) {
        const current = queue.shift();
        
        // Record node visit
        traversalOrder.push({ node: current });
        
        if (current === destNode) {
            pathFound = true;
            break;
        }
        
        const neighbors = graph[current];
        for (let neighbor of neighbors) {
            if (!visited.has(neighbor)) {
                visited.add(neighbor);
                parentMap[neighbor] = current;
                queue.push(neighbor);
                
                // Record edge exploration
                traversalOrder.push({ edge: [current, neighbor] });
            }
        }
    }
    
    shortestPath = [];
    if (pathFound) {
        let curr = destNode;
        while(curr !== null) {
            shortestPath.unshift(curr);
            curr = parentMap[curr];
        }
    }
    
    prepareAnimation(traversalOrder);
}

// Animation Prep
function prepareAnimation(traversalOrder) {
    animationQueue = traversalOrder;
    
    elements.playBtn.disabled = false;
    elements.pauseBtn.disabled = false;
    elements.stepBtn.disabled = false;
    
    elements.infoVisited.textContent = '0';
    elements.infoDistance.textContent = 'Calculating...';
    
    playAnimation();
}

// Animation Controllers
function playAnimation() {
    isAnimating = true;
    elements.playBtn.classList.add('hidden');
    elements.pauseBtn.classList.remove('hidden');
    elements.statusIndicator.classList.add('active');
    nextStep();
}

function pauseAnimation() {
    isAnimating = false;
    clearTimeout(animationTimer);
    elements.playBtn.classList.remove('hidden');
    elements.pauseBtn.classList.add('hidden');
    elements.statusIndicator.classList.remove('active');
}

function resumeAnimation() {
    if (animationQueue.length > 0) {
        playAnimation();
    } else {
        resetGraphVisuals();
        startBFS();
    }
}

function stepAnimation() {
    pauseAnimation();
    nextStep();
}

// Helper to safely find SVG lines
function getEdgeElement(u, v) {
    return document.getElementById(`edge-${u}-${v}`) || document.getElementById(`edge-${v}-${u}`);
}

// Step-by-Step Animation Executor
function nextStep() {
    if (animationQueue.length === 0) {
        finishAnimation();
        return;
    }
    
    const step = animationQueue.shift();
    
    if (step.node) {
        // Animating a Node
        if (step.node !== sourceNode && step.node !== destNode) {
            document.getElementById(`node-${step.node}`).classList.add('visited');
        }
        
        const nodeObj = nodesData.find(n => n.id === step.node);
        elements.traversalStatus.textContent = `Visiting: ${nodeObj.name}`;
        
        // Add to Queue UI
        const qItem = document.createElement('div');
        qItem.className = 'queue-tag';
        qItem.textContent = nodeObj.name;
        elements.traversalQueue.appendChild(qItem);
        
        visitedCount++;
        elements.infoVisited.textContent = visitedCount;
        
    } else if (step.edge) {
        // Animating an Edge
        const [u, v] = step.edge;
        const edgeEl = getEdgeElement(u, v);
        if (edgeEl) {
            edgeEl.classList.add('visited');
        }
    }
    
    if (isAnimating) {
        animationTimer = setTimeout(nextStep, 800);
    }
}

// Finalize Animation & Render Correct Shortest Path
function finishAnimation() {
    isAnimating = false;
    elements.playBtn.classList.remove('hidden');
    elements.pauseBtn.classList.add('hidden');
    elements.statusIndicator.classList.remove('active');
    
    if (shortestPath.length === 0) {
        elements.traversalStatus.textContent = "No path found";
        elements.pathDisplay.innerHTML = "Unreachable destination.";
        elements.infoDistance.textContent = "N/A";
        return;
    }
    
    elements.traversalStatus.textContent = 'Route calculated';
    
    // CRITICAL FIX: Clear all visited classes to ONLY show the shortest path cleanly
    document.querySelectorAll('.node.visited').forEach(el => el.classList.remove('visited'));
    document.querySelectorAll('.route-line.visited').forEach(el => el.classList.remove('visited'));
    
    let pathHtml = [];
    
    for (let i = 0; i < shortestPath.length; i++) {
        const node = shortestPath[i];
        
        if (node !== sourceNode && node !== destNode) {
            document.getElementById(`node-${node}`).classList.add('path');
        }
        
        pathHtml.push(nodesData.find(n => n.id === node).name);
        
        if (i < shortestPath.length - 1) {
            const nextNode = shortestPath[i+1];
            const edgeEl = getEdgeElement(node, nextNode);
            if (edgeEl) {
                edgeEl.classList.add('path');
            }
        }
    }
    
    elements.infoDistance.textContent = `${shortestPath.length - 1} hops`;
    elements.pathDisplay.innerHTML = pathHtml.join(' <i class="fa-solid fa-chevron-right"></i> ');
}

window.onload = init;

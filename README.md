# GAT Smart Navigation System using BFS

A smart, interactive college campus navigation system built using HTML5, CSS3, and Vanilla JavaScript. It simulates a Google Maps-like experience for finding the shortest path between campus locations using the Breadth-First Search (BFS) algorithm.

## 🌟 Features
- **Real Campus Map**: High-quality campus map with realistic plotting of locations.
- **Interactive Nodes**: Clickable graph nodes representing locations (Main Gate, Library, Hostel, etc.).
- **BFS Algorithm Visualization**: Step-by-step animated traversal showing how BFS searches for the shortest path.
- **Shortest Path Highlighting**: Clear, animated SVG glowing routes highlighting the correct path.
- **Modern UI**: Futuristic, dark-themed dashboard with glassmorphism, neon effects, and responsive design.
- **Algorithm Complexity Info**: Real-time stats on visited nodes, step distance, and time/space complexity O(V + E).

## 🚀 Tech Stack
- **HTML5**: Semantic structure and SVG integration for drawing routes.
- **CSS3**: Variables, Flexbox, Grid, keyframe animations, glassmorphism, and responsive media queries.
- **Vanilla JavaScript**: DOM manipulation, graph data structures (Adjacency List), BFS logic, and animation queues. 
*(No external frameworks used!)*

## 🧠 Breadth-First Search (BFS) Implementation
The campus is represented as an **Unweighted Graph** using an **Adjacency List**.
BFS guarantees the shortest path in an unweighted graph by exploring all neighbors of a node at the present depth before moving on to the nodes at the next depth level.

- **Time Complexity:** `O(V + E)` where V is the number of vertices (nodes) and E is the number of edges (routes).
- **Space Complexity:** `O(V)` to store the queue, visited set, and parent tracker.

## 🛠️ How to Run
1. Open `index.html` in any modern web browser (Chrome, Firefox, Safari, Edge).
2. Select a **Source** and **Destination** node from the dashboard or by directly clicking the nodes on the map.
3. Click **Find Path** to watch the BFS animation!
4. Use the playback controls (Play, Pause, Step) to analyze the algorithm step-by-step.

## 📂 Project Structure
```
GAT-Navigation/
│
├── index.html     # Main structure and dashboard layout
├── style.css      # Styling, UI design, glassmorphism, animations
├── script.js      # Core logic, Graph implementation, BFS algorithm
├── map.jpeg       # High-res campus background map
└── README.md      # Documentation
```

## 🎓 Academic / Real-World Applications
This project is an excellent demonstration of **Data Structures and Algorithms (DAA)**. It bridges theoretical graph algorithms with real-world applications like:
- GPS Navigation Systems (Google Maps, Waze)
- Network Routing Protocols
- Autonomous Robot Pathfinding
- Social Network Connections

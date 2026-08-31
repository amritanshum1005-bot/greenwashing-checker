import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { 
  Search, 
  RotateCcw, 
  Sparkles, 
  Building2, 
  Utensils, 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle, 
  ExternalLink,
  Layers,
  Eye,
  Zap,
  Info,
  Maximize2
} from 'lucide-react';
import { FOOD_CONGLOMERATES, FoodConglomerate, FoodBrandInfo } from '../lib/food_conglomerates';

interface Node3D {
  id: string;
  name: string;
  type: 'parent' | 'subbrand';
  category: string;
  riskLevel: 'High' | 'Medium' | 'Low';
  parentName?: string;
  trustScore: number;
  summary: string;
  marketedAs?: string;
  plasticRank?: number;
  position: THREE.Vector3;
  mesh?: THREE.Mesh;
}

interface TransparencyMatrix3DProps {
  onAnalyzeBrand?: (brandName: string) => void;
}

export const TransparencyMatrix3D: React.FC<TransparencyMatrix3DProps> = ({ onAnalyzeBrand }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [selectedNode, setSelectedNode] = useState<Node3D | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState<'All' | 'High' | 'Medium' | 'Low'>('All');
  const [categoryFilter, setCategoryFilter] = useState<'All' | 'Food' | 'Personal Care' | 'Fashion'>('All');
  const [isAutoRotating, setIsAutoRotating] = useState(true);
  const [hoveredNodeName, setHoveredNodeName] = useState<string | null>(null);

  // References for Three.js state
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const nodesRef = useRef<Node3D[]>([]);
  const linesGroupRef = useRef<THREE.Group | null>(null);
  const targetCameraPos = useRef<THREE.Vector3 | null>(null);
  const targetLookAt = useRef<THREE.Vector3>(new THREE.Vector3(0, 0, 0));
  const currentLookAt = useRef<THREE.Vector3>(new THREE.Vector3(0, 0, 0));

  // Build Graph Nodes from datasets
  const buildGraphData = (): Node3D[] => {
    const nodes: Node3D[] = [];
    const parentRadius = 28;

    // 1. Food Conglomerates & Sub-brands
    FOOD_CONGLOMERATES.forEach((cong, cIdx) => {
      const angle = (cIdx / FOOD_CONGLOMERATES.length) * Math.PI * 2;
      const parentPos = new THREE.Vector3(
        Math.cos(angle) * parentRadius,
        (Math.sin(cIdx * 2) * 8),
        Math.sin(angle) * parentRadius
      );

      const parentNode: Node3D = {
        id: cong.id,
        name: cong.name,
        type: 'parent',
        category: 'Food & Beverage',
        riskLevel: cong.transparencyScore < 35 ? 'High' : cong.transparencyScore < 55 ? 'Medium' : 'Low',
        trustScore: cong.transparencyScore,
        summary: `Parent Conglomerate (HQ: ${cong.headquarters}). Annual Revenue: ${cong.annualRevenue}. Annual Plastic Waste: ${cong.annualPlasticWasteTons}. Ranked #${cong.plasticPolluterRank} Global Plastic Polluter.`,
        plasticRank: cong.plasticPolluterRank,
        position: parentPos
      };
      nodes.push(parentNode);

      // Sub-brands around parent
      cong.keySubBrands.forEach((brand, bIdx) => {
        const subAngle = (bIdx / cong.keySubBrands.length) * Math.PI * 2;
        const subDist = 9 + Math.random() * 3;
        const subPos = new THREE.Vector3(
          parentPos.x + Math.cos(subAngle) * subDist,
          parentPos.y + (Math.sin(bIdx * 3) * 4),
          parentPos.z + Math.sin(subAngle) * subDist
        );

        nodes.push({
          id: `${cong.id}-${brand.name.toLowerCase().replace(/\s+/g, '-')}`,
          name: brand.name,
          type: 'subbrand',
          category: brand.category || 'Food & Beverage',
          riskLevel: brand.greenwashingRiskLevel,
          parentName: cong.name,
          trustScore: brand.greenwashingRiskLevel === 'High' ? 30 : brand.greenwashingRiskLevel === 'Medium' ? 60 : 85,
          summary: brand.summary,
          marketedAs: brand.marketedAs,
          position: subPos
        });
      });
    });

    // 2. Extra Consumer Brands (Fashion, Cleaning, Personal Care)
    const extraParents = [
      {
        name: "Inditex S.A. (Zara)",
        category: "Fashion",
        trustScore: 25,
        riskLevel: "High" as const,
        pos: new THREE.Vector3(-35, 12, -15),
        subs: [
          { name: "Zara Join Life", category: "Fashion", risk: "High" as const, pitch: "Sustainable Cotton Collection", summary: "Criticized for fast-fashion volume overproduction." },
          { name: "Oysho Eco", category: "Activewear", risk: "Medium" as const, pitch: "Recycled Polyester Activewear", summary: "Relies on synthetic recycled fibers." }
        ]
      },
      {
        name: "Patagonia Inc.",
        category: "Outdoor & Apparel",
        trustScore: 95,
        riskLevel: "Low" as const,
        pos: new THREE.Vector3(35, -10, 20),
        subs: [
          { name: "Worn Wear", category: "Apparel Repair", risk: "Low" as const, pitch: "Don't Buy This Jacket - Repair First", summary: "Industry benchmark for garment circularity and repair." },
          { name: "Patagonia Provisions", category: "Organic Food", risk: "Low" as const, pitch: "Regenerative Organic Certified Grains", summary: "Pioneer in regenerative organic agriculture." }
        ]
      }
    ];

    extraParents.forEach((p, idx) => {
      const pNode: Node3D = {
        id: `extra-p-${idx}`,
        name: p.name,
        type: 'parent',
        category: p.category,
        riskLevel: p.riskLevel,
        trustScore: p.trustScore,
        summary: `Parent enterprise operating in ${p.category}.`,
        position: p.pos
      };
      nodes.push(pNode);

      p.subs.forEach((s, sIdx) => {
        const subAngle = (sIdx / p.subs.length) * Math.PI * 2;
        const subPos = new THREE.Vector3(
          p.pos.x + Math.cos(subAngle) * 9,
          p.pos.y + Math.sin(sIdx) * 3,
          p.pos.z + Math.sin(subAngle) * 9
        );
        nodes.push({
          id: `extra-s-${idx}-${sIdx}`,
          name: s.name,
          type: 'subbrand',
          category: s.category,
          riskLevel: s.risk,
          parentName: p.name,
          trustScore: s.risk === 'High' ? 25 : s.risk === 'Medium' ? 60 : 92,
          summary: s.summary,
          marketedAs: s.pitch,
          position: subPos
        });
      });
    });

    return nodes;
  };

  useEffect(() => {
    if (!mountRef.current) return;

    const width = mountRef.current.clientWidth;
    const height = mountRef.current.clientHeight || 550;

    // 1. Scene Setup
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color('#090d16');
    scene.fog = new THREE.FogExp2('#090d16', 0.012);

    // 2. Camera Setup
    const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 1000);
    camera.position.set(0, 25, 65);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // 3. WebGL Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    rendererRef.current = renderer;

    mountRef.current.appendChild(renderer.domElement);

    // 4. Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0x34d399, 1.2);
    dirLight.position.set(20, 40, 20);
    scene.add(dirLight);

    const pointLight = new THREE.PointLight(0x38bdf8, 1.5, 100);
    pointLight.position.set(-20, -10, -20);
    scene.add(pointLight);

    // 5. Starfield Particles Background
    const starsGeo = new THREE.BufferGeometry();
    const starCount = 350;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount * 3; i++) {
      starPositions[i] = (Math.random() - 0.5) * 200;
    }
    starsGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0x64748b,
      size: 1.2,
      transparent: true,
      opacity: 0.6
    });
    const starField = new THREE.Points(starsGeo, starMat);
    scene.add(starField);

    // 6. Build 3D Node Meshes and Lines
    const nodes = buildGraphData();
    nodesRef.current = nodes;

    const linesGroup = new THREE.Group();
    linesGroupRef.current = linesGroup;
    scene.add(linesGroup);

    nodes.forEach((node) => {
      // Color by Risk
      const color = node.riskLevel === 'High' 
        ? 0xef4444 
        : node.riskLevel === 'Medium' 
        ? 0xf59e0b 
        : 0x10b981;

      // Sphere Geometry: Larger for parent companies
      const radius = node.type === 'parent' ? 2.6 : 1.4;
      const geometry = new THREE.SphereGeometry(radius, 32, 32);
      
      const material = new THREE.MeshStandardMaterial({
        color: color,
        roughness: 0.2,
        metalness: 0.5,
        emissive: color,
        emissiveIntensity: node.type === 'parent' ? 0.35 : 0.2
      });

      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.copy(node.position);
      mesh.userData = { nodeId: node.id, nodeName: node.name };
      scene.add(mesh);
      node.mesh = mesh;

      // Draw line from subbrand to parent node
      if (node.type === 'subbrand' && node.parentName) {
        const parentNode = nodes.find(n => n.name === node.parentName || n.name.includes(node.parentName!));
        if (parentNode) {
          const points = [node.position, parentNode.position];
          const lineGeo = new THREE.BufferGeometry().setFromPoints(points);
          const lineMat = new THREE.LineBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.35,
            linewidth: 1.5
          });
          const line = new THREE.Line(lineGeo, lineMat);
          linesGroup.add(line);
        }
      }
    });

    // 7. Mouse Dragging Controls (Orbit)
    let isMouseDown = false;
    let previousMousePosition = { x: 0, y: 0 };
    let spherical = new THREE.Spherical().setFromVector3(camera.position);

    const handleMouseDown = (e: MouseEvent) => {
      isMouseDown = true;
      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isMouseDown) {
        // Raycasting for hover tooltip
        if (mountRef.current) {
          const rect = mountRef.current.getBoundingClientRect();
          const mouse = new THREE.Vector2(
            ((e.clientX - rect.left) / rect.width) * 2 - 1,
            -((e.clientY - rect.top) / rect.height) * 2 + 1
          );
          const raycaster = new THREE.Raycaster();
          raycaster.setFromCamera(mouse, camera);
          const intersects = raycaster.intersectObjects(scene.children.filter(c => c instanceof THREE.Mesh));
          if (intersects.length > 0) {
            const hitName = intersects[0].object.userData.nodeName;
            setHoveredNodeName(hitName || null);
          } else {
            setHoveredNodeName(null);
          }
        }
        return;
      }

      const deltaX = e.clientX - previousMousePosition.x;
      const deltaY = e.clientY - previousMousePosition.y;

      spherical.theta -= deltaX * 0.005;
      spherical.phi -= deltaY * 0.005;
      spherical.phi = Math.max(0.1, Math.min(Math.PI - 0.1, spherical.phi));

      camera.position.setFromSpherical(spherical);
      camera.lookAt(targetLookAt.current);

      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const handleMouseUp = () => {
      isMouseDown = false;
    };

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      spherical.radius += e.deltaY * 0.05;
      spherical.radius = Math.max(15, Math.min(130, spherical.radius));
      camera.position.setFromSpherical(spherical);
    };

    const handleClick = (e: MouseEvent) => {
      if (!mountRef.current) return;
      const rect = mountRef.current.getBoundingClientRect();
      const mouse = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );

      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(scene.children.filter(c => c instanceof THREE.Mesh));

      if (intersects.length > 0) {
        const hitId = intersects[0].object.userData.nodeId;
        const matched = nodesRef.current.find(n => n.id === hitId);
        if (matched) {
          setSelectedNode(matched);
          // Set Fly-To target
          targetCameraPos.current = new THREE.Vector3()
            .copy(matched.position)
            .add(new THREE.Vector3(0, 5, 20));
          targetLookAt.current.copy(matched.position);
        }
      }
    };

    const domEl = mountRef.current;
    domEl.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    domEl.addEventListener('wheel', handleWheel, { passive: false });
    domEl.addEventListener('click', handleClick);

    // 8. Animation Loop
    let animationFrameId: number;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      // Auto-rotation around scene center
      if (isAutoRotating && !isMouseDown && !targetCameraPos.current) {
        spherical.theta += 0.002;
        camera.position.setFromSpherical(spherical);
        camera.lookAt(targetLookAt.current);
      }

      // Smooth camera interpolation for fly-to focus
      if (targetCameraPos.current) {
        camera.position.lerp(targetCameraPos.current, 0.08);
        currentLookAt.current.lerp(targetLookAt.current, 0.08);
        camera.lookAt(currentLookAt.current);

        if (camera.position.distanceTo(targetCameraPos.current) < 0.5) {
          targetCameraPos.current = null;
          spherical.setFromVector3(camera.position);
        }
      }

      // Gentle node pulsing
      nodesRef.current.forEach((n) => {
        if (n.mesh && n.type === 'parent') {
          const time = Date.now() * 0.002;
          const scale = 1 + Math.sin(time + n.position.x) * 0.06;
          n.mesh.scale.set(scale, scale, scale);
        }
      });

      renderer.render(scene, camera);
    };

    animate();

    // Resize Handler
    const handleResize = () => {
      if (!mountRef.current || !rendererRef.current || !cameraRef.current) return;
      const w = mountRef.current.clientWidth;
      const h = mountRef.current.clientHeight || 550;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      if (domEl) {
        domEl.removeEventListener('mousedown', handleMouseDown);
        domEl.removeEventListener('wheel', handleWheel);
        domEl.removeEventListener('click', handleClick);
        if (rendererRef.current) {
          domEl.removeChild(rendererRef.current.domElement);
        }
      }
    };
  }, [isAutoRotating]);

  // Handle Search Input Fly-To
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const q = e.target.value;
    setSearchQuery(q);
    if (!q.trim()) return;

    const matched = nodesRef.current.find(n => 
      n.name.toLowerCase().includes(q.trim().toLowerCase())
    );

    if (matched && cameraRef.current) {
      setSelectedNode(matched);
      targetCameraPos.current = new THREE.Vector3()
        .copy(matched.position)
        .add(new THREE.Vector3(0, 5, 20));
      targetLookAt.current.copy(matched.position);
    }
  };

  // Reset 3D Camera View
  const handleResetCamera = () => {
    setSelectedNode(null);
    setSearchQuery('');
    targetLookAt.current.set(0, 0, 0);
    if (cameraRef.current) {
      targetCameraPos.current = new THREE.Vector3(0, 25, 65);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-900 text-white p-6 sm:p-8 shadow-2xl border border-indigo-500/20">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>WebGL 3D Corporate Universe</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
            Interactive 3D Corporate Transparency Matrix
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Explore parent conglomerates, sub-brands, and risk connections in 3D WebGL space. Click and drag to orbit, scroll to zoom, or click any node to inspect corporate ownership traces.
          </p>
        </div>
      </div>

      {/* Control Bar & Search */}
      <div className="bg-slate-900/90 rounded-xl p-4 border border-slate-800 shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Search Fly-To Input */}
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={handleSearch}
            placeholder="Fly-to brand (e.g. Ben & Jerry's, Nestlé)..."
            className="w-full pl-10 pr-4 py-2 rounded-lg text-xs bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap gap-2 items-center w-full sm:w-auto justify-end">
          <button
            onClick={() => setIsAutoRotating(!isAutoRotating)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              isAutoRotating 
                ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/40' 
                : 'bg-slate-800 text-slate-400 border border-slate-700'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isAutoRotating ? 'Auto-Rotate: ON' : 'Auto-Rotate: OFF'}</span>
          </button>

          <button
            onClick={handleResetCamera}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors flex items-center gap-1.5"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Reset 3D View</span>
          </button>
        </div>
      </div>

      {/* 3D WebGL Canvas Container */}
      <div className="relative rounded-2xl overflow-hidden border border-slate-800 shadow-2xl bg-slate-950">
        {/* 3D Canvas Mounting Point */}
        <div ref={mountRef} className="w-full h-[550px] cursor-grab active:cursor-grabbing" />

        {/* Hovered Node Tag Overlay */}
        {hoveredNodeName && !selectedNode && (
          <div className="absolute top-4 left-4 z-20 pointer-events-none px-3.5 py-1.5 rounded-lg bg-slate-900/90 text-white text-xs font-bold border border-slate-700 shadow-lg backdrop-blur-md flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>{hoveredNodeName}</span>
          </div>
        )}

        {/* Legend Overlay */}
        <div className="absolute bottom-4 left-4 z-20 pointer-events-none bg-slate-900/85 backdrop-blur-md p-3 rounded-lg border border-slate-800 text-xs space-y-1.5 select-none">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">3D Risk Legend</span>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-red-400">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-sm shadow-red-500/50" />
              <span>High Risk</span>
            </div>
            <div className="flex items-center gap-1.5 text-amber-400">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-sm shadow-amber-500/50" />
              <span>Medium Risk</span>
            </div>
            <div className="flex items-center gap-1.5 text-emerald-400">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50" />
              <span>Low Risk</span>
            </div>
          </div>
        </div>

        {/* Selected Node Details Card Overlay */}
        {selectedNode && (
          <div className="absolute top-4 right-4 z-30 w-80 max-w-[calc(100%-2rem)] bg-slate-900/95 text-white p-5 rounded-xl border border-indigo-500/30 shadow-2xl backdrop-blur-xl space-y-3 animate-fade-in">
            <div className="flex items-start justify-between border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-400">
                  {selectedNode.type === 'parent' ? 'Parent Conglomerate' : 'Sub-Brand Satellite'}
                </span>
                <h3 className="text-base font-bold text-white flex items-center gap-1.5">
                  {selectedNode.name}
                </h3>
              </div>
              <button
                onClick={() => setSelectedNode(null)}
                className="text-slate-400 hover:text-white text-xs font-bold p-1 rounded hover:bg-slate-800"
              >
                ✕
              </button>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Greenwashing Risk</span>
              <span className={`px-2 py-0.5 rounded font-bold ${
                selectedNode.riskLevel === 'High' 
                  ? 'bg-red-500/20 text-red-400 border border-red-500/30' 
                  : selectedNode.riskLevel === 'Medium' 
                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' 
                  : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
              }`}>
                {selectedNode.riskLevel} Risk
              </span>
            </div>

            {selectedNode.parentName && (
              <div className="text-xs text-slate-300 bg-slate-800/60 p-2 rounded border border-slate-700">
                <span className="text-slate-400">Owned by:</span> <strong className="text-indigo-300">{selectedNode.parentName}</strong>
              </div>
            )}

            {selectedNode.marketedAs && (
              <div className="text-xs text-slate-300 italic bg-slate-800/40 p-2 rounded">
                "{selectedNode.marketedAs}"
              </div>
            )}

            <p className="text-xs text-slate-300 leading-relaxed">{selectedNode.summary}</p>

            {onAnalyzeBrand && (
              <button
                onClick={() => onAnalyzeBrand(selectedNode.name)}
                className="w-full mt-2 py-2 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-colors flex items-center justify-center gap-1.5 shadow-md shadow-indigo-600/30"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Full Product AI Analysis</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

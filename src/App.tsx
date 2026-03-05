import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RedBlackTree, RBNode } from './rb-tree';
import type { TreeFrame, Annotation } from './rb-tree';
import { Play, Pause, SkipForward, SkipBack, PaintBucket } from 'lucide-react';

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 500;
const NODE_RADIUS = 20;
const VERTICAL_SPACING = 60;

interface RenderNode {
  node: RBNode;
  x: number;
  y: number;
}

interface RenderEdge {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

function calculateLayout(root: RBNode | null) {
  const nodes: RenderNode[] = [];
  const edges: RenderEdge[] = [];
  
  function traverse(node: RBNode | null, depth: number, offset: number, width: number) {
    if (!node) return null;
    const x = offset + width / 2;
    const y = 80 + depth * VERTICAL_SPACING;
    const rNode = { node, x, y };
    nodes.push(rNode);
    
    const leftChild = traverse(node.left, depth + 1, offset, width / 2);
    if (leftChild) {
      edges.push({ id: `${node.id}-${leftChild.node.id}`, x1: x, y1: y, x2: leftChild.x, y2: leftChild.y });
    }
    
    const rightChild = traverse(node.right, depth + 1, offset + width / 2, width / 2);
    if (rightChild) {
      edges.push({ id: `${node.id}-${rightChild.node.id}`, x1: x, y1: y, x2: rightChild.x, y2: rightChild.y });
    }
    
    return rNode;
  }
  
  traverse(root, 0, 0, CANVAS_WIDTH);
  return { nodes, edges };
}

// Subcomponent to render rich annotations over a node
const NodeAnnotations = ({ x, y, annotations }: { x: number, y: number, annotations: Annotation[] }) => {
  return (
    <>
      {annotations.map((ann, i) => {
        const offset = (i + 1) * 28;
        switch (ann.type) {
          case 'violation':
            return (
              <motion.g key={i} initial={{ opacity: 0, scale: 1.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                <circle cx={x} cy={y} r={NODE_RADIUS + 8} fill="none" stroke="#ef4444" strokeWidth="4" strokeDasharray="4 4" />
                {ann.label && (
                  <g transform={`translate(${x}, ${y - offset})`}>
                    <rect x="-40" y="-12" width="80" height="20" fill="#ef4444" rx="4" />
                    <text textAnchor="middle" dy="2" fill="white" fontSize="10px" fontWeight="bold">{ann.label}</text>
                  </g>
                )}
              </motion.g>
            );
          case 'recolor':
            return (
              <motion.g key={i} initial={{ opacity: 0, y: y - 10 }} animate={{ opacity: 1, y }} exit={{ opacity: 0 }}>
                <circle cx={x} cy={y} r={NODE_RADIUS + 4} fill="none" stroke="#10b981" strokeWidth="3" />
                <g transform={`translate(${x + 25}, ${y - 15})`}>
                  <circle cx="0" cy="0" r="12" fill="white" stroke="#10b981" />
                  <PaintBucket size={14} color="#10b981" x="-7" y="-7" />
                </g>
                {ann.label && <text x={x} y={y - offset} textAnchor="middle" fill="#10b981" fontSize="12px" fontWeight="bold">{ann.label}</text>}
              </motion.g>
            );
          case 'rotate-left':
             return (
              <motion.g key={i} initial={{ opacity: 0, rotate: 45 }} animate={{ opacity: 1, rotate: 0 }} exit={{ opacity: 0 }}>
                <path d={`M ${x + 30} ${y - 10} Q ${x} ${y - 40} ${x - 30} ${y + 10}`} fill="none" stroke="#8b5cf6" strokeWidth="3" markerEnd="url(#arrowhead)" />
                {ann.label && <text x={x} y={y - offset} textAnchor="middle" fill="#8b5cf6" fontSize="12px" fontWeight="bold">{ann.label}</text>}
              </motion.g>
            );
          case 'rotate-right':
             return (
              <motion.g key={i} initial={{ opacity: 0, rotate: -45 }} animate={{ opacity: 1, rotate: 0 }} exit={{ opacity: 0 }}>
                <path d={`M ${x - 30} ${y - 10} Q ${x} ${y - 40} ${x + 30} ${y + 10}`} fill="none" stroke="#8b5cf6" strokeWidth="3" markerEnd="url(#arrowhead)" />
                {ann.label && <text x={x} y={y - offset} textAnchor="middle" fill="#8b5cf6" fontSize="12px" fontWeight="bold">{ann.label}</text>}
              </motion.g>
            );
          case 'compare':
             return (
              <motion.g key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <circle cx={x} cy={y} r={NODE_RADIUS + 5} fill="none" stroke="#f59e0b" strokeWidth="2" />
                {ann.label && <text x={x + 35} y={y} textAnchor="start" fill="#d97706" fontSize="12px" fontWeight="bold">{ann.label}</text>}
              </motion.g>
             );
          case 'target':
          case 'success':
            const color = ann.type === 'success' ? '#22c55e' : '#3b82f6';
            return (
              <motion.g key={i} initial={{ opacity: 0, y: y + 10 }} animate={{ opacity: 1, y }} exit={{ opacity: 0 }}>
                <circle cx={x} cy={y} r={NODE_RADIUS + 6} fill="none" stroke={color} strokeWidth="2" />
                {ann.label && (
                   <g transform={`translate(${x}, ${y - offset})`}>
                    <rect x="-35" y="-12" width="70" height="20" fill={color} rx="10" />
                    <text textAnchor="middle" dy="2" fill="white" fontSize="10px" fontWeight="bold">{ann.label}</text>
                  </g>
                )}
              </motion.g>
            );
          default:
            return null;
        }
      })}
    </>
  );
}

export default function App() {
  const [tree] = useState(() => new RedBlackTree());
  const [frames, setFrames] = useState<TreeFrame[]>([{ root: null, message: 'Welcome! Insert a node to begin.', annotations: [] }]);
  const [currentFrameIdx, setCurrentFrameIdx] = useState(0);
  const [inputValue, setInputValue] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1500);

  const currentFrame = frames[currentFrameIdx];
  const { nodes, edges } = useMemo(() => calculateLayout(currentFrame.root), [currentFrame.root]);

  useEffect(() => {
    if (isPlaying) {
      const currentDuration = speed * (currentFrame.durationMultiplier ?? 1);
      const timer = setTimeout(() => {
        if (currentFrameIdx < frames.length - 1) {
          setCurrentFrameIdx(i => i + 1);
        } else {
          setIsPlaying(false);
        }
      }, currentDuration);
      return () => clearTimeout(timer);
    }
  }, [isPlaying, currentFrameIdx, frames.length, speed, currentFrame.durationMultiplier]);

  const handleInsert = (e?: React.FormEvent) => {
    e?.preventDefault();
    const val = parseInt(inputValue);
    if (!isNaN(val)) {
      const newFrames = tree.insert(val);
      if (newFrames.length > 0) {
        setFrames(newFrames);
        setCurrentFrameIdx(0);
        setIsPlaying(true);
      }
      setInputValue('');
    }
  };

  const handleDelete = () => {
    const val = parseInt(inputValue);
    if (!isNaN(val)) {
      const newFrames = tree.delete(val);
      if (newFrames.length > 0) {
        setFrames(newFrames);
        setCurrentFrameIdx(0);
        setIsPlaying(true);
      }
      setInputValue('');
    }
  };

  const getAnnotationsForNode = (key: number) => {
    return currentFrame.annotations.filter(a => a.nodes.includes(key));
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center py-10 font-sans">
      <h1 className="text-3xl font-bold text-slate-800 mb-6">
        <span className="text-red-600">Red</span><span className="">-Black Tree Visualizer</span>
      </h1>
      
      <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden w-full max-w-5xl flex flex-col">
        
        {/* Top Controls */}
        <div className="bg-slate-100 p-4 border-b border-slate-200 flex justify-between items-center gap-4">
          <form onSubmit={handleInsert} className="flex gap-2">
            <input 
              type="number" 
              value={inputValue} 
              onChange={e => setInputValue(e.target.value)}
              className="w-32 px-3 py-2 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
              placeholder="Number..."
            />
            <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded transition-colors font-medium">
              Insert
            </button>
            <button type="button" onClick={handleDelete} className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded transition-colors font-medium">
              Delete
            </button>
          </form>

          <div className="flex items-center gap-4">
            <label className="text-sm font-medium text-slate-600 flex items-center gap-2">
              Speed:
              <input 
                type="range" 
                min="100" max="3000" 
                step="50" 
                value={3100 - speed} 
                onChange={e => setSpeed(3100 - parseInt(e.target.value))}
                className="w-24 accent-blue-600"
              />
            </label>
            <div className="flex bg-white border border-slate-300 rounded overflow-hidden shadow-sm">
              <button onClick={() => { setIsPlaying(false); setCurrentFrameIdx(Math.max(0, currentFrameIdx - 1)); }} className="p-2 hover:bg-slate-50 border-r border-slate-200 text-slate-600">
                <SkipBack size={18} />
              </button>
              <button onClick={() => setIsPlaying(!isPlaying)} className="p-2 hover:bg-slate-50 border-r border-slate-200 text-slate-800">
                {isPlaying ? <Pause size={18} /> : <Play size={18} />}
              </button>
              <button onClick={() => { setIsPlaying(false); setCurrentFrameIdx(Math.min(frames.length - 1, currentFrameIdx + 1)); }} className="p-2 hover:bg-slate-50 text-slate-600">
                <SkipForward size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* Tree Canvas */}
        <div className="relative w-full overflow-x-auto bg-[#fafafa]" style={{ height: CANVAS_HEIGHT }}>
          <svg width={CANVAS_WIDTH} height={CANVAS_HEIGHT} className="mx-auto block overflow-visible">
            <defs>
              <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                <polygon points="0 0, 10 3.5, 0 7" fill="#8b5cf6" />
              </marker>
            </defs>

            <AnimatePresence>
              {edges.map(edge => (
                <motion.line
                  key={edge.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, x1: edge.x1, y1: edge.y1, x2: edge.x2, y2: edge.y2 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4 }}
                  stroke="#cbd5e1"
                  strokeWidth="2"
                />
              ))}
            </AnimatePresence>

            <AnimatePresence>
              {nodes.map(({ node, x, y }) => {
                const nodeAnns = getAnnotationsForNode(node.key);
                return (
                  <motion.g
                    key={node.id}
                    initial={{ scale: 0, opacity: 0, x, y }}
                    animate={{ scale: 1, opacity: 1, x, y }}
                    exit={{ scale: 0, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 120, damping: 14 }}
                  >
                    <NodeAnnotations x={0} y={0} annotations={nodeAnns} />
                    
                    <motion.circle
                      r={NODE_RADIUS}
                      animate={{ fill: node.color === 'RED' ? '#ef4444' : '#1e293b' }}
                      transition={{ duration: 0.3 }}
                      className="shadow-sm"
                    />
                    <text
                      textAnchor="middle"
                      dy=".3em"
                      fill="white"
                      fontSize="14px"
                      fontWeight="bold"
                      className="select-none pointer-events-none"
                    >
                      {node.key}
                    </text>
                  </motion.g>
                );
              })}
            </AnimatePresence>
          </svg>
        </div>

        {/* Explainer Panel */}
        <div className="bg-slate-800 text-white p-5 border-t border-slate-700 flex items-center justify-between">
          <motion.div 
            key={currentFrameIdx}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-lg leading-relaxed font-medium tracking-wide"
          >
            {currentFrame.message}
          </motion.div>
          <div className="text-slate-400 text-sm font-mono bg-slate-900 px-3 py-1 rounded-full border border-slate-700">
            Step {currentFrameIdx + 1} / {frames.length}
          </div>
        </div>

      </div>
    </div>
  );
}
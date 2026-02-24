
"use client";

import React, { useState, useRef, useCallback } from 'react';
import { BoardObject } from '@/lib/types';
import DraggableObject from './DraggableObject';
import { ToolType } from './SmartBoard';

interface BoardCanvasProps {
  objects: BoardObject[];
  selectedId: string | null;
  activeTool: ToolType;
  penColor: string;
  penWidth: number;
  onSelect: (id: string | null) => void;
  onUpdate: (id: string, updates: Partial<BoardObject>) => void;
  onCommit: () => void;
  onRemove: (id: string) => void;
  onAddPath: (pathData: string, bounds: { x: number; y: number; width: number; height: number }) => void;
}

export default function BoardCanvas({
  objects,
  selectedId,
  activeTool,
  penColor,
  penWidth,
  onSelect,
  onUpdate,
  onCommit,
  onRemove,
  onAddPath,
}: BoardCanvasProps) {
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentPath, setCurrentPath] = useState<string>('');
  const points = useRef<{ x: number; y: number }[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (activeTool === 'pen') {
      setIsDrawing(true);
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      points.current = [{ x, y }];
      setCurrentPath(`M ${x} ${y}`);
    } else if (e.target === e.currentTarget) {
      onSelect(null);
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDrawing || activeTool !== 'pen') return;
    
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    points.current.push({ x, y });
    setCurrentPath((prev) => `${prev} L ${x} ${y}`);
  };

  const handlePointerUp = () => {
    if (!isDrawing || activeTool !== 'pen') return;
    setIsDrawing(false);

    if (points.current.length < 2) {
      setCurrentPath('');
      points.current = [];
      return;
    }

    // Calculate bounding box for the path
    const xs = points.current.map(p => p.x);
    const ys = points.current.map(p => p.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);

    const padding = penWidth;
    const x = minX - padding;
    const y = minY - padding;
    const width = (maxX - minX) + (padding * 2);
    const height = (maxY - minY) + (padding * 2);

    // Normalize path data relative to its new bounding box
    const normalizedPath = points.current
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x - x} ${p.y - y}`)
      .join(' ');

    onAddPath(normalizedPath, { x, y, width, height });
    setCurrentPath('');
    points.current = [];
  };

  const getCursor = () => {
    if (activeTool === 'pen') return 'crosshair';
    if (activeTool === 'select') return 'default';
    return 'pointer';
  };

  return (
    <div 
      ref={containerRef}
      className="flex-1 h-full relative canvas-container bg-background overflow-hidden touch-none"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      style={{ cursor: getCursor() }}
    >
      {/* Background Drawing Layer (Active Path) */}
      {isDrawing && (
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-[9998]">
          <path
            d={currentPath}
            fill="none"
            stroke={penColor}
            strokeWidth={penWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {objects.map((obj) => (
        <DraggableObject
          key={obj.id}
          object={obj}
          isSelected={selectedId === obj.id}
          activeTool={activeTool}
          onSelect={() => onSelect(obj.id)}
          onUpdate={(updates) => onUpdate(obj.id, updates)}
          onCommit={onCommit}
          onRemove={() => onRemove(obj.id)}
        />
      ))}

      {objects.length === 0 && !isDrawing && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center p-8 bg-white/50 backdrop-blur-sm rounded-2xl shadow-sm border border-border max-w-md">
            <h2 className="text-3xl font-headline font-bold text-primary mb-2">Welcome to SmartBoard Studio</h2>
            <p className="text-muted-foreground">Use the toolbar on the left to add text, images, or emojis and start your lesson.</p>
          </div>
        </div>
      )}
    </div>
  );
}


"use client";

import React, { useState, useRef, forwardRef, useImperativeHandle } from 'react';
import { BoardObject, BoardBackground } from '@/lib/types';
import DraggableObject from './DraggableObject';
import { ToolType } from './SmartBoard';

interface BoardCanvasProps {
  objects: BoardObject[];
  background: BoardBackground;
  selectedId: string | null;
  activeTool: ToolType;
  penColor: string;
  penWidth: number;
  isFreezing: boolean;
  onSelect: (id: string | null) => void;
  onUpdate: (id: string, updates: Partial<BoardObject>) => void;
  onCommit: () => void;
  onRemove: (id: string) => void;
  onAddStroke: (pathData: string) => void;
}

const BoardCanvas = forwardRef<HTMLDivElement, BoardCanvasProps>(({
  objects,
  background,
  selectedId,
  activeTool,
  penColor,
  penWidth,
  isFreezing,
  onSelect,
  onUpdate,
  onCommit,
  onRemove,
  onAddStroke,
}, ref) => {
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentPath, setCurrentPath] = useState<string>('');
  const points = useRef<{ x: number; y: number }[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  useImperativeHandle(ref, () => containerRef.current!);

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

    onAddStroke(currentPath);
    setCurrentPath('');
    points.current = [];
  };

  const getCursor = () => {
    if (activeTool === 'pen') return 'crosshair';
    if (activeTool === 'select') return 'default';
    return 'pointer';
  };

  const backgroundStyle: React.CSSProperties = {
    cursor: getCursor(),
    backgroundColor: background.type === 'color' ? background.value : undefined,
    backgroundImage: background.type === 'image' ? `url(${background.value})` : undefined,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  };

  return (
    <div 
      ref={containerRef}
      className="flex-1 h-full relative canvas-container overflow-hidden touch-none"
      data-freezing={isFreezing}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      style={backgroundStyle}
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
          isFreezing={isFreezing}
          activeTool={activeTool}
          onSelect={() => onSelect(obj.id)}
          onUpdate={(updates) => onUpdate(obj.id, updates)}
          onCommit={onCommit}
          onRemove={() => onRemove(obj.id)}
        />
      ))}

      {objects.length === 0 && !isDrawing && background.type === 'none' && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center p-8 bg-white/50 backdrop-blur-sm rounded-2xl shadow-sm border border-border max-w-md">
            <h2 className="text-3xl font-headline font-bold text-primary mb-2">Welcome to SmartBoard Studio</h2>
            <p className="text-muted-foreground">Use the toolbar on the left to add text, images, or emojis and start your lesson.</p>
          </div>
        </div>
      )}
    </div>
  );
});

BoardCanvas.displayName = 'BoardCanvas';

export default BoardCanvas;

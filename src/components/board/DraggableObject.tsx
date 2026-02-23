"use client";

import React, { useState, useEffect, useRef } from 'react';
import { BoardObject } from '@/lib/types';
import { cn } from '@/lib/utils';
import { RotateCcw, X, Trash2, Maximize2, Type } from 'lucide-react';
import Image from 'next/image';

interface DraggableObjectProps {
  object: BoardObject;
  isSelected: boolean;
  onSelect: () => void;
  onUpdate: (updates: Partial<BoardObject>) => void;
  onRemove: () => void;
}

export default function DraggableObject({
  object,
  isSelected,
  onSelect,
  onUpdate,
  onRemove,
}: DraggableObjectProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [isRotating, setIsRotating] = useState(false);
  const startPos = useRef({ x: 0, y: 0 });
  const startRect = useRef({ x: 0, y: 0, w: 0, h: 0, r: 0 });
  const nodeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        const dx = e.clientX - startPos.current.x;
        const dy = e.clientY - startPos.current.y;
        onUpdate({ x: startRect.current.x + dx, y: startRect.current.y + dy });
      } else if (isResizing) {
        const dx = e.clientX - startPos.current.x;
        const dy = e.clientY - startPos.current.y;
        onUpdate({ 
          width: Math.max(50, startRect.current.w + dx), 
          height: Math.max(50, startRect.current.h + dy) 
        });
      } else if (isRotating) {
        if (!nodeRef.current) return;
        const rect = nodeRef.current.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const angle = Math.atan2(e.clientY - centerY, e.clientX - centerX);
        onUpdate({ rotation: (angle * 180) / Math.PI + 90 });
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setIsResizing(false);
      setIsRotating(false);
    };

    if (isDragging || isResizing || isRotating) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, isResizing, isRotating, onUpdate]);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect();
    setIsDragging(true);
    startPos.current = { x: e.clientX, y: e.clientY };
    startRect.current = { x: object.x, y: object.y, w: object.width, h: object.height, r: object.rotation };
  };

  const handleResizeDown = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsResizing(true);
    startPos.current = { x: e.clientX, y: e.clientY };
    startRect.current = { x: object.x, y: object.y, w: object.width, h: object.height, r: object.rotation };
  };

  const handleRotateDown = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsRotating(true);
    startPos.current = { x: e.clientX, y: e.clientY };
    startRect.current = { x: object.x, y: object.y, w: object.width, h: object.height, r: object.rotation };
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onUpdate({ content: e.target.value });
  };

  return (
    <div
      ref={nodeRef}
      className={cn(
        "absolute cursor-move group select-none transition-shadow",
        isSelected ? "ring-2 ring-primary shadow-xl z-[9999]" : "hover:ring-1 hover:ring-primary/50"
      )}
      style={{
        left: object.x,
        top: object.y,
        width: object.width,
        height: object.height,
        transform: `rotate(${object.rotation}deg)`,
        zIndex: object.zIndex,
      }}
      onMouseDown={handleMouseDown}
    >
      {/* Content Rendering */}
      <div className="w-full h-full overflow-hidden flex items-center justify-center p-2">
        {object.type === 'text' && (
          <textarea
            className="w-full h-full bg-transparent border-none outline-none resize-none text-center font-headline font-bold cursor-text"
            style={{ fontSize: `${object.fontSize}px`, color: object.color || 'inherit' }}
            value={object.content}
            onChange={handleTextChange}
            onMouseDown={(e) => e.stopPropagation()}
          />
        )}
        {object.type === 'image' && (
          <div className="relative w-full h-full pointer-events-none">
            <img
              src={object.content}
              alt="User uploaded content"
              className="w-full h-full object-contain"
            />
          </div>
        )}
        {object.type === 'emoji' && (
          <div style={{ fontSize: `${object.fontSize}px` }}>
            {object.content}
          </div>
        )}
      </div>

      {/* Handles & Controls (Visible only when selected) */}
      {isSelected && (
        <>
          <div 
            className="object-handle -right-2 -bottom-2 cursor-nwse-resize" 
            onMouseDown={handleResizeDown}
          />
          <div 
            className="rotation-handle -top-8 left-1/2 -translate-x-1/2 flex items-center justify-center"
            onMouseDown={handleRotateDown}
          >
            <RotateCcw className="w-3 h-3 text-white" />
          </div>
          
          <div className="absolute -top-12 right-0 flex gap-1 bg-white border border-border rounded-lg shadow-lg p-1">
            <button 
              onClick={onRemove}
              className="p-2 hover:bg-destructive/10 rounded-md text-destructive transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            {object.type !== 'image' && (
              <>
                <button 
                  onClick={() => onUpdate({ fontSize: (object.fontSize || 0) + 4 })}
                  className="p-2 hover:bg-primary/10 rounded-md text-primary"
                >
                  <span className="font-bold">+</span>
                </button>
                <button 
                  onClick={() => onUpdate({ fontSize: Math.max(12, (object.fontSize || 0) - 4) })}
                  className="p-2 hover:bg-primary/10 rounded-md text-primary"
                >
                  <span className="font-bold">-</span>
                </button>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}
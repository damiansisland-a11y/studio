"use client";

import React, { useState, useEffect, useRef } from 'react';
import { BoardObject } from '@/lib/types';
import { cn } from '@/lib/utils';
import { RotateCcw, Trash2 } from 'lucide-react';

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
  const [isEditing, setIsEditing] = useState(false);
  const startPos = useRef({ x: 0, y: 0 });
  const startRect = useRef({ x: 0, y: 0, w: 0, h: 0, r: 0 });
  const nodeRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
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

    const handlePointerUp = () => {
      setIsDragging(false);
      setIsResizing(false);
      setIsRotating(false);
    };

    if (isDragging || isResizing || isRotating) {
      window.addEventListener('pointermove', handlePointerMove);
      window.addEventListener('pointerup', handlePointerUp);
      window.addEventListener('pointercancel', handlePointerUp);
    }

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [isDragging, isResizing, isRotating, onUpdate]);

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.setSelectionRange(
        textareaRef.current.value.length,
        textareaRef.current.value.length
      );
    }
  }, [isEditing]);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (isEditing) return; // Don't drag while editing
    e.stopPropagation();
    // Use setPointerCapture to ensure events are tracked even if the finger/mouse leaves the element
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    onSelect();
    setIsDragging(true);
    startPos.current = { x: e.clientX, y: e.clientY };
    startRect.current = { x: object.x, y: object.y, w: object.width, h: object.height, r: object.rotation };
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    if (object.type === 'text') {
      setIsEditing(true);
      onSelect();
    }
  };

  const handleResizeDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    setIsResizing(true);
    startPos.current = { x: e.clientX, y: e.clientY };
    startRect.current = { x: object.x, y: object.y, w: object.width, h: object.height, r: object.rotation };
  };

  const handleRotateDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    setIsRotating(true);
    startPos.current = { x: e.clientX, y: e.clientY };
    startRect.current = { x: object.x, y: object.y, w: object.width, h: object.height, r: object.rotation };
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onUpdate({ content: e.target.value });
  };

  const handleBlur = () => {
    setIsEditing(false);
  };

  return (
    <div
      ref={nodeRef}
      className={cn(
        "absolute cursor-move group select-none transition-shadow touch-none",
        isSelected ? "ring-2 ring-primary shadow-xl z-[9999]" : "hover:ring-1 hover:ring-primary/50",
        isEditing && "cursor-text"
      )}
      style={{
        left: object.x,
        top: object.y,
        width: object.width,
        height: object.height,
        transform: `rotate(${object.rotation}deg)`,
        zIndex: object.zIndex,
      }}
      onPointerDown={handlePointerDown}
      onDoubleClick={handleDoubleClick}
    >
      {/* Content Rendering */}
      <div className="w-full h-full overflow-hidden flex items-center justify-center p-2">
        {object.type === 'text' && (
          <textarea
            ref={textareaRef}
            className={cn(
              "w-full h-full bg-transparent border-none outline-none resize-none text-center font-headline font-bold transition-opacity",
              !isEditing ? "pointer-events-none select-none cursor-move" : "cursor-text touch-auto"
            )}
            style={{ fontSize: `${object.fontSize}px`, color: object.color || 'inherit' }}
            value={object.content}
            onChange={handleTextChange}
            onBlur={handleBlur}
            readOnly={!isEditing}
            onPointerDown={(e) => {
              if (isEditing) e.stopPropagation();
            }}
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
      {isSelected && !isEditing && (
        <>
          <div 
            className="object-handle -right-2 -bottom-2 cursor-nwse-resize" 
            onPointerDown={handleResizeDown}
          />
          <div 
            className="rotation-handle -top-8 left-1/2 -translate-x-1/2 flex items-center justify-center"
            onPointerDown={handleRotateDown}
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

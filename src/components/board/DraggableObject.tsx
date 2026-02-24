
"use client";

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { BoardObject, Stroke } from '@/lib/types';
import { cn } from '@/lib/utils';
import { RotateCcw, Trash2 } from 'lucide-react';
import { ToolType } from './SmartBoard';

interface DraggableObjectProps {
  object: BoardObject;
  isSelected: boolean;
  isFreezing?: boolean;
  activeTool: ToolType;
  onSelect: () => void;
  onUpdate: (updates: Partial<BoardObject>) => void;
  onCommit: () => void;
  onRemove: () => void;
}

export default function DraggableObject({
  object,
  isSelected,
  isFreezing = false,
  activeTool,
  onSelect,
  onUpdate,
  onCommit,
  onRemove,
}: DraggableObjectProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [isRotating, setIsRotating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  const activePointers = useRef<Map<number, { x: number; y: number }>>(new Map());
  const startPos = useRef({ x: 0, y: 0 });
  const startRect = useRef({ x: 0, y: 0, w: 0, h: 0, r: 0 });
  const gestureState = useRef({
    initialDist: 0,
    initialAngle: 0,
    initialW: 0,
    initialH: 0,
    initialR: 0,
    initialFontSize: 0,
  });

  const nodeRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const isInteractive = object.type !== 'path' && (activeTool === 'select' || (activeTool === (object.type as string)));

  const inkStrokes = useMemo(() => {
    if (object.type !== 'path') return [];
    try {
      return JSON.parse(object.content) as Stroke[];
    } catch (e) {
      return [];
    }
  }, [object.type, object.content]);

  useEffect(() => {
    if (object.type === 'text' && textareaRef.current && !isResizing) {
      const textarea = textareaRef.current;
      const currentStyleHeight = textarea.style.height;
      textarea.style.height = '0px';
      const scrollHeight = textarea.scrollHeight;
      textarea.style.height = currentStyleHeight;
      const targetHeight = Math.max(40, scrollHeight + 4);

      if (Math.abs(targetHeight - object.height) > 2) {
        onUpdate({ height: targetHeight });
      }
    }
  }, [object.content, object.fontSize, object.width, object.type, isResizing, onUpdate, object.height]);

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.setSelectionRange(
        textareaRef.current.value.length,
        textareaRef.current.value.length
      );
    }
  }, [isEditing]);

  useEffect(() => {
    if (object.type === 'text' && object.content === '' && isSelected) {
      setIsEditing(true);
    }
  }, []);

  const getDist = (p1: { x: number, y: number }, p2: { x: number, y: number }) => {
    return Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
  };

  const getAngle = (p1: { x: number, y: number }, p2: { x: number, y: number }) => {
    return Math.atan2(p2.y - p1.y, p2.x - p1.x);
  };

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (activePointers.current.has(e.pointerId)) {
        activePointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }

      if (activePointers.current.size === 2) {
        const pointers = Array.from(activePointers.current.values());
        const p1 = pointers[0];
        const p2 = pointers[1];

        const currentDist = getDist(p1, p2);
        const currentAngle = getAngle(p1, p2);

        const scale = currentDist / gestureState.current.initialDist;
        const angleDiff = (currentAngle - gestureState.current.initialAngle) * (180 / Math.PI);

        let newWidth = Math.max(20, gestureState.current.initialW * scale);
        let newHeight = Math.max(20, gestureState.current.initialH * scale);
        
        if (object.type === 'emoji') {
          const size = Math.max(newWidth, newHeight);
          newWidth = size;
          newHeight = size;
        }

        const updates: Partial<BoardObject> = {
          width: newWidth,
          height: newHeight,
          rotation: gestureState.current.initialR + angleDiff,
        };

        if (object.type === 'emoji') {
          updates.fontSize = newWidth * 0.7;
        }

        onUpdate(updates);
      } else if (isDragging && activePointers.current.size === 1) {
        const dx = e.clientX - startPos.current.x;
        const dy = e.clientY - startPos.current.y;
        onUpdate({ x: startRect.current.x + dx, y: startRect.current.y + dy });
      } else if (isResizing) {
        const dx = e.clientX - startPos.current.x;
        const dy = e.clientY - startPos.current.y;
        let newWidth = Math.max(20, startRect.current.w + dx);
        let newHeight = Math.max(20, startRect.current.h + dy);
        
        if (object.type === 'emoji') {
          const size = Math.max(newWidth, newHeight);
          newWidth = size;
          newHeight = size;
        }

        const updates: Partial<BoardObject> = { 
          width: newWidth, 
          height: newHeight 
        };

        if (object.type === 'emoji') {
          updates.fontSize = newWidth * 0.7;
        }

        onUpdate(updates);
      } else if (isRotating) {
        if (!nodeRef.current) return;
        const rect = nodeRef.current.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const angle = Math.atan2(e.clientY - centerY, e.clientX - centerX);
        onUpdate({ rotation: (angle * 180) / Math.PI + 90 });
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      const wasActive = isDragging || isResizing || isRotating || activePointers.current.size === 2;
      
      activePointers.current.delete(e.pointerId);
      if (activePointers.current.size === 0 && wasActive) {
        setIsDragging(false);
        setIsResizing(false);
        setIsRotating(false);
        onCommit();
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [isDragging, isResizing, isRotating, onUpdate, onCommit, object.type]);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (isEditing || !isInteractive || isFreezing) return;
    e.stopPropagation();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    
    activePointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    onSelect();

    if (activePointers.current.size === 2) {
      const pointers = Array.from(activePointers.current.values());
      gestureState.current = {
        initialDist: getDist(pointers[0], pointers[1]),
        initialAngle: getAngle(pointers[0], pointers[1]),
        initialW: object.width,
        initialH: object.height,
        initialR: object.rotation,
        initialFontSize: object.fontSize || 0,
      };
      setIsDragging(false);
    } else {
      setIsDragging(true);
      startPos.current = { x: e.clientX, y: e.clientY };
      startRect.current = { x: object.x, y: object.y, w: object.width, h: object.height, r: object.rotation };
    }
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    if (object.type === 'text' && isInteractive && !isFreezing) {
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
    if (isEditing) {
      if (object.type === 'text' && object.content.trim() === '') {
        onRemove();
      } else {
        onCommit();
      }
    }
    setIsEditing(false);
  };

  const showSelection = isSelected && !isFreezing && !isEditing;

  return (
    <div
      ref={nodeRef}
      className={cn(
        "absolute transition-shadow touch-none",
        object.type !== 'path' && "cursor-move group select-none",
        !isInteractive && object.type !== 'path' && "pointer-events-none opacity-80",
        showSelection ? "ring-2 ring-primary shadow-xl z-[9999] opacity-100" : "hover:ring-1 hover:ring-primary/50",
        isFreezing && "ring-0 shadow-none hover:ring-0",
        isEditing && "cursor-text",
        object.type === 'path' && "pointer-events-none"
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
      <div className="w-full h-full flex items-center justify-center p-0 overflow-hidden">
        {object.type === 'text' && (
          <textarea
            ref={textareaRef}
            className={cn(
              "w-full h-full bg-transparent border-none outline-none resize-none text-center font-headline font-bold transition-opacity p-2 placeholder:text-muted-foreground/60",
              !isEditing ? "pointer-events-none select-none cursor-move" : "cursor-text touch-auto"
            )}
            style={{ fontSize: `${object.fontSize}px`, color: object.color || 'inherit' }}
            value={object.content}
            onChange={handleTextChange}
            onBlur={handleBlur}
            placeholder="Enter Text"
            readOnly={!isEditing}
            onPointerDown={(e) => {
              if (isEditing) e.stopPropagation();
            }}
          />
        )}
        {object.type === 'image' && (
          <div className="relative w-full h-full pointer-events-none p-2">
            <img
              src={object.content}
              alt="User content"
              className="w-full h-full object-contain"
              crossOrigin="anonymous"
            />
          </div>
        )}
        {object.type === 'emoji' && (
          <div 
            className="flex items-center justify-center"
            style={{ fontSize: `${object.fontSize}px`, lineHeight: 1 }}
          >
            {object.content}
          </div>
        )}
        {object.type === 'path' && (
          <svg className="w-full h-full pointer-events-none overflow-visible">
            {inkStrokes.map((stroke, i) => (
              <path
                key={i}
                d={stroke.path}
                fill="none"
                stroke={stroke.color}
                strokeWidth={stroke.strokeWidth}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
          </svg>
        )}
      </div>

      {showSelection && object.type !== 'path' && (
        <>
          <div 
            className="object-handle -right-2 -bottom-2 cursor-nwse-resize md:block hidden pointer-events-auto" 
            onPointerDown={handleResizeDown}
          />
          <div 
            className="rotation-handle -top-8 left-1/2 -translate-x-1/2 md:flex hidden items-center justify-center pointer-events-auto"
            onPointerDown={handleRotateDown}
          >
            <RotateCcw className="w-3 h-3 text-white" />
          </div>
          
          <div className="absolute -top-12 right-0 flex gap-1 bg-white border border-border rounded-lg shadow-lg p-1 pointer-events-auto">
            <button 
              onPointerDown={(e) => e.stopPropagation()}
              onClick={onRemove}
              className="p-2 hover:bg-destructive/10 rounded-md text-destructive transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            {(object.type === 'text' || object.type === 'emoji') && (
              <>
                <button 
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => {
                    const newFontSize = (object.fontSize || 0) + 4;
                    if (object.type === 'emoji') {
                      const newSize = newFontSize / 0.7;
                      onUpdate({ fontSize: newFontSize, width: newSize, height: newSize });
                    } else {
                      onUpdate({ fontSize: newFontSize });
                    }
                    onCommit();
                  }}
                  className="p-2 hover:bg-primary/10 rounded-md text-primary"
                >
                  <span className="font-bold">+</span>
                </button>
                <button 
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => {
                    const newFontSize = Math.max(12, (object.fontSize || 0) - 4);
                    if (object.type === 'emoji') {
                      const newSize = newFontSize / 0.7;
                      onUpdate({ fontSize: newFontSize, width: newSize, height: newSize });
                    } else {
                      onUpdate({ fontSize: newFontSize });
                    }
                    onCommit();
                  }}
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

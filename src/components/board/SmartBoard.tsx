
"use client";

import React, { useState, useCallback, useRef, useMemo } from 'react';
import { BoardObject, BoardObjectType } from '@/lib/types';
import BoardCanvas from './BoardCanvas';
import Toolbar from './Toolbar';
import HistoryToolbar from './HistoryToolbar';
import { useToast } from '@/hooks/use-toast';

export type ToolType = 'select' | 'pen' | 'text' | 'emoji' | 'image';

// Define strict layer boundaries for each content type
const LAYER_Z_INDEX_BASE: Record<BoardObjectType, number> = {
  image: 1000, // Layer 1: Back
  emoji: 2000, // Layer 2: Mid-Back
  text: 3000,  // Layer 3: Mid-Front
  path: 4000,  // Layer 4: Front
};

export default function SmartBoard() {
  const [objects, setObjects] = useState<BoardObject[]>([]);
  const [past, setPast] = useState<BoardObject[][]>([]);
  const [future, setFuture] = useState<BoardObject[][]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeTool, setActiveTool] = useState<ToolType>('select');
  const [penColor, setPenColor] = useState('#000000');
  const [penWidth, setPenWidth] = useState(4);
  
  // Track independent z-index counters for each layer
  const nextZIndices = useRef<Record<BoardObjectType, number>>({
    image: 1,
    emoji: 1,
    text: 1,
    path: 1,
  });

  const { toast } = useToast();

  const selectedObject = useMemo(() => 
    objects.find(obj => obj.id === selectedId) || null
  , [objects, selectedId]);

  const recordAction = useCallback((currentObjects: BoardObject[]) => {
    setPast(prev => [...prev.slice(-49), currentObjects]);
    setFuture([]);
  }, []);

  const undo = useCallback(() => {
    if (past.length === 0) return;
    const previous = past[past.length - 1];
    const newPast = past.slice(0, past.length - 1);
    
    setFuture(prev => [objects, ...prev]);
    setPast(newPast);
    setObjects(previous);
    setSelectedId(null);
  }, [past, objects]);

  const redo = useCallback(() => {
    if (future.length === 0) return;
    const next = future[0];
    const newFuture = future.slice(1);
    
    setPast(prev => [...prev, objects]);
    setFuture(newFuture);
    setObjects(next);
    setSelectedId(null);
  }, [future, objects]);

  const addObject = useCallback((type: BoardObjectType, content: string, extra?: Partial<BoardObject>) => {
    recordAction(objects);
    
    const id = Math.random().toString(36).substring(7);
    
    let width = extra?.width || 200;
    let height = extra?.height || 80;
    let fontSize = extra?.fontSize || 24;
    let x = extra?.x ?? (window.innerWidth / 2 - width / 2);
    let y = extra?.y ?? (window.innerHeight / 2 - height / 2);

    if (type === 'image' && !extra?.width) {
      width = 300;
      height = 200;
    } else if (type === 'emoji' && !extra?.fontSize) {
      width = 120;
      height = 120;
      fontSize = 84; 
    }

    // Assign z-index based on the specific layer for this type
    const zIndex = LAYER_Z_INDEX_BASE[type] + (nextZIndices.current[type]++);

    const newObject: BoardObject = {
      id,
      type,
      content,
      x,
      y,
      width,
      height,
      rotation: 0,
      fontSize,
      zIndex,
      color: extra?.color || (type === 'text' || type === 'path' ? penColor : undefined),
      strokeWidth: extra?.strokeWidth || penWidth,
      ...extra
    };

    setObjects((prev) => [...prev, newObject]);
    setSelectedId(id);
    
    // Switch to the relevant layer tool for immediate interaction
    if (type !== 'path') {
      setActiveTool(type as ToolType);
    }
  }, [penColor, penWidth, objects, recordAction]);

  const updateObject = useCallback((id: string, updates: Partial<BoardObject>) => {
    setObjects((prev) =>
      prev.map((obj) => (obj.id === id ? { ...obj, ...updates } : obj))
    );
  }, []);

  const commitUpdate = useCallback(() => {
    recordAction(objects);
  }, [objects, recordAction]);

  const removeObject = useCallback((id: string) => {
    recordAction(objects);
    setObjects((prev) => prev.filter((obj) => obj.id !== id));
    if (selectedId === id) setSelectedId(null);
  }, [selectedId, objects, recordAction]);

  const bringToFront = useCallback((id: string) => {
    setObjects((prev) => {
      const target = prev.find(o => o.id === id);
      if (!target) return prev;
      
      // Update the z-index within the specific layer range
      const newZ = LAYER_Z_INDEX_BASE[target.type] + (nextZIndices.current[target.type]++);
      return prev.map((obj) => (obj.id === id ? { ...obj, zIndex: newZ } : obj));
    });
  }, []);

  return (
    <div className="flex h-full w-full">
      <BoardCanvas
        objects={objects}
        selectedId={selectedId}
        activeTool={activeTool}
        penColor={penColor}
        penWidth={penWidth}
        onSelect={(id) => {
          if (!id) {
            setSelectedId(null);
            return;
          }

          if (activeTool === 'select') {
            setSelectedId(id);
            bringToFront(id);
          } else if (activeTool === 'text' || activeTool === 'emoji' || activeTool === 'image') {
            const obj = objects.find(o => o.id === id);
            // Only allow selection if the object matches the current "layer tool"
            if (obj && obj.type === activeTool) {
              setSelectedId(id);
              bringToFront(id);
            } else {
              setSelectedId(null);
            }
          }
          // In 'pen' mode, clicking objects does not trigger selection
        }}
        onUpdate={updateObject}
        onCommit={commitUpdate}
        onRemove={removeObject}
        onAddPath={(pathData, bounds) => {
          addObject('path', pathData, {
            ...bounds,
            color: penColor,
            strokeWidth: penWidth
          });
        }}
      />
      
      <Toolbar 
        onAdd={addObject} 
        activeTool={activeTool}
        onToolChange={setActiveTool}
        penColor={penColor}
        onPenColorChange={setPenColor}
        penWidth={penWidth}
        onPenWidthChange={setPenWidth}
        selectedObject={selectedObject}
        onUpdateObject={updateObject}
      />

      <HistoryToolbar 
        onUndo={undo}
        onRedo={redo}
        canUndo={past.length > 0}
        canRedo={future.length > 0}
      />
    </div>
  );
}

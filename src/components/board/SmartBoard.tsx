
"use client";

import React, { useState, useCallback, useRef, useMemo } from 'react';
import { BoardObject, BoardObjectType } from '@/lib/types';
import BoardCanvas from './BoardCanvas';
import Toolbar from './Toolbar';
import { useToast } from '@/hooks/use-toast';

export type ToolType = 'select' | 'pen';

export default function SmartBoard() {
  const [objects, setObjects] = useState<BoardObject[]>([]);
  const [past, setPast] = useState<BoardObject[][]>([]);
  const [future, setFuture] = useState<BoardObject[][]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeTool, setActiveTool] = useState<ToolType>('select');
  const [penColor, setPenColor] = useState('#000000');
  const [penWidth, setPenWidth] = useState(4);
  
  const nextZIndex = useRef(1);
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
      zIndex: nextZIndex.current++,
      color: extra?.color || penColor,
      strokeWidth: extra?.strokeWidth || penWidth,
      ...extra
    };

    setObjects((prev) => [...prev, newObject]);
    setSelectedId(id);
  }, [penColor, penWidth, objects, recordAction]);

  const updateObject = useCallback((id: string, updates: Partial<BoardObject>) => {
    setObjects((prev) =>
      prev.map((obj) => (obj.id === id ? { ...obj, ...updates } : obj))
    );
  }, []);

  const commitUpdate = useCallback(() => {
    // Only record if something actually changed (captured at start of drag in child components)
    // For simplicity in this prototype, we'll record history just before the state change 
    // when triggered by a "commit" signal from the draggable object.
    recordAction(objects);
  }, [objects, recordAction]);

  const removeObject = useCallback((id: string) => {
    recordAction(objects);
    setObjects((prev) => prev.filter((obj) => obj.id !== id));
    if (selectedId === id) setSelectedId(null);
  }, [selectedId, objects, recordAction]);

  const bringToFront = useCallback((id: string) => {
    setObjects((prev) =>
      prev.map((obj) => (obj.id === id ? { ...obj, zIndex: nextZIndex.current++ } : obj))
    );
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
          if (activeTool === 'select') {
            setSelectedId(id);
            if (id) bringToFront(id);
          }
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
        onUndo={undo}
        onRedo={redo}
        canUndo={past.length > 0}
        canRedo={future.length > 0}
      />
    </div>
  );
}

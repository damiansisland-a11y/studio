
"use client";

import React, { useState, useCallback, useRef, useMemo } from 'react';
import { BoardObject, BoardObjectType } from '@/lib/types';
import BoardCanvas from './BoardCanvas';
import Toolbar from './Toolbar';
import AIAssistantPanel from './AIAssistantPanel';
import { useToast } from '@/hooks/use-toast';

export type ToolType = 'select' | 'pen';

export default function SmartBoard() {
  const [objects, setObjects] = useState<BoardObject[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isAIPanelOpen, setIsAIPanelOpen] = useState(false);
  const [activeTool, setActiveTool] = useState<ToolType>('select');
  const [penColor, setPenColor] = useState('#000000');
  const [penWidth, setPenWidth] = useState(4);
  
  const nextZIndex = useRef(1);
  const { toast } = useToast();

  const selectedObject = useMemo(() => 
    objects.find(obj => obj.id === selectedId) || null
  , [objects, selectedId]);

  const addObject = useCallback((type: BoardObjectType, content: string, extra?: Partial<BoardObject>) => {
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
  }, [penColor, penWidth]);

  const updateObject = useCallback((id: string, updates: Partial<BoardObject>) => {
    setObjects((prev) =>
      prev.map((obj) => (obj.id === id ? { ...obj, ...updates } : obj))
    );
  }, []);

  const removeObject = useCallback((id: string) => {
    setObjects((prev) => prev.filter((obj) => obj.id !== id));
    if (selectedId === id) setSelectedId(null);
  }, [selectedId]);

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
        onToggleAI={() => setIsAIPanelOpen(!isAIPanelOpen)}
        isAIActive={isAIPanelOpen}
        hasContent={objects.length > 0}
        activeTool={activeTool}
        onToolChange={setActiveTool}
        penColor={penColor}
        onPenColorChange={setPenColor}
        penWidth={penWidth}
        onPenWidthChange={setPenWidth}
        selectedObject={selectedObject}
        onUpdateObject={updateObject}
      />

      <AIAssistantPanel 
        isOpen={isAIPanelOpen} 
        onClose={() => setIsAIPanelOpen(false)} 
        boardObjects={objects} 
      />
    </div>
  );
}

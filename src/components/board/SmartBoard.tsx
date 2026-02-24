"use client";

import React, { useState, useCallback, useRef, useMemo } from 'react';
import { BoardObject, BoardObjectType, BoardBackground, BoardState } from '@/lib/types';
import BoardCanvas from './BoardCanvas';
import Toolbar from './Toolbar';
import HistoryToolbar from './HistoryToolbar';
import { useToast } from '@/hooks/use-toast';
import { toPng } from 'html-to-image';

export type ToolType = 'select' | 'pen' | 'text' | 'emoji' | 'image' | 'background';

const LAYER_Z_INDEX_BASE: Record<BoardObjectType, number> = {
  image: 1000,
  emoji: 2000,
  text: 3000,
  path: 4000,
};

const PEN_LAYER_ID = 'pen-layer';

export default function SmartBoard() {
  const [objects, setObjects] = useState<BoardObject[]>([]);
  const [background, setBackground] = useState<BoardBackground>({ type: 'none', value: '' });
  const [past, setPast] = useState<BoardState[]>([]);
  const [future, setFuture] = useState<BoardState[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeTool, setActiveTool] = useState<ToolType>('select');
  const [penColor, setPenColor] = useState('#000000');
  const [penWidth, setPenWidth] = useState(4);
  const [isFreezing, setIsFreezing] = useState(false);
  
  const canvasRef = useRef<HTMLDivElement>(null);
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

  const recordAction = useCallback((currentState: BoardState) => {
    setPast(prev => [...prev.slice(-49), currentState]);
    setFuture([]);
  }, []);

  const undo = useCallback(() => {
    if (past.length === 0) return;
    const previous = past[past.length - 1];
    const newPast = past.slice(0, past.length - 1);
    
    setFuture(prev => [{ objects, background }, ...prev]);
    setPast(newPast);
    setObjects(previous.objects);
    setBackground(previous.background);
    setSelectedId(null);
  }, [past, objects, background]);

  const redo = useCallback(() => {
    if (future.length === 0) return;
    const next = future[0];
    const newFuture = future.slice(1);
    
    setPast(prev => [...prev, { objects, background }]);
    setFuture(newFuture);
    setObjects(next.objects);
    setBackground(next.background);
    setSelectedId(null);
  }, [future, objects, background]);

  const addObject = useCallback((type: BoardObjectType, content: string, extra?: Partial<BoardObject>) => {
    recordAction({ objects, background });
    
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
      color: extra?.color || (type === 'text' ? penColor : undefined),
      strokeWidth: extra?.strokeWidth || penWidth,
      ...extra
    };

    setObjects((prev) => [...prev, newObject]);
    setSelectedId(id);
    
    if (type !== 'path') {
      setActiveTool(type as ToolType);
    }
  }, [penColor, penWidth, objects, background, recordAction]);

  const updateObject = useCallback((id: string, updates: Partial<BoardObject>) => {
    setObjects((prev) =>
      prev.map((obj) => (obj.id === id ? { ...obj, ...updates } : obj))
    );
  }, []);

  const commitUpdate = useCallback(() => {
    recordAction({ objects, background });
  }, [objects, background, recordAction]);

  const removeObject = useCallback((id: string) => {
    recordAction({ objects, background });
    setObjects((prev) => prev.filter((obj) => obj.id !== id));
    if (selectedId === id) setSelectedId(null);
  }, [selectedId, objects, background, recordAction]);

  const bringToFront = useCallback((id: string) => {
    setObjects((prev) => {
      const target = prev.find(o => o.id === id);
      if (!target) return prev;
      
      const newZ = LAYER_Z_INDEX_BASE[target.type] + (nextZIndices.current[target.type]++);
      return prev.map((obj) => (obj.id === id ? { ...obj, zIndex: newZ } : obj));
    });
  }, []);

  const onAddStroke = useCallback((pathData: string) => {
    recordAction({ objects, background });
    
    setObjects(prev => {
      const existingIndex = prev.findIndex(o => o.id === PEN_LAYER_ID);
      const newStroke = { path: pathData, color: penColor, strokeWidth: penWidth };
      
      if (existingIndex > -1) {
        const existing = prev[existingIndex];
        let strokes = [];
        try {
          strokes = JSON.parse(existing.content);
        } catch (e) {
          strokes = [];
        }
        
        const updated = {
          ...existing,
          content: JSON.stringify([...strokes, newStroke])
        };
        const next = [...prev];
        next[existingIndex] = updated;
        return next;
      } else {
        const newLayer: BoardObject = {
          id: PEN_LAYER_ID,
          type: 'path',
          content: JSON.stringify([newStroke]),
          x: 0,
          y: 0,
          width: 5000,
          height: 5000,
          rotation: 0,
          zIndex: LAYER_Z_INDEX_BASE.path,
        };
        return [...prev, newLayer];
      }
    });
  }, [penColor, penWidth, recordAction, objects, background]);

  const clearPenLayer = useCallback(() => {
    recordAction({ objects, background });
    setObjects(prev => prev.filter(o => o.id !== PEN_LAYER_ID));
  }, [objects, background, recordAction]);

  const handleUpdateBackground = useCallback((newBackground: BoardBackground) => {
    recordAction({ objects, background });
    setBackground(newBackground);
  }, [objects, background, recordAction]);

  const freezeContent = useCallback(async () => {
    if (!canvasRef.current) return;
    
    try {
      // 1. Immediately deselect and trigger freezing UI state
      setSelectedId(null);
      setIsFreezing(true);
      
      // 2. Wait for UI to hide handles and ensure browser has painted clean state
      // Use double requestAnimationFrame to ensure React state updates and browser paints are complete
      await new Promise(r => setTimeout(r, 300));
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));

      // 3. Capture the board content
      const dataUrl = await toPng(canvasRef.current, {
        backgroundColor: background.type === 'color' ? background.value : '#ffffff',
        cacheBust: true,
        pixelRatio: 2, 
      });

      // 4. Record history and apply state
      recordAction({ objects, background });
      setBackground({ type: 'image', value: dataUrl });
      setObjects([]); 
      setSelectedId(null);
      
      toast({
        title: "Board Frozen",
        description: "Your current annotations are now part of the background.",
      });
    } catch (error) {
      console.error('Freeze error:', error);
      toast({
        variant: "destructive",
        title: "Freeze Failed",
        description: "Could not capture the current board state.",
      });
    } finally {
      setIsFreezing(false);
    }
  }, [objects, background, recordAction, toast]);

  return (
    <div className="flex h-full w-full">
      <BoardCanvas
        ref={canvasRef}
        objects={objects}
        background={background}
        selectedId={selectedId}
        activeTool={activeTool}
        penColor={penColor}
        penWidth={penWidth}
        isFreezing={isFreezing}
        onSelect={(id) => {
          if (!id) {
            setSelectedId(null);
            return;
          }

          if (activeTool === 'select') {
            const obj = objects.find(o => o.id === id);
            if (obj && obj.type !== 'path') {
              setSelectedId(id);
              bringToFront(id);
            } else {
              setSelectedId(null);
            }
          } else if (activeTool === 'text' || activeTool === 'emoji' || activeTool === 'image') {
            const obj = objects.find(o => o.id === id);
            if (obj && obj.type === activeTool) {
              setSelectedId(id);
              bringToFront(id);
            } else {
              setSelectedId(null);
            }
          }
        }}
        onUpdate={updateObject}
        onCommit={commitUpdate}
        onRemove={removeObject}
        onAddStroke={onAddStroke}
      />
      
      <Toolbar 
        onAdd={addObject} 
        activeTool={activeTool}
        onToolChange={(tool) => {
          setActiveTool(tool);
          // Auto-deselect when switching to background tool
          if (tool === 'background') {
            setSelectedId(null);
          }
        }}
        penColor={penColor}
        onPenColorChange={setPenColor}
        penWidth={penWidth}
        onPenWidthChange={setPenWidth}
        selectedObject={selectedObject}
        onUpdateObject={updateObject}
        onClearPen={clearPenLayer}
        onUpdateBackground={handleUpdateBackground}
        onFreeze={freezeContent}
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

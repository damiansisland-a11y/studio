"use client";

import React, { useState, useCallback, useRef } from 'react';
import { BoardObject, BoardObjectType } from '@/lib/types';
import BoardCanvas from './BoardCanvas';
import Toolbar from './Toolbar';
import AIAssistantPanel from './AIAssistantPanel';
import { useToast } from '@/hooks/use-toast';

export default function SmartBoard() {
  const [objects, setObjects] = useState<BoardObject[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isAIPanelOpen, setIsAIPanelOpen] = useState(false);
  const nextZIndex = useRef(1);
  const { toast } = useToast();

  const addObject = useCallback((type: BoardObjectType, content: string) => {
    const id = Math.random().toString(36).substring(7);
    const newObject: BoardObject = {
      id,
      type,
      content,
      x: window.innerWidth / 2 - 100,
      y: window.innerHeight / 2 - 50,
      width: type === 'image' ? 300 : 200,
      height: type === 'image' ? 200 : 80,
      rotation: 0,
      fontSize: type === 'text' ? 24 : 48,
      zIndex: nextZIndex.current++,
    };

    setObjects((prev) => [...prev, newObject]);
    setSelectedId(id);
  }, []);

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
        onSelect={(id) => {
          setSelectedId(id);
          if (id) bringToFront(id);
        }}
        onUpdate={updateObject}
        onRemove={removeObject}
      />
      
      <Toolbar 
        onAdd={addObject} 
        onToggleAI={() => setIsAIPanelOpen(!isAIPanelOpen)}
        isAIActive={isAIPanelOpen}
        hasContent={objects.length > 0}
      />

      <AIAssistantPanel 
        isOpen={isAIPanelOpen} 
        onClose={() => setIsAIPanelOpen(false)} 
        boardObjects={objects} 
      />
    </div>
  );
}
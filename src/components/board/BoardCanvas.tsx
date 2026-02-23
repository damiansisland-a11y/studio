"use client";

import React from 'react';
import { BoardObject } from '@/lib/types';
import DraggableObject from './DraggableObject';

interface BoardCanvasProps {
  objects: BoardObject[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onUpdate: (id: string, updates: Partial<BoardObject>) => void;
  onRemove: (id: string) => void;
}

export default function BoardCanvas({
  objects,
  selectedId,
  onSelect,
  onUpdate,
  onRemove,
}: BoardCanvasProps) {
  const handleCanvasClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onSelect(null);
    }
  };

  return (
    <div 
      className="flex-1 h-full relative canvas-container bg-background cursor-crosshair overflow-hidden"
      onClick={handleCanvasClick}
    >
      {objects.map((obj) => (
        <DraggableObject
          key={obj.id}
          object={obj}
          isSelected={selectedId === obj.id}
          onSelect={() => onSelect(obj.id)}
          onUpdate={(updates) => onUpdate(obj.id, updates)}
          onRemove={() => onRemove(obj.id)}
        />
      ))}

      {objects.length === 0 && (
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
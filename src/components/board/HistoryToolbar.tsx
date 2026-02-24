"use client";

import React from 'react';
import { Undo2, Redo2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

interface HistoryToolbarProps {
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

export default function HistoryToolbar({
  onUndo,
  onRedo,
  canUndo,
  canRedo,
}: HistoryToolbarProps) {
  return (
    <TooltipProvider delayDuration={200}>
      <div className="absolute right-6 bottom-6 flex gap-3 bg-white/80 backdrop-blur-md p-3 rounded-2xl shadow-xl border border-white/20 z-[10000] pointer-events-auto animate-in slide-in-from-bottom-4 duration-300">
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={onUndo}
              disabled={!canUndo}
              className={cn(
                "w-12 h-12 flex items-center justify-center rounded-xl transition-all border shadow-sm",
                canUndo 
                  ? "bg-white text-primary border-border hover:bg-primary/10 hover:border-primary/50 active:scale-95" 
                  : "bg-muted text-muted-foreground border-transparent opacity-50 cursor-not-allowed"
              )}
            >
              <Undo2 className="w-6 h-6" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="top">Undo (Ctrl+Z)</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={onRedo}
              disabled={!canRedo}
              className={cn(
                "w-12 h-12 flex items-center justify-center rounded-xl transition-all border shadow-sm",
                canRedo 
                  ? "bg-white text-primary border-border hover:bg-primary/10 hover:border-primary/50 active:scale-95" 
                  : "bg-muted text-muted-foreground border-transparent opacity-50 cursor-not-allowed"
              )}
            >
              <Redo2 className="w-6 h-6" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="top">Redo (Ctrl+Y)</TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}

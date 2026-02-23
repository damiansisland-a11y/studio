"use client";

import React, { useState } from 'react';
import { BoardObjectType } from '@/lib/types';
import { 
  Type, 
  Image as ImageIcon, 
  Smile, 
  Sparkles, 
  Link as LinkIcon,
  PlusCircle,
  Shapes
} from 'lucide-react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface ToolbarProps {
  onAdd: (type: BoardObjectType, content: string) => void;
  onToggleAI: () => void;
  isAIActive: boolean;
  hasContent: boolean;
}

const EMOJIS = ['🌟', '🍎', '💡', '✅', '❌', '🧠', '🧪', '🌍', '📐', '🎨', '🚀', '📚'];

export default function Toolbar({ onAdd, onToggleAI, isAIActive, hasContent }: ToolbarProps) {
  const [imageUrl, setImageUrl] = useState('');
  const [isImageDialogOpen, setIsImageDialogOpen] = useState(false);

  const handleImageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (imageUrl) {
      onAdd('image', imageUrl);
      setImageUrl('');
      setIsImageDialogOpen(false);
    }
  };

  const toolButtonClass = "w-14 h-14 flex flex-col items-center justify-center rounded-xl transition-all shadow-sm border border-border";

  return (
    <div className="absolute left-6 top-1/2 -translate-y-1/2 flex flex-col gap-4 bg-white/80 backdrop-blur-md p-3 rounded-2xl shadow-xl border border-white/20 z-[10000]">
      <button
        onClick={() => onAdd('text', 'New Text Annotation')}
        className={cn(toolButtonClass, "bg-white text-primary hover:bg-primary hover:text-white")}
        title="Add Text"
      >
        <Type className="w-6 h-6 mb-0.5" />
        <span className="text-[10px] font-bold">TEXT</span>
      </button>

      <Dialog open={isImageDialogOpen} onOpenChange={setIsImageDialogOpen}>
        <DialogTrigger asChild>
          <button
            className={cn(toolButtonClass, "bg-white text-primary hover:bg-primary hover:text-white")}
            title="Add Image"
          >
            <ImageIcon className="w-6 h-6 mb-0.5" />
            <span className="text-[10px] font-bold">IMAGE</span>
          </button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Insert Image from URL</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleImageSubmit} className="space-y-4">
            <Input 
              placeholder="https://example.com/image.png" 
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
            />
            <Button type="submit" className="w-full">Add Image</Button>
          </form>
        </DialogContent>
      </Dialog>

      <div className="relative group">
        <button
          className={cn(toolButtonClass, "bg-white text-primary hover:bg-primary hover:text-white")}
          title="Add Emoji"
        >
          <Smile className="w-6 h-6 mb-0.5" />
          <span className="text-[10px] font-bold">EMOJI</span>
        </button>
        <div className="absolute left-full ml-4 top-0 hidden group-hover:grid grid-cols-4 gap-2 bg-white p-3 rounded-xl shadow-2xl border border-border animate-in slide-in-from-left-2 fade-in">
          {EMOJIS.map(emoji => (
            <button
              key={emoji}
              onClick={() => onAdd('emoji', emoji)}
              className="text-2xl hover:scale-125 transition-transform"
            >
              {emoji}
            </button>
          ))}
        </div>
      </div>

      <div className="h-px bg-border my-1" />

      <button
        onClick={onToggleAI}
        disabled={!hasContent}
        className={cn(
          toolButtonClass, 
          "relative",
          isAIActive 
            ? "bg-accent text-white shadow-inner" 
            : "bg-primary text-white hover:bg-primary/90 disabled:opacity-50 disabled:grayscale"
        )}
        title="AI Assistant"
      >
        <Sparkles className="w-6 h-6 mb-0.5" />
        <span className="text-[10px] font-bold uppercase">AI Tool</span>
        {isAIActive && <div className="absolute -top-1 -right-1 w-3 h-3 bg-accent rounded-full border-2 border-white animate-pulse" />}
      </button>
    </div>
  );
}
"use client";

import React, { useState, useMemo } from 'react';
import { BoardObjectType } from '@/lib/types';
import { 
  Type, 
  Image as ImageIcon, 
  Smile, 
  Sparkles, 
  Search,
  X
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
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

interface ToolbarProps {
  onAdd: (type: BoardObjectType, content: string) => void;
  onToggleAI: () => void;
  isAIActive: boolean;
  hasContent: boolean;
}

const EMOJI_DATA = [
  { category: 'Smilies', items: ['😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😗', '😙', '😚', '😋', '😛', '😝', '😜', '🤪', '🤨', '🧐', '🤓', '😎', '🤩', '🥳', '😏', '😒', '😞', '😔', '😟', '😕', '🙁', '☹️', '😣', '😖', '😫', '😩', '🥺', '😢', '😭', '😤', '😠', '😡', '🤬', '🤯', '😳', '🥵', '🥶', '😱', '😨', '😰', '😥', '😓', '🤗', '🤔', '🤭', '🤫', '🤥', '😶', '😐', '😑', '😬', '🙄', '😯', '😦', '😧', '😮', '😲', '🥱', '😴', '🤤', '😪', '😵', '🤐', '🥴', '🤢', '🤮', '🤧', '😷', '🤒', '🤕', '🤑', '🤠', '😈', '👿', '👹', '👺', '🤡', '💩', '👻', '💀', '👽', '👾', '🤖', '🎃'] },
  { category: 'Gestures', items: ['👋', '🤚', '🖐', '✋', '🖖', '👌', '🤏', '✌️', '🤞', '🤟', '🤘', '🤙', '👈', '👉', '👆', '🖕', '👇', '☝️', '👍', '👎', '✊', '👊', '🤛', '🤜', '👏', '🙌', '👐', '🤲', '🤝', '🙏', '✍️', '💅', '🤳', '💪', '🧠', '👀', '👁', '👅', '👄'] },
  { category: 'Nature', items: ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐒', '🐔', '🐧', '🐦', '🐤', '🦆', '🦅', '🦉', '🦇', '🐺', '🐗', '🐴', '🦄', '🐝', '🐛', '🦋', '🐌', '🐞', '🐜', '🦟', '🐢', '🐍', '🦎', '🦖', '🐙', '🦑', '🦐', '🦀', '🐡', '🐠', '🐟', '🐬', '🐳', '🐋', '🦈', '🐊', '🐅', '🐆', '🦓', '🦍', '🐘', '🦏', '🐪', '🐫', '🦒', '🐎', '🐐', '🐑', '🐕', '🐩', '🐈', '🐓', '🦃', '🕊', '🐇', '🐁', '🐀', '🐿', '🦔', '🐾', '🐉', '🐲', '🌵', '🎄', '🌲', '🌳', '🌴', '🌱', '🌿', '☘️', '🍀', '🎍', '🎋', '🍃', '🍂', '🍁', '🍄', '🌾', '💐', '🌷', '🌹', '🥀', '🌺', '🌸', '🌼', '🌻', '🌞', '🌝', '🌛', '🌜', '🌚', '🌕', '🌖', '🌗', '🌘', '🌑', '🌓', '🌔', '🌙', '🌎', '🌍', '🌏', '🪐', '💫', '⭐️', '🌟', '✨', '⚡️', '☄️', '💥', '🔥', '🌪', '🌈', '☀️', '🌤', '⛅️', '🌥', '☁️', '🌦', '🌧', '⛈', '🌩', '🌨', '❄️', '☃️', '⛄️', '🌬', '💨', '💧', '💦', '☔️', '☂️', '🌊', '🌫'] },
  { category: 'Food', items: ['🍏', '🍎', '🍐', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🍈', '🍒', '🍑', '🥭', '🍍', '🥥', '🥝', '🍅', '🍆', '🥑', '🥦', '🥬', '🥒', '🌶', '🌽', '🥕', '🧄', '🧅', '🥔', '🍠', '🥐', '🥯', '🍞', '🥖', '🥨', '🧀', '🥚', '🍳', '🧈', '🥞', '🧇', '🥓', '🥩', '🍗', '🍖', '🦴', '🌭', '🍔', '🍟', '🍕', '🥪', '🥙', '🧆', '🌮', '🌯', '🥗', '🥘', '🥫', '🍝', '🍜', '🍲', '🍛', '🍣', '🍱', '🥟', '🍤', '🍙', '🍚', '🍘', '🍥', '🥠', '🍢', '🍡', '🍧', '🍨', '🍦', '🥧', '🧁', '🍰', '🎂', '🍮', '🍭', '🍬', '🍫', '🍿', '🍩', '🍪', '🌰', '🥜', '🍯', '🥛', '🍼', '☕️', '🍵', '🥤', '🍶', '🍺', '🍻', '🥂', '🍷', '🥃', '🍸', '🍹', '🧉', '🍾', '🧊', '🥄', '🍴', '🍽', '🥣', '🥡', '🥢', '🧂'] },
  { category: 'Education', items: ['📚', '📖', '📓', '📒', '📃', '📜', '📄', '📝', '📁', '📂', '📅', '📆', '📈', '📉', '📊', '📋', '📌', '📍', '📎', '📏', '📐', '✂️', '🖊', '🖋', '✒️', '🖌', '🖍', '🔍', '🔬', '🔭', '📡', '💡', '🎓', '🏫', '🏛', '🧪', '🧬', '🧠', '💻', '🖥', '🖨', '⌨️', '🖱'] },
];

export default function Toolbar({ onAdd, onToggleAI, isAIActive, hasContent }: ToolbarProps) {
  const [imageUrl, setImageUrl] = useState('');
  const [isImageDialogOpen, setIsImageDialogOpen] = useState(false);
  const [isEmojiDialogOpen, setIsEmojiDialogOpen] = useState(false);
  const [emojiSearch, setEmojiSearch] = useState('');

  const handleImageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (imageUrl) {
      onAdd('image', imageUrl);
      setImageUrl('');
      setIsImageDialogOpen(false);
    }
  };

  const filteredEmojiCategories = useMemo(() => {
    if (!emojiSearch) return EMOJI_DATA;
    const searchLower = emojiSearch.toLowerCase();
    return EMOJI_DATA.map(category => ({
      ...category,
      items: category.items.filter(emoji => emoji.includes(emojiSearch) || category.category.toLowerCase().includes(searchLower))
    })).filter(category => category.items.length > 0);
  }, [emojiSearch]);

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

      <Dialog open={isEmojiDialogOpen} onOpenChange={setIsEmojiDialogOpen}>
        <DialogTrigger asChild>
          <button
            className={cn(toolButtonClass, "bg-white text-primary hover:bg-primary hover:text-white")}
            title="Add Emoji"
          >
            <Smile className="w-6 h-6 mb-0.5" />
            <span className="text-[10px] font-bold">EMOJI</span>
          </button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[450px] p-0 overflow-hidden">
          <div className="p-4 border-b bg-muted/30">
            <DialogHeader className="mb-4">
              <DialogTitle className="flex items-center gap-2">
                <Smile className="w-5 h-5 text-primary" />
                Emoji Library
              </DialogTitle>
            </DialogHeader>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Search emojis..." 
                className="pl-10 pr-10 h-11"
                value={emojiSearch}
                onChange={(e) => setEmojiSearch(e.target.value)}
              />
              {emojiSearch && (
                <button 
                  onClick={() => setEmojiSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-muted rounded-full"
                >
                  <X className="w-3 h-3 text-muted-foreground" />
                </button>
              )}
            </div>
          </div>
          
          <ScrollArea className="h-[400px]">
            <div className="p-4 space-y-6">
              {filteredEmojiCategories.map((category) => (
                <div key={category.category}>
                  <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3 px-1">
                    {category.category}
                  </h4>
                  <div className="grid grid-cols-7 gap-1">
                    {category.items.map((emoji) => (
                      <button
                        key={emoji}
                        onClick={() => {
                          onAdd('emoji', emoji);
                          setIsEmojiDialogOpen(false);
                          setEmojiSearch('');
                        }}
                        className="text-2xl w-12 h-12 flex items-center justify-center hover:bg-primary/10 rounded-xl transition-all hover:scale-110"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              {filteredEmojiCategories.length === 0 && (
                <div className="flex flex-col items-center justify-center py-10 text-muted-foreground">
                  <p>No emojis found matching "{emojiSearch}"</p>
                </div>
              )}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>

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

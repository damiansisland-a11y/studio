
"use client";

import React, { useState, useMemo, useRef } from 'react';
import { BoardObject, BoardObjectType, BoardBackground } from '@/lib/types';
import { 
  Type, 
  Image as ImageIcon, 
  Smile, 
  Search,
  Pencil,
  MousePointer2,
  Upload,
  Link as LinkIcon,
  Cloud,
  Eraser,
  Palette,
  Sparkles,
  Snowflake,
  Loader2,
  Check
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
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Slider } from '@/components/ui/slider';
import { 
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger 
} from '@/components/ui/tooltip';
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { ToolType } from './SmartBoard';
import { generateBackground } from '@/ai/flows/generate-background-flow';
import { useToast } from '@/hooks/use-toast';

const EMOJI_DATA = [
  { 
    category: 'Smileys & Emotion', 
    items: [
      { char: '😀', keywords: 'smile happy grin' }, { char: '😃', keywords: 'smile happy big' },
      { char: '😄', keywords: 'smile happy joy' }, { char: '😁', keywords: 'grin beam' },
      { char: '😆', keywords: 'laugh squint' }, { char: '😅', keywords: 'sweat smile' },
      { char: '😂', keywords: 'joy tears laugh' }, { char: '🤣', keywords: 'rofl floor' },
      { char: '😊', keywords: 'blush smile' }, { char: '😇', keywords: 'halo angel' },
      { char: '🙂', keywords: 'slightly smile' }, { char: '😉', keywords: 'wink' },
      { char: '😍', keywords: 'heart eyes love' }, { char: '🥰', keywords: 'hearts smiling' },
      { char: '😘', keywords: 'kiss heart' }, { char: '😋', keywords: 'yum delicious' },
      { char: '😛', keywords: 'tongue' }, { char: '😜', keywords: 'wink tongue' },
      { char: '🧐', keywords: 'monocle' }, { char: '🤓', keywords: 'nerd glasses' },
      { char: '😎', keywords: 'cool sunglasses' }, { char: '🤩', keywords: 'star struck' },
      { char: '🥳', keywords: 'party' }, { char: '🤯', keywords: 'exploding head' },
      { char: '🤔', keywords: 'thinking' }, { char: '😴', keywords: 'sleep' },
      { char: '💩', keywords: 'poop' }, { char: '👻', keywords: 'ghost' },
      { char: '🤖', keywords: 'robot' }
    ] 
  },
  {
    category: 'Animals & Nature',
    items: [
      { char: '🐶', keywords: 'dog' }, { char: '🐱', keywords: 'cat' },
      { char: '🐭', keywords: 'mouse' }, { char: '🐹', keywords: 'hamster' },
      { char: '🐰', keywords: 'rabbit' }, { char: '🐻', keywords: 'bear' },
      { char: '🐼', keywords: 'panda' }, { char: '🐨', keywords: 'koala' },
      { char: '🐯', keywords: 'tiger' }, { char: '🦁', keywords: 'lion' },
      { char: '🐮', keywords: 'cow' }, { char: '🐷', keywords: 'pig' },
      { char: '🐸', keywords: 'frog' }, { char: '🐵', keywords: 'monkey' },
      { char: '🐧', keywords: 'penguin' }, { char: '🐦', keywords: 'bird' },
      { char: '🐢', keywords: 'turtle' }, { char: '🐍', keywords: 'snake' },
      { char: '🦖', keywords: 't-rex dino' }, { char: '🐋', keywords: 'whale' },
      { char: '🐬', keywords: 'dolphin' }, { char: '🐟', keywords: 'fish' },
      { char: '🐙', keywords: 'octopus' }, { char: '🦋', keywords: 'butterfly' },
      { char: '🐝', keywords: 'bee' }, { char: '🐞', keywords: 'ladybug' },
      { char: '🌵', keywords: 'cactus' }, { char: '🌲', keywords: 'evergreen' },
      { char: '🌴', keywords: 'palm' }, { char: '🌱', keywords: 'seedling' },
      { char: '🍀', keywords: 'clover' }, { char: '🍁', keywords: 'maple' },
      { char: '🍄', keywords: 'mushroom' }, { char: '🌍', keywords: 'earth' },
      { char: '🌕', keywords: 'moon' }, { char: '☀️', keywords: 'sun' },
      { char: '⭐', keywords: 'star' }, { char: '☁️', keywords: 'cloud' },
      { char: '🔥', keywords: 'fire' }, { char: '💧', keywords: 'water' }
    ]
  },
  { 
    category: 'Education & Office', 
    items: [
      { char: '📚', keywords: 'books library' }, { char: '📖', keywords: 'book open' },
      { char: '📓', keywords: 'notebook' }, { char: '📒', keywords: 'ledger' },
      { char: '📝', keywords: 'memo write' }, { char: '📅', keywords: 'calendar' },
      { char: '📊', keywords: 'bar chart' }, { char: '📋', keywords: 'clipboard' },
      { char: '📌', keywords: 'pushpin' }, { char: '📏', keywords: 'ruler' },
      { char: '📐', keywords: 'triangle' }, { char: '✂️', keywords: 'scissors' },
      { char: '🖊', keywords: 'pen' }, { char: '🖌', keywords: 'paintbrush' },
      { char: '🔍', keywords: 'magnifying' }, { char: '🔬', keywords: 'microscope' },
      { char: '🔭', keywords: 'telescope' }, { char: '💡', keywords: 'idea' },
      { char: '🎓', keywords: 'graduation' }, { char: '🏫', keywords: 'school' },
      { char: '🏛', keywords: 'museum' }, { char: '🧪', keywords: 'test tube' },
      { char: '🧬', keywords: 'dna' }, { char: '🧠', keywords: 'brain' },
      { char: '💻', keywords: 'laptop' }, { char: '⌨️', keyboard: 'keyboard' },
      { char: '鼠标', keywords: 'mouse' }, { char: '🎒', keywords: 'backpack' }
    ] 
  }
];

const BASIC_COLORS = [
  { name: 'Black', value: '#000000' },
  { name: 'Blue', value: '#2563eb' },
  { name: 'Red', value: '#dc2626' },
  { name: 'Green', value: '#16a34a' },
  { name: 'Yellow', value: '#facc15' },
  { name: 'Purple', value: '#9333ea' },
  { name: 'Orange', value: '#f97316' },
  { name: 'Pink', value: '#db2777' },
];

const BG_COLORS = [
  { name: 'White', value: '#ffffff' },
  { name: 'Cream', value: '#fffbeb' },
  { name: 'Mint', value: '#f0fdf4' },
  { name: 'Sky', value: '#f0f9ff' },
  { name: 'Lavender', value: '#faf5ff' },
  { name: 'Slate', value: '#f8fafc' },
];

interface ToolbarProps {
  onAdd: (type: BoardObjectType, content: string, extra?: Partial<BoardObject>) => void;
  activeTool: ToolType;
  onToolChange: (tool: ToolType) => void;
  penColor: string;
  onPenColorChange: (color: string) => void;
  penWidth: number;
  onPenWidthChange: (width: number) => void;
  selectedObject: BoardObject | null;
  onUpdateObject: (id: string, updates: Partial<BoardObject>) => void;
  onClearPen: () => void;
  onClearBoard: () => void;
  onUpdateBackground: (newBackground: BoardBackground) => void;
  onFreeze: () => void;
}

export default function Toolbar({ 
  onAdd, 
  activeTool,
  onToolChange,
  penColor,
  onPenColorChange,
  penWidth,
  onPenWidthChange,
  selectedObject,
  onUpdateObject,
  onClearPen,
  onClearBoard,
  onUpdateBackground,
  onFreeze
}: ToolbarProps) {
  const [imageUrl, setImageUrl] = useState('');
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [isImageDialogOpen, setIsImageDialogOpen] = useState(false);
  const [isEmojiDialogOpen, setIsEmojiDialogOpen] = useState(false);
  const [isBgDialogOpen, setIsBgDialogOpen] = useState(false);
  const [emojiSearch, setEmojiSearch] = useState('');
  
  const [imageSearchQuery, setImageSearchQuery] = useState('');
  const [imageSearchResults, setImageSearchResults] = useState<string[]>([]);
  const [isSearchingImage, setIsSearchingImage] = useState(false);
  
  const [bgSearchQuery, setBgSearchQuery] = useState('');
  const [bgSearchResults, setBgSearchResults] = useState<string[]>([]);
  const [isSearchingBg, setIsSearchingBg] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleImageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (imageUrl) {
      onAdd('image', imageUrl);
      setImageUrl('');
      setIsImageDialogOpen(false);
    }
  };

  const handleSearchImages = async (target: 'board' | 'bg') => {
    const query = target === 'board' ? imageSearchQuery : bgSearchQuery;
    if (!query.trim()) return;

    if (target === 'board') setIsSearchingImage(true);
    else setIsSearchingBg(true);

    try {
      const cleanTags = query.trim()
        .toLowerCase()
        .replace(/\b(a|an|the|of|in|on|with|some|showing|photo|of)\b/g, '')
        .trim()
        .replace(/\s+/g, ',');
        
      const results = Array.from({ length: 15 }, (_, i) => {
        const uniqueId = Math.floor(Math.random() * 10000000) + i;
        return `https://loremflickr.com/800/600/${cleanTags}?lock=${uniqueId}`;
      });
      
      if (target === 'board') setImageSearchResults(results);
      else setBgSearchResults(results);
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Search Failed",
        description: "Could not retrieve images.",
      });
    } finally {
      if (target === 'board') setIsSearchingImage(false);
      else setIsSearchingBg(false);
    }
  };

  const handleAiBgGenerate = async () => {
    if (!aiPrompt.trim()) return;

    setIsAiGenerating(true);
    try {
      const url = await generateBackground({ prompt: aiPrompt });
      onUpdateBackground({ type: 'image', value: url });
      setIsBgDialogOpen(false);
      setAiPrompt('');
      toast({
        title: "Background Updated",
        description: `Generated image for: ${aiPrompt}`,
      });
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Generation Failed",
        description: "Could not create background. Please try again.",
      });
    } finally {
      setIsAiGenerating(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, target: 'board' | 'bg') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        if (target === 'board') {
          onAdd('image', dataUrl);
          setIsImageDialogOpen(false);
        } else {
          onUpdateBackground({ type: 'image', value: dataUrl });
          setIsBgDialogOpen(false);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleColorSelect = (color: string) => {
    onPenColorChange(color);
    if (selectedObject && selectedObject.type === 'text') {
      onUpdateObject(selectedObject.id, { color });
    }
  };

  const filteredEmojiCategories = useMemo(() => {
    const searchLower = emojiSearch.trim().toLowerCase();
    if (!searchLower) return EMOJI_DATA;
    
    return EMOJI_DATA.map(category => {
      const filteredItems = category.items.filter(item => 
        item.char.includes(searchLower) || 
        item.keywords.toLowerCase().includes(searchLower)
      );
      return { ...category, items: filteredItems };
    }).filter(category => category.items.length > 0);
  }, [emojiSearch]);

  const toolButtonClass = "w-14 h-14 flex flex-col items-center justify-center rounded-xl transition-all shadow-sm border border-border";
  
  const showSettingsToolbar = activeTool === 'pen' || (selectedObject && selectedObject.type === 'text');

  return (
    <TooltipProvider delayDuration={200}>
      <div className="absolute left-6 top-1/2 -translate-y-1/2 flex flex-col gap-4 z-[10000] pointer-events-none">
        <div className="flex flex-col gap-3 bg-white/80 backdrop-blur-md p-3 rounded-2xl shadow-xl border border-white/20 w-[80px] pointer-events-auto">
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={() => onToolChange('select')}
                className={cn(
                  toolButtonClass, 
                  activeTool === 'select' ? "bg-primary text-white" : "bg-white text-primary hover:bg-primary/10"
                )}
              >
                <MousePointer2 className="w-6 h-6 mb-0.5" />
                <span className="text-[10px] font-bold uppercase">Select</span>
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">Universal Select Tool</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={() => onToolChange('pen')}
                className={cn(
                  toolButtonClass, 
                  activeTool === 'pen' ? "bg-primary text-white" : "bg-white text-primary hover:bg-primary/10"
                )}
              >
                <Pencil className="w-6 h-6 mb-0.5" />
                <span className="text-[10px] font-bold uppercase">Pen</span>
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">Whiteboard Pen Layer</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={() => {
                  onAdd('text', '');
                  onToolChange('text');
                }}
                className={cn(
                  toolButtonClass, 
                  activeTool === 'text' ? "bg-primary text-white" : "bg-white text-primary hover:bg-primary/10"
                )}
              >
                <Type className="w-6 h-6 mb-0.5" />
                <span className="text-[10px] font-bold uppercase">Text</span>
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">Text Layer</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={() => {
                  setIsEmojiDialogOpen(true);
                  onToolChange('emoji');
                }}
                className={cn(
                  toolButtonClass, 
                  activeTool === 'emoji' ? "bg-primary text-white" : "bg-white text-primary hover:bg-primary/10"
                )}
              >
                <Smile className="w-6 h-6 mb-0.5" />
                <span className="text-[10px] font-bold uppercase">Emoji</span>
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">Emoji Library</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={() => {
                  setIsImageDialogOpen(true);
                  onToolChange('image');
                }}
                className={cn(
                  toolButtonClass, 
                  activeTool === 'image' ? "bg-primary text-white" : "bg-white text-primary hover:bg-primary/10"
                )}
              >
                <ImageIcon className="w-6 h-6 mb-0.5" />
                <span className="text-[10px] font-bold uppercase">Image</span>
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">Image Layer</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={() => {
                  setIsBgDialogOpen(true);
                  onToolChange('background');
                }}
                className={cn(
                  toolButtonClass, 
                  activeTool === 'background' ? "bg-primary text-white" : "bg-white text-primary hover:bg-primary/10"
                )}
              >
                <Palette className="w-6 h-6 mb-0.5" />
                <span className="text-[10px] font-bold uppercase">Background</span>
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">Background Management</TooltipContent>
          </Tooltip>
        </div>

        {showSettingsToolbar && (
          <div className="w-[160px] bg-white/80 backdrop-blur-md p-3 rounded-2xl shadow-xl border border-white/20 animate-in slide-in-from-top-4 duration-300 pointer-events-auto">
            <div className="space-y-3">
              {activeTool === 'pen' && (
                <div className="space-y-3">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase">Thickness</p>
                    <Slider
                      value={[penWidth]}
                      min={1}
                      max={20}
                      step={1}
                      onValueChange={(v) => onPenWidthChange(v[0])}
                      className="w-full"
                    />
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full h-8 gap-2 text-[10px] font-bold uppercase text-destructive hover:text-destructive hover:bg-destructive/10"
                    onClick={onClearPen}
                  >
                    <Eraser className="w-3 h-3" />
                    Clear Ink
                  </Button>
                </div>
              )}
              
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-muted-foreground uppercase">
                  {selectedObject?.type === 'text' ? 'Text Color' : 'Color'}
                </p>
                <div className="grid grid-cols-4 gap-1">
                  {BASIC_COLORS.map((color) => (
                    <button
                      key={color.value}
                      onClick={() => handleColorSelect(color.value)}
                      className={cn(
                        "w-6 h-6 rounded-full border border-border shadow-inner transition-all hover:scale-110",
                        ((selectedObject?.type === 'text' ? selectedObject.color : penColor) === color.value) ? "ring-2 ring-primary ring-offset-2 scale-110" : ""
                      )}
                      style={{ backgroundColor: color.value }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <Dialog open={isEmojiDialogOpen} onOpenChange={setIsEmojiDialogOpen}>
        <DialogContent className="sm:max-w-xl p-0 overflow-hidden z-[20000]">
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
                placeholder="Search hundreds of emojis..." 
                className="pl-10 h-11"
                value={emojiSearch}
                onChange={(e) => setEmojiSearch(e.target.value)}
              />
            </div>
          </div>
          <ScrollArea className="h-[450px]">
            <div className="p-4 space-y-8">
              {filteredEmojiCategories.map((category) => (
                <div key={category.category}>
                  <h4 className="text-xs font-black text-muted-foreground uppercase tracking-widest mb-4 flex items-center gap-2">
                    <span className="w-8 h-px bg-border"></span>
                    {category.category}
                  </h4>
                  <div className="grid grid-cols-8 sm:grid-cols-10 gap-2">
                    {category.items.map((item) => (
                      <button
                        key={item.char}
                        onClick={() => {
                          onAdd('emoji', item.char);
                          setIsEmojiDialogOpen(false);
                          setEmojiSearch('');
                        }}
                        className="text-3xl w-12 h-12 flex items-center justify-center hover:bg-primary/10 hover:scale-110 active:scale-95 transition-all rounded-xl"
                        title={item.keywords}
                      >
                        {item.char}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>

      <Dialog open={isImageDialogOpen} onOpenChange={setIsImageDialogOpen}>
        <DialogContent className="sm:max-w-4xl z-[20000] p-6 overflow-hidden max-h-[90vh]">
          <DialogHeader className="mb-4">
            <DialogTitle className="flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-primary" />
              Insert Image
            </DialogTitle>
          </DialogHeader>
          <Tabs defaultValue="search" className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-6">
              <TabsTrigger value="search" className="flex items-center gap-2"><Search className="w-4 h-4" /> Search</TabsTrigger>
              <TabsTrigger value="url" className="flex items-center gap-2"><LinkIcon className="w-4 h-4" /> URL</TabsTrigger>
              <TabsTrigger value="file" className="flex items-center gap-2"><Upload className="w-4 h-4" /> File</TabsTrigger>
            </TabsList>
            
            <TabsContent value="search" className="space-y-6 w-full">
              <div className="flex items-center gap-2 w-full">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input 
                    placeholder="Search for images..." 
                    value={imageSearchQuery}
                    onChange={(e) => setImageSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearchImages('board')}
                    className="pl-10 w-full h-12"
                  />
                </div>
                <Button onClick={() => handleSearchImages('board')} disabled={isSearchingImage} className="h-12 px-6">
                  {isSearchingImage ? <Loader2 className="w-4 h-4 animate-spin" /> : "Search"}
                </Button>
              </div>
              
              <div className="w-full relative overflow-hidden">
                {imageSearchResults.length > 0 ? (
                  <ScrollArea className="w-full border rounded-2xl bg-muted/5 h-[320px]">
                    <div className="flex p-4 gap-4" style={{ width: 'max-content', minWidth: '100%' }}>
                      {imageSearchResults.map((url, i) => (
                        <div key={i} className="w-[320px] h-[240px] shrink-0">
                          <button 
                            onClick={() => {
                              onAdd('image', url);
                              setIsImageDialogOpen(false);
                              setImageSearchResults([]);
                              setImageSearchQuery('');
                            }}
                            className="relative w-full h-full rounded-2xl overflow-hidden border-2 border-transparent hover:border-primary transition-all group shadow-lg bg-white"
                          >
                            <img 
                              src={url} 
                              alt="Search result" 
                              className="w-full h-full object-cover transition-transform group-hover:scale-105" 
                              loading="lazy"
                            />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                              <Check className="text-white w-12 h-12" />
                            </div>
                          </button>
                        </div>
                      ))}
                    </div>
                    <ScrollBar orientation="horizontal" />
                  </ScrollArea>
                ) : (
                  <div className="flex flex-col items-center justify-center h-[320px] text-muted-foreground w-full border rounded-2xl bg-muted/5">
                    {isSearchingImage ? (
                      <Loader2 className="w-12 h-12 animate-spin opacity-20" />
                    ) : (
                      <>
                        <ImageIcon className="w-16 h-16 mb-4 opacity-10" />
                        <p className="text-base font-medium">Enter keywords and search</p>
                      </>
                    )}
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="url" className="mt-4">
              <form onSubmit={handleImageSubmit} className="space-y-4">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">Image URL</p>
                  <Input 
                    placeholder="Paste image URL here (https://...)" 
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    className="h-12"
                  />
                </div>
                <Button type="submit" className="w-full h-12 text-lg" disabled={!imageUrl}>Add to Board</Button>
              </form>
            </TabsContent>

            <TabsContent value="file" className="mt-4">
              <div className="space-y-4 flex flex-col items-center justify-center p-12 border-4 border-dashed rounded-2xl bg-muted/5 hover:bg-muted/10 transition-colors border-muted">
                <Upload className="w-12 h-12 text-muted-foreground mb-2" />
                <p className="text-sm font-medium text-muted-foreground text-center">Select an image from your computer to upload to the board</p>
                <input type="file" ref={fileInputRef} onChange={(e) => handleFileChange(e, 'board')} accept="image/*" className="hidden" />
                <Button onClick={() => fileInputRef.current?.click()} className="w-full h-12 mt-2">Browse Files</Button>
              </div>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>

      <Dialog open={isBgDialogOpen} onOpenChange={setIsBgDialogOpen}>
        <DialogContent className="sm:max-w-4xl z-[20000] p-0 overflow-hidden max-h-[90vh]">
          <DialogHeader className="p-6 pb-2">
            <DialogTitle className="flex items-center gap-2 text-xl">
              <Palette className="w-6 h-6 text-primary" />
              Board Background
            </DialogTitle>
          </DialogHeader>
          <ScrollArea className="max-h-[80vh] w-full">
            <div className="p-6 pt-2 space-y-8">
              <div className="space-y-3">
                <h4 className="text-sm font-bold flex items-center gap-2 text-muted-foreground uppercase tracking-wider">
                  <Snowflake className="w-4 h-4 text-primary" />
                  Smart Management
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <Button 
                    onClick={() => {
                      onFreeze();
                      setIsBgDialogOpen(false);
                    }} 
                    variant="outline" 
                    className="justify-start gap-4 h-16 rounded-2xl hover:bg-primary/5 transition-all group"
                  >
                    <Snowflake className="w-6 h-6 text-primary group-hover:scale-110 transition-transform" />
                    <div className="text-left">
                      <p className="font-bold text-sm">Freeze Content</p>
                      <p className="text-[10px] text-muted-foreground line-clamp-1">Bake all objects into background</p>
                    </div>
                  </Button>
                  <Button 
                    onClick={() => {
                      onClearBoard();
                      setIsBgDialogOpen(false);
                    }} 
                    variant="outline" 
                    className="justify-start gap-4 h-16 rounded-2xl hover:bg-destructive/5 transition-all group"
                  >
                    <Eraser className="w-6 h-6 text-destructive group-hover:scale-110 transition-transform" />
                    <div className="text-left">
                      <p className="font-bold text-sm">Clear Board</p>
                      <p className="text-[10px] text-muted-foreground line-clamp-1">Remove all objects and drawings</p>
                    </div>
                  </Button>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="text-sm font-bold flex items-center gap-2 text-muted-foreground uppercase tracking-wider">
                  <Search className="w-4 h-4 text-primary" />
                  Search Backgrounds
                </h4>
                <div className="flex items-center gap-2 w-full">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input 
                      placeholder="e.g., mountains, stars, patterns..." 
                      value={bgSearchQuery}
                      onChange={(e) => setBgSearchQuery(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSearchImages('bg')}
                      className="pl-10 w-full h-12"
                    />
                  </div>
                  <Button onClick={() => handleSearchImages('bg')} disabled={isSearchingBg} className="h-12 px-6 shrink-0">
                    {isSearchingBg ? <Loader2 className="w-4 h-4 animate-spin" /> : "Search"}
                  </Button>
                </div>
                
                <div className="w-full relative overflow-hidden">
                  {bgSearchResults.length > 0 ? (
                    <ScrollArea className="w-full border rounded-2xl bg-muted/5 h-[260px]">
                      <div className="flex p-4 gap-4" style={{ width: 'max-content', minWidth: '100%' }}>
                        {bgSearchResults.map((url, i) => (
                          <div key={i} className="w-[240px] h-[180px] shrink-0">
                            <button 
                              onClick={() => {
                                onUpdateBackground({ type: 'image', value: url });
                                setIsBgDialogOpen(false);
                                setBgSearchResults([]);
                                setBgSearchQuery('');
                              }}
                              className="relative w-full h-full rounded-2xl overflow-hidden border-2 border-transparent hover:border-primary transition-all group shadow-md bg-white"
                            >
                              <img 
                                src={url} 
                                alt="Search result" 
                                className="w-full h-full object-cover transition-transform group-hover:scale-105" 
                                loading="lazy"
                              />
                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                <Check className="text-white w-10 h-10" />
                              </div>
                            </button>
                          </div>
                        ))}
                      </div>
                      <ScrollBar orientation="horizontal" />
                    </ScrollArea>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-[260px] text-muted-foreground w-full border rounded-2xl bg-muted/5">
                      <Search className="w-12 h-12 mb-3 opacity-10" />
                      <p className="text-sm">Find the perfect background for your lesson</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="text-sm font-bold flex items-center gap-2 text-muted-foreground uppercase tracking-wider">
                  <Sparkles className="w-4 h-4 text-primary" />
                  AI Prompt Generation
                </h4>
                <div className="flex gap-2">
                  <Input 
                    placeholder="Describe your perfect background scene..." 
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    disabled={isAiGenerating}
                    className="flex-1 h-12"
                  />
                  <Button 
                    onClick={handleAiBgGenerate} 
                    disabled={isAiGenerating || !aiPrompt.trim()}
                    className="h-12 px-6"
                  >
                    {isAiGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                  </Button>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="text-sm font-bold flex items-center gap-2 text-muted-foreground uppercase tracking-wider">
                  <Palette className="w-4 h-4 text-primary" />
                  Classic Colors
                </h4>
                <div className="grid grid-cols-6 gap-4">
                  {BG_COLORS.map((color) => (
                    <button
                      key={color.value}
                      onClick={() => {
                        onUpdateBackground({ type: 'color', value: color.value });
                        setIsBgDialogOpen(false);
                      }}
                      className="w-full aspect-square rounded-2xl border border-border shadow-sm hover:scale-110 transition-transform ring-offset-2 hover:ring-2 hover:ring-primary"
                      style={{ backgroundColor: color.value }}
                      title={color.name}
                    />
                  ))}
                </div>
              </div>

              <div className="pt-4">
                <Button 
                  variant="ghost" 
                  className="w-full h-12 text-destructive hover:text-destructive hover:bg-destructive/10 rounded-xl"
                  onClick={() => {
                    onUpdateBackground({ type: 'none', value: '' });
                    setIsBgDialogOpen(false);
                  }}
                >
                  Reset Background
                </Button>
              </div>
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  );
}

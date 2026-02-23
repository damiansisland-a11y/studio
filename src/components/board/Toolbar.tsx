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

// Enhanced Emoji Data with searchable keywords
const EMOJI_DATA = [
  { 
    category: 'Smilies', 
    items: [
      { char: '😀', keywords: 'smile happy grin' }, { char: '😃', keywords: 'smile happy big' },
      { char: '😄', keywords: 'smile happy joy' }, { char: '😁', keywords: 'grin beam' },
      { char: '😆', keywords: 'laugh squint' }, { char: '😅', keywords: 'sweat smile' },
      { char: '😂', keywords: 'joy tears laugh' }, { char: '🤣', keywords: 'rofl floor' },
      { char: '😊', keywords: 'blush smile' }, { char: '😇', keywords: 'halo angel' },
      { char: '🙂', keywords: 'slightly smile' }, { char: '🙃', keywords: 'upside down' },
      { char: '😉', keywords: 'wink' }, { char: '😌', keywords: 'relieved' },
      { char: '😍', keywords: 'heart eyes love' }, { char: '🥰', keywords: 'hearts smiling' },
      { char: '😘', keywords: 'kiss heart' }, { char: '😋', keywords: 'yum delicious' },
      { char: '😛', keywords: 'tongue' }, { char: '😜', keywords: 'wink tongue' },
      { char: '🤪', keywords: 'zany' }, { char: '🤨', keywords: 'raised eyebrow' },
      { char: '🧐', keywords: 'monocle' }, { char: '🤓', keywords: 'nerd glasses' },
      { char: '😎', keywords: 'cool sunglasses' }, { char: '🤩', keywords: 'star struck' },
      { char: '🥳', keywords: 'party' }, { char: '😏', keywords: 'smirk' },
      { char: '😒', keywords: 'unamused' }, { char: '😞', keywords: 'disappointed' },
      { char: '😔', keywords: 'pensive' }, { char: '😟', keywords: 'worried' },
      { char: '😕', keywords: 'confused' }, { char: '🙁', keywords: 'slightly frown' },
      { char: '☹️', keywords: 'frown' }, { char: '😣', keywords: 'persevere' },
      { char: '😖', keywords: 'confounded' }, { char: '😫', keywords: 'tired' },
      { char: '😩', keywords: 'weary' }, { char: '🥺', keywords: 'pleading' },
      { char: '😢', keywords: 'cry sad' }, { char: '😭', keywords: 'sob loud' },
      { char: '😤', keywords: 'triumph steam' }, { char: '😠', keywords: 'angry' },
      { char: '😡', keywords: 'pout red' }, { char: '🤬', keywords: 'symbols mouth' },
      { char: '🤯', keywords: 'exploding head' }, { char: '😳', keywords: 'flushed' },
      { char: '🥵', keywords: 'hot heat' }, { char: '🥶', keywords: 'cold ice' },
      { char: '😱', keywords: 'fear scream' }, { char: '😨', keywords: 'fear' },
      { char: '😰', keywords: 'anxious sweat' }, { char: '😥', keywords: 'sad sweat' },
      { char: '😓', keywords: 'cold sweat' }, { char: '🤗', keywords: 'hugging' },
      { char: '🤔', keywords: 'thinking' }, { char: '🤭', keywords: 'hand mouth' },
      { char: '🤫', keywords: 'shushing' }, { char: '🤥', keywords: 'lying' },
      { char: '😶', keywords: 'no mouth' }, { char: '😐', keywords: 'neutral' },
      { char: '😑', keywords: 'expressionless' }, { char: '😬', keywords: 'grimace' },
      { char: '🙄', keywords: 'eye roll' }, { char: '😯', keywords: 'hushed' },
      { char: '😦', keywords: 'frown mouth' }, { char: '😧', keywords: 'anguished' },
      { char: '😮', keywords: 'open mouth' }, { char: '😲', keywords: 'astonished' },
      { char: '🥱', keywords: 'yawn' }, { char: '😴', keywords: 'sleep' },
      { char: '🤤', keywords: 'drool' }, { char: '😪', keywords: 'sleepy' },
      { char: '😵', keywords: 'dizzy' }, { char: '🤐', keywords: 'zipper' },
      { char: '🥴', keywords: 'woozy' }, { char: '🤢', keywords: 'nauseated' },
      { char: '🤮', keywords: 'vomit' }, { char: '🤧', keywords: 'sneeze' },
      { char: '😷', keywords: 'mask' }, { char: '🤒', keywords: 'thermometer' },
      { char: '🤕', keywords: 'bandage' }, { char: '🤑', keywords: 'money' },
      { char: '🤠', keywords: 'cowboy' }, { char: '😈', keywords: 'smiling devil' },
      { char: '👿', keywords: 'angry devil' }, { char: '👹', keywords: 'ogre' },
      { char: '👺', keywords: 'goblin' }, { char: '🤡', keywords: 'clown' },
      { char: '💩', keywords: 'poop' }, { char: '👻', keywords: 'ghost' },
      { char: '💀', keywords: 'skull' }, { char: '👽', keywords: 'alien' },
      { char: '👾', keywords: 'alien monster' }, { char: '🤖', keywords: 'robot' },
      { char: '🎃', keywords: 'pumpkin jack' }
    ] 
  },
  { 
    category: 'Gestures', 
    items: [
      { char: '👋', keywords: 'wave hand' }, { char: '🤚', keywords: 'raised back' },
      { char: '🖐', keywords: 'hand splayed' }, { char: '✋', keywords: 'raised hand' },
      { char: '🖖', keywords: 'vulcan' }, { char: '👌', keywords: 'ok' },
      { char: '🤏', keywords: 'pinching' }, { char: '✌️', keywords: 'victory peace' },
      { char: '🤞', keywords: 'fingers crossed' }, { char: '🤟', keywords: 'love-you gesture' },
      { char: '🤘', keywords: 'horns' }, { char: '🤙', keywords: 'call me' },
      { char: '👈', keywords: 'point left' }, { char: '👉', keywords: 'point right' },
      { char: '👆', keywords: 'point up' }, { char: '🖕', keywords: 'middle finger' },
      { char: '👇', keywords: 'point down' }, { char: '☝️', keywords: 'index up' },
      { char: '👍', keywords: 'thumbs up' }, { char: '👎', keywords: 'thumbs down' },
      { char: '✊', keywords: 'fist' }, { char: '👊', keywords: 'punching' },
      { char: '🤛', keywords: 'left fist' }, { char: '🤜', keywords: 'right fist' },
      { char: '👏', keywords: 'clapping' }, { char: '🙌', keywords: 'raising hands' },
      { char: '👐', keywords: 'open hands' }, { char: '🤲', keywords: 'palms up' },
      { char: '🤝', keywords: 'handshake' }, { char: '🙏', keywords: 'pray please' },
      { char: '✍️', keywords: 'writing' }, { char: '💅', keywords: 'nail polish' },
      { char: '🤳', keywords: 'selfie' }, { char: '💪', keywords: 'biceps flex' },
      { char: '🧠', keywords: 'brain' }, { char: '👀', keywords: 'eyes' },
      { char: '👁', keywords: 'eye' }, { char: '👅', keywords: 'tongue' },
      { char: '👄', keywords: 'mouth' }
    ] 
  },
  { 
    category: 'Nature', 
    items: [
      { char: '🐶', keywords: 'dog puppy' }, { char: '🐱', keywords: 'cat kitty' },
      { char: '🐭', keywords: 'mouse' }, { char: '🐹', keywords: 'hamster' },
      { char: '🐰', keywords: 'rabbit bunny' }, { char: '🦊', keywords: 'fox' },
      { char: '🐻', keywords: 'bear' }, { char: '🐼', keywords: 'panda' },
      { char: '🐨', keywords: 'koala' }, { char: '🐯', keywords: 'tiger' },
      { char: '🦁', keywords: 'lion' }, { char: '🐮', keywords: 'cow' },
      { char: '🐷', keywords: 'pig' }, { char: '🐸', keywords: 'frog' },
      { char: '🐵', keywords: 'monkey' }, { char: '🐒', keywords: 'monkey' },
      { char: '🐔', keywords: 'chicken' }, { char: '🐧', keywords: 'penguin' },
      { char: '🐦', keywords: 'bird' }, { char: '🐤', keywords: 'chick' },
      { char: '🦆', keywords: 'duck' }, { char: '🦅', keywords: 'eagle' },
      { char: ' owls', keywords: 'owl' }, { char: '🦇', keywords: 'bat' },
      { char: '🐺', keywords: 'wolf' }, { char: '🐗', keywords: 'boar' },
      { char: '🐴', keywords: 'horse' }, { char: '🦄', keywords: 'unicorn' },
      { char: '🐝', keywords: 'bee' }, { char: '🐛', keywords: 'bug' },
      { char: '🦋', keywords: 'butterfly' }, { char: '🐌', keywords: 'snail' },
      { char: '🐞', keywords: 'ladybug' }, { char: '🐜', keywords: 'ant' },
      { char: '🐢', keywords: 'turtle' }, { char: '🐍', keywords: 'snake' },
      { char: '🦖', keywords: 't-rex dinosaur' }, { char: '🐙', keywords: 'octopus' },
      { char: '🐋', keywords: 'whale' }, { char: '🐬', keywords: 'dolphin' },
      { char: '🐟', keywords: 'fish' }, { char: '🌵', keywords: 'cactus' },
      { char: '🎄', keywords: 'christmas tree' }, { char: '🌲', keywords: 'evergreen' },
      { char: '🌳', keywords: 'deciduous' }, { char: '🌴', keywords: 'palm' },
      { char: '🌱', keywords: 'seedling' }, { char: '🌿', keywords: 'herb' },
      { char: '🍀', keywords: 'clover' }, { char: '🍁', keywords: 'maple' },
      { char: '🍄', keywords: 'mushroom' }, { char: '🌾', keywords: 'rice' },
      { char: '💐', keywords: 'bouquet' }, { char: '🌷', keywords: 'tulip' },
      { char: '🌹', keywords: 'rose' }, { char: '🌸', keywords: 'cherry' },
      { char: '🌻', keywords: 'sunflower' }, { char: '🌞', keywords: 'sun' },
      { char: '🌝', keywords: 'moon' }, { char: '🌎', keywords: 'earth' },
      { char: '🪐', keywords: 'saturn' }, { char: '💫', keywords: 'dizzy' },
      { char: '⭐️', keywords: 'star' }, { char: '✨', keywords: 'sparkles' },
      { char: '🔥', keywords: 'fire' }, { char: '🌪', keywords: 'tornado' },
      { char: '🌈', keywords: 'rainbow' }, { char: '☁️', keywords: 'cloud' },
      { char: '❄️', keywords: 'snowflake' }, { char: '🌊', keywords: 'wave' }
    ] 
  },
  { 
    category: 'Food', 
    items: [
      { char: '🍏', keywords: 'apple green' }, { char: '🍎', keywords: 'apple red' },
      { char: '🍐', keywords: 'pear' }, { char: '🍊', keywords: 'tangerine orange' },
      { char: '🍋', keywords: 'lemon' }, { char: '🍌', keywords: 'banana' },
      { char: '🍉', keywords: 'watermelon' }, { char: '🍇', keywords: 'grapes' },
      { char: '🍓', keywords: 'strawberry' }, { char: '🍒', keywords: 'cherries' },
      { char: '🍑', keywords: 'peach' }, { char: '🍍', keywords: 'pineapple' },
      { char: '🥥', keywords: 'coconut' }, { char: '🥝', keywords: 'kiwi' },
      { char: '🍅', keywords: 'tomato' }, { char: '🍆', keywords: 'eggplant' },
      { char: '🥑', keywords: 'avocado' }, { char: '🥦', keywords: 'broccoli' },
      { char: '🌶', keywords: 'chili' }, { char: '🌽', keywords: 'corn' },
      { char: '🥕', keywords: 'carrot' }, { char: '🥯', keywords: 'bagel' },
      { char: '🍞', keywords: 'bread' }, { char: '🧀', keywords: 'cheese' },
      { char: '🍳', keywords: 'egg' }, { char: '🥓', keywords: 'bacon' },
      { char: '🍔', keywords: 'hamburger' }, { char: '🍟', keywords: 'fries' },
      { char: '🍕', keywords: 'pizza' }, { char: '🌮', keywords: 'taco' },
      { char: '🍱', keywords: 'bento' }, { char: '🍰', keywords: 'cake' },
      { char: '🍭', keywords: 'lollipop' }, { char: '🍫', keywords: 'chocolate' },
      { char: '🍿', keywords: 'popcorn' }, { char: '🍩', keywords: 'donut' },
      { char: '🍪', keywords: 'cookie' }, { char: '☕️', keywords: 'coffee' },
      { char: '🥛', keywords: 'milk' }, { char: '🍷', keywords: 'wine' }
    ] 
  },
  { 
    category: 'Education', 
    items: [
      { char: '📚', keywords: 'books library' }, { char: '📖', keywords: 'book open' },
      { char: '📓', keywords: 'notebook' }, { char: '📒', keywords: 'ledger' },
      { char: '📃', keywords: 'page curl' }, { char: '📜', keywords: 'scroll' },
      { char: '📄', keywords: 'page' }, { char: '📝', keywords: 'memo' },
      { char: '📁', keywords: 'folder' }, { char: '📂', keywords: 'folder open' },
      { char: '📅', keywords: 'calendar' }, { char: '📆', keywords: 'calendar tear' },
      { char: '📈', keywords: 'chart up' }, { char: '📉', keywords: 'chart down' },
      { char: '📊', keywords: 'bar chart' }, { char: '📋', keywords: 'clipboard' },
      { char: '📌', keywords: 'pushpin' }, { char: '📍', keywords: 'round pin' },
      { char: '📎', keywords: 'paperclip' }, { char: '📏', keywords: 'ruler' },
      { char: '📐', keywords: 'triangle ruler' }, { char: '✂️', keywords: 'scissors' },
      { char: '🖊', keywords: 'pen' }, { char: '🖋', keywords: 'fountain pen' },
      { char: '✒️', keywords: 'black nib' }, { char: '🖌', keywords: 'paintbrush' },
      { char: '🖍', keywords: 'crayon' }, { char: '🔍', keywords: 'magnifying glass' },
      { char: '🔬', keywords: 'microscope' }, { char: '🔭', keywords: 'telescope' },
      { char: '📡', keywords: 'satellite' }, { char: '💡', keywords: 'light bulb idea' },
      { char: '🎓', keywords: 'graduation cap' }, { char: '🏫', keywords: 'school' },
      { char: '🏛', keywords: 'classical building' }, { char: '🧪', keywords: 'test tube chemistry' },
      { char: '🧬', keywords: 'dna' }, { char: '🧠', keywords: 'brain' },
      { char: '💻', keywords: 'laptop' }, { char: '🖥', keywords: 'desktop' },
      { char: '🖨', keywords: 'printer' }, { char: '⌨️', keywords: 'keyboard' },
      { char: '🖱', keywords: 'computer mouse' }
    ] 
  },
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
    const searchLower = emojiSearch.trim().toLowerCase();
    if (!searchLower) return EMOJI_DATA;
    
    return EMOJI_DATA.map(category => {
      // Check if the search term matches the category name
      const categoryMatch = category.category.toLowerCase().includes(searchLower);
      
      // Filter items based on character or keywords
      const filteredItems = category.items.filter(item => 
        categoryMatch || 
        item.char.includes(searchLower) || 
        item.keywords.toLowerCase().includes(searchLower)
      );

      return {
        ...category,
        items: filteredItems
      };
    }).filter(category => category.items.length > 0);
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
                placeholder="Search emojis (e.g. smile, apple, book)..." 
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
                    {category.items.map((item) => (
                      <button
                        key={item.char}
                        onClick={() => {
                          onAdd('emoji', item.char);
                          setIsEmojiDialogOpen(false);
                          setEmojiSearch('');
                        }}
                        className="text-2xl w-12 h-12 flex items-center justify-center hover:bg-primary/10 rounded-xl transition-all hover:scale-110"
                        title={item.keywords}
                      >
                        {item.char}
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
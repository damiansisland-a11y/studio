"use client";

import React, { useState, useMemo, useRef } from 'react';
import { BoardObject, BoardObjectType } from '@/lib/types';
import { 
  Type, 
  Image as ImageIcon, 
  Smile, 
  Search,
  Pencil,
  MousePointer2,
  Upload,
  Link as LinkIcon,
  Cloud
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

interface ToolbarProps {
  onAdd: (type: BoardObjectType, content: string) => void;
  activeTool: ToolType;
  onToolChange: (tool: ToolType) => void;
  penColor: string;
  onPenColorChange: (color: string) => void;
  penWidth: number;
  onPenWidthChange: (width: number) => void;
  selectedObject: BoardObject | null;
  onUpdateObject: (id: string, updates: Partial<BoardObject>) => void;
}

const EMOJI_DATA = [
  { 
    category: 'Smileys & Emotion', 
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
      { char: '🎃', keywords: 'pumpkin jack' }, { char: '😺', keywords: 'cat smile' },
      { char: '😸', keywords: 'cat grin' }, { char: '😻', keywords: 'cat heart' }
    ] 
  },
  {
    category: 'Animals & Nature',
    items: [
      { char: '🐶', keywords: 'dog' }, { char: '🐱', keywords: 'cat' },
      { char: '🐭', keywords: 'mouse' }, { char: '🐹', keywords: 'hamster' },
      { char: '🐰', keywords: 'rabbit' }, { char: '🦊', keywords: 'fox' },
      { char: '🐻', keywords: 'bear' }, { char: '🐼', keywords: 'panda' },
      { char: '🐨', keywords: 'koala' }, { char: '🐯', keywords: 'tiger' },
      { char: '🦁', keywords: 'lion' }, { char: '🐮', keywords: 'cow' },
      { char: '🐷', keywords: 'pig' }, { char: '🐸', keywords: 'frog' },
      { char: '🐵', keywords: 'monkey' }, { char: '🐔', keywords: 'chicken' },
      { char: '🐧', keywords: 'penguin' }, { char: '🐦', keywords: 'bird' },
      { char: '🐤', keywords: 'chick' }, { char: '🦆', keywords: 'duck' },
      { char: '🦅', keywords: 'eagle' }, { char: '🦉', keywords: 'owl' },
      { char: '🦇', keywords: 'bat' }, { char: '🐺', keywords: 'wolf' },
      { char: '🐗', keywords: 'boar' }, { char: '🐴', keywords: 'horse' },
      { char: '🦄', keywords: 'unicorn' }, { char: '🐝', keywords: 'bee insect' },
      { char: '🐛', keywords: 'bug caterpillar' }, { char: '🦋', keywords: 'butterfly' },
      { char: '🐌', keywords: 'snail' }, { char: '🐞', keywords: 'ladybug' },
      { char: '🐜', keywords: 'ant' }, { char: '🦗', keywords: 'cricket' },
      { char: '🕷', keywords: 'spider' }, { char: '🕸', keywords: 'web' },
      { char: '🦂', keywords: 'scorpion' }, { char: '🦟', keywords: 'mosquito' },
      { char: '🐢', keywords: 'turtle' }, { char: '🐍', keywords: 'snake' },
      { char: '🦎', keywords: 'lizard' }, { char: '🦖', keywords: 't-rex dino' },
      { char: '🦕', keywords: 'sauropod dino' }, { char: '🐙', keywords: 'octopus' },
      { char: '🦑', keywords: 'squid' }, { char: '🦐', keywords: 'shrimp' },
      { char: '🦞', keywords: 'lobster' }, { char: '🦀', keywords: 'crab' },
      { char: '🐡', keywords: 'blowfish' }, { char: '🐠', keywords: 'tropical fish' },
      { char: '🐟', keywords: 'fish' }, { char: '🐬', keywords: 'dolphin' },
      { char: '🐳', keywords: 'whale' }, { char: '🐋', keywords: 'whale' },
      { char: '🦈', keywords: 'shark' }, { char: '🐊', keywords: 'crocodile' },
      { char: '🐅', keywords: 'tiger' }, { char: '🐆', keywords: 'leopard' },
      { char: '🦓', keywords: 'zebra' }, { char: '🦍', keywords: 'gorilla' },
      { char: '🐘', keywords: 'elephant' }, { char: '🦏', keywords: 'rhino' },
      { char: '🐪', keywords: 'camel' }, { char: '🦒', keywords: 'giraffe' },
      { char: '🦘', keywords: 'kangaroo' }, { char: '🐃', keywords: 'water buffalo' },
      { char: '🐄', keywords: 'cow' }, { char: '🐎', keywords: 'horse' },
      { char: '🐖', keywords: 'pig' }, { char: '🐏', keywords: 'ram' },
      { char: '🐑', keywords: 'sheep' }, { char: '🐐', keywords: 'goat' },
      { char: '🦌', keywords: 'deer' }, { char: '🐕', keywords: 'dog' },
      { char: '🐩', keywords: 'poodle' }, { char: '🐈', keywords: 'cat' },
      { char: '🐓', keywords: 'rooster' }, { char: '🦃', keywords: 'turkey' },
      { char: '🕊', keywords: 'dove' }, { char: '🐇', keywords: 'rabbit' },
      { char: '🐁', keywords: 'mouse' }, { char: '🐀', keywords: 'rat' },
      { char: '🐿', keywords: 'chipmunk' }, { char: '🦔', keywords: 'hedgehog' },
      { char: '🐾', keywords: 'paw' }, { char: '🐉', keywords: 'dragon' },
      { char: '🌵', keywords: 'cactus' }, { char: '🎄', keywords: 'christmas tree' },
      { char: '🌲', keywords: 'evergreen' }, { char: '🌳', keywords: 'deciduous' },
      { char: '🌴', keywords: 'palm' }, { char: '🌱', keywords: 'seedling' },
      { char: '🌿', keywords: 'herb' }, { char: '☘️', keywords: 'shamrock' },
      { char: '🍀', keywords: 'clover' }, { char: '🎍', keywords: 'bamboo' },
      { char: '🍃', keywords: 'leaves' }, { char: '🍂', keywords: 'fallen leaf' },
      { char: '🍁', keywords: 'maple' }, { char: '🍄', keywords: 'mushroom' },
      { char: '🐚', keywords: 'shell' }, { char: '🌎', keywords: 'earth america' },
      { char: '🌍', keywords: 'earth africa' }, { char: '🌏', keywords: 'earth asia' },
      { char: '🌕', keywords: 'moon' }, { char: '🌑', keywords: 'new moon' },
      { char: '🌙', keywords: 'crescent moon' }, { char: '☀️', keywords: 'sun' },
      { char: '⭐', keywords: 'star' }, { char: '☁️', keywords: 'cloud' },
      { char: '⛅', keywords: 'cloud sun' }, { char: '⛈️', keywords: 'thunder' },
      { char: '🌤️', keywords: 'sunny' }, { char: '❄️', keywords: 'snow' },
      { char: '🔥', keywords: 'fire' }, { char: '💧', keywords: 'water drop' },
      { char: '🌊', keywords: 'wave' }
    ]
  },
  { 
    category: 'Education & Office', 
    items: [
      { char: '📚', keywords: 'books library education' }, { char: '📖', keywords: 'book open read' },
      { char: '📓', keywords: 'notebook' }, { char: '📒', keywords: 'ledger' },
      { char: '📃', keywords: 'page curl' }, { char: '📜', keywords: 'scroll' },
      { char: '📄', keywords: 'page' }, { char: '📝', keywords: 'memo write' },
      { char: '📁', keywords: 'folder' }, { char: '📂', keywords: 'folder open' },
      { char: '📅', keywords: 'calendar' }, { char: '📆', keywords: 'calendar tear' },
      { char: '📈', keywords: 'chart up growth' }, { char: '📉', keywords: 'chart down' },
      { char: '📊', keywords: 'bar chart data' }, { char: '📋', keywords: 'clipboard' },
      { char: '📌', keywords: 'pushpin' }, { char: '📍', keywords: 'round pin map' },
      { char: '📎', keywords: 'paperclip' }, { char: '📏', keywords: 'ruler measure' },
      { char: '📐', keywords: 'triangle ruler geometry' }, { char: '✂️', keywords: 'scissors' },
      { char: '🖊', keywords: 'pen' }, { char: '🖋', keywords: 'fountain pen' },
      { char: '✒️', keywords: 'black nib' }, { char: '🖌', keywords: 'paintbrush art' },
      { char: '🖍', keywords: 'crayon' }, { char: '🔍', keywords: 'magnifying glass search' },
      { char: '🔬', keywords: 'microscope science' }, { char: '🔭', keywords: 'telescope space' },
      { char: '📡', keywords: 'satellite antenna' }, { char: '💡', keywords: 'light bulb idea' },
      { char: '🎓', keywords: 'graduation cap degree' }, { char: '🏫', keywords: 'school building' },
      { char: '🏛', keywords: 'classical building museum' }, { char: '🧪', keywords: 'test tube chemistry science' },
      { char: '🧪', keywords: 'test tube chemistry science' }, { char: '🧬', keywords: 'dna biology' },
      { char: '🧠', keywords: 'brain mind' }, { char: '💻', keywords: 'laptop computer' },
      { char: '🖥', keywords: 'desktop' }, { char: '🖨', keywords: 'printer' },
      { char: '⌨️', keywords: 'keyboard' }, { char: '🖱', keywords: 'computer mouse' },
      { char: '🎒', keywords: 'backpack school' }, { char: '🎓', keywords: 'graduation cap' },
      { char: '🏅', keywords: 'medal gold' }
    ] 
  },
  {
    category: 'Food & Drink',
    items: [
      { char: '🍎', keywords: 'apple' }, { char: '🍐', keywords: 'pear' },
      { char: '🍊', keywords: 'orange' }, { char: '🍋', keywords: 'lemon' },
      { char: '🍌', keywords: 'banana' }, { char: '🍉', keywords: 'watermelon' },
      { char: '🍇', keywords: 'grapes' }, { char: '🍓', keywords: 'strawberry' },
      { char: '🍈', keywords: 'melon' }, { char: '🍒', keywords: 'cherries' },
      { char: '🍑', keywords: 'peach' }, { char: '🍍', keywords: 'pineapple' },
      { char: '🥥', keywords: 'coconut' }, { char: '🥝', keywords: 'kiwi' },
      { char: '🍅', keywords: 'tomato' }, { char: '🥑', keywords: 'avocado' },
      { char: '🍆', keywords: 'eggplant' }, { char: '🥔', keywords: 'potato' },
      { char: '🥕', keywords: 'carrot' }, { char: '🌽', keywords: 'corn' },
      { char: '🥦', keywords: 'broccoli' }, { char: '🍄', keywords: 'mushroom' },
      { char: '🥜', keywords: 'peanuts' }, { char: '🍞', keywords: 'bread' },
      { char: '🥐', keywords: 'croissant' }, { char: '🥖', keywords: 'baguette' },
      { char: '🥨', keywords: 'pretzel' }, { char: '🧀', keywords: 'cheese' },
      { char: '🥚', keywords: 'egg' }, { char: '🥓', keywords: 'bacon' },
      { char: '🥩', keywords: 'steak' }, { char: '🍗', keywords: 'poultry leg' },
      { char: '🍔', keywords: 'hamburger' }, { char: '🍟', keywords: 'fries' },
      { char: '🍕', keywords: 'pizza' }, { char: '🌭', keywords: 'hotdog' },
      { char: ' taco', keywords: 'taco' }, { char: '🌯', keywords: 'burrito' },
      { char: '🥗', keywords: 'salad' }, { char: ' popcorn', keywords: 'popcorn' },
      { char: '🍜', keywords: 'noodles' }, { char: ' sushi', keywords: 'sushi' },
      { char: '🍦', keywords: 'ice cream' }, { char: ' donut', keywords: 'donut' },
      { char: '🍪', keywords: 'cookie' }, { char: ' cake', keywords: 'cake' },
      { char: '🍫', keywords: 'chocolate' }, { char: ' candy', keywords: 'candy' },
      { char: '🥤', keywords: 'soda drink' }, { char: ' juice box', keywords: 'juice box' },
      { char: '🍵', keywords: 'tea' }, { char: ' coffee', keywords: 'coffee' },
      { char: '🥛', keywords: 'milk' }
    ]
  },
  {
    category: 'Activities & Sports',
    items: [
      { char: '⚽', keywords: 'soccer ball' }, { char: '🏀', keywords: 'basketball' },
      { char: '🏈', keywords: 'football' }, { char: '⚾', keywords: 'baseball' },
      { char: '🎾', keywords: 'tennis' }, { char: '🏐', keywords: 'volleyball' },
      { char: '🏉', keywords: 'rugby' }, { char: '🎱', keywords: 'billiards pool' },
      { char: '🏓', keywords: 'ping pong' }, { char: '🏸', keywords: 'badminton' },
      { char: '🥅', keywords: 'goal net' }, { char: '🏒', keywords: 'ice hockey' },
      { char: '⛳', keywords: 'golf' }, { char: '🏹', keywords: 'archery' },
      { char: '🎣', keywords: 'fishing' }, { char: '🥊', keywords: 'boxing' },
      { char: '🥋', keywords: 'martial arts' }, { char: ' skateboard', keywords: 'skateboard' },
      { char: '⛸', keywords: 'ice skate' }, { char: ' bicycle', keywords: 'bicycle' },
      { char: '🏎', keywords: 'race car' }, { char: ' trophy winner', keywords: 'trophy winner' },
      { char: ' medal', keywords: 'medal' }, { char: '🥇', keywords: 'gold medal' },
      { char: '🥈', keywords: 'silver medal' }, { char: '🥉', keywords: 'bronze medal' },
      { char: ' artist palette paint', keywords: 'artist palette paint' }, { char: ' performing arts theater', keywords: 'performing arts theater' },
      { char: ' clapper board movie', keywords: 'clapper board movie' }, { char: ' microphone sing', keywords: 'microphone sing' },
      { char: ' headphones music', keywords: 'headphones music' }, { char: ' guitar', keywords: 'guitar' },
      { char: ' piano', keywords: 'piano' }, { char: ' violin', keywords: 'violin' },
      { char: ' trumpet', keywords: 'trumpet' }, { char: ' saxophone', keywords: 'saxophone' },
      { char: ' drum', keywords: 'drum' }, { char: '🎮', keywords: 'video game' },
      { char: '🧩', keywords: 'puzzle' }, { char: '♟️', keywords: 'chess' }
    ]
  },
  {
    category: 'Travel & Places',
    items: [
      { char: '🚗', keywords: 'car' }, { char: '🚕', keywords: 'taxi' },
      { char: '🚌', keywords: 'bus' }, { char: '🚒', keywords: 'fire engine' },
      { char: '🚑', keywords: 'ambulance' }, { char: '🚓', keywords: 'police car' },
      { char: '🚲', keywords: 'bicycle' }, { char: '🛴', keywords: 'scooter' },
      { char: '🚂', keywords: 'locomotive train' }, { char: '✈️', keywords: 'airplane' },
      { char: '🚀', keywords: 'rocket' }, { char: '🚁', keywords: 'helicopter' },
      { char: '🚢', keywords: 'ship' }, { char: '⛵', keywords: 'sailboat' },
      { char: '🗺️', keywords: 'map' }, { char: '🧭', keywords: 'compass' },
      { char: '🏔️', keywords: 'mountain snow' }, { char: '🌋', keywords: 'volcano' },
      { char: '🏖️', keywords: 'beach' }, { char: '🏝️', keywords: 'island' },
      { char: '🏜️', keywords: 'desert' }, { char: '🏟️', keywords: 'stadium' },
      { char: '🏛️', keywords: 'museum monument' }, { char: '🏗️', keywords: 'construction' },
      { char: '🏘️', keywords: 'houses' }, { char: '🏙️', keywords: 'city' },
      { char: '🎡', keywords: 'ferris wheel' }, { char: '🎢', keywords: 'roller coaster' }
    ]
  },
  {
    category: 'Symbols',
    items: [
      { char: '❤️', keywords: 'heart love red' }, { char: '🧡', keywords: 'heart orange' },
      { char: '💛', keywords: 'heart yellow' }, { char: '💚', keywords: 'heart green' },
      { char: '💙', keywords: 'heart blue' }, { char: '💜', keywords: 'heart purple' },
      { char: '🖤', keywords: 'heart black' }, { char: '🤍', keywords: 'heart white' },
      { char: '💔', keywords: 'broken heart' }, { char: '✨', keywords: 'sparkles' },
      { char: '💥', keywords: 'collision explosion' }, { char: '💢', keywords: 'anger' },
      { char: '💤', keywords: 'sleeping' }, { char: '🔔', keywords: 'bell alert' },
      { char: '📣', keywords: 'megaphone' }, { char: '📢', keywords: 'loudspeaker' },
      { char: '🛑', keywords: 'stop sign' }, { char: '⚠️', keywords: 'warning' },
      { char: '⛔', keywords: 'no entry' }, { char: '🚫', keywords: 'prohibited' },
      { char: '✅', keywords: 'check mark green' }, { char: '❌', keywords: 'cross mark x' },
      { char: '➕', keywords: 'plus math' }, { char: '➖', keywords: 'minus' },
      { char: '✖️', keywords: 'multiply' }, { char: '➗', keywords: 'divide' },
      { char: '❓', keywords: 'question mark' }, { char: '❔', keywords: 'white question' },
      { char: '❗', keywords: 'exclamation' }, { char: '❕', keywords: 'white exclamation' },
      { char: '💯', keywords: 'hundred points score' }, { char: '🏁', keywords: 'checkered flag' },
      { char: '🚩', keywords: 'triangular flag' }, { char: '🏳️', keywords: 'white flag' },
      { char: '🏴', keywords: 'black flag' }
    ]
  }
];

const BASIC_COLORS = [
  { name: 'Black', value: '#000000' },
  { name: 'Blue', value: '#2563eb' },
  { name: 'Red', value: '#dc2626' },
  { name: 'Green', value: '#16a34a' },
  { name: 'Yellow', value: '#facc15' },
];

export default function Toolbar({ 
  onAdd, 
  activeTool,
  onToolChange,
  penColor,
  onPenColorChange,
  penWidth,
  onPenWidthChange,
  selectedObject,
  onUpdateObject
}: ToolbarProps) {
  const [imageUrl, setImageUrl] = useState('');
  const [isImageDialogOpen, setIsImageDialogOpen] = useState(false);
  const [isEmojiDialogOpen, setIsEmojiDialogOpen] = useState(false);
  const [emojiSearch, setEmojiSearch] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (imageUrl) {
      onAdd('image', imageUrl);
      setImageUrl('');
      setIsImageDialogOpen(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        onAdd('image', dataUrl);
        setIsImageDialogOpen(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      };
      reader.readAsDataURL(file);
    }
  };

  const handleColorSelect = (color: string) => {
    onPenColorChange(color);
    if (selectedObject && (selectedObject.type === 'text' || selectedObject.type === 'path')) {
      onUpdateObject(selectedObject.id, { color });
    }
  };

  const filteredEmojiCategories = useMemo(() => {
    const searchLower = emojiSearch.trim().toLowerCase();
    if (!searchLower) return EMOJI_DATA;
    
    return EMOJI_DATA.map(category => {
      const categoryMatch = category.category.toLowerCase().includes(searchLower);
      const filteredItems = category.items.filter(item => 
        categoryMatch || 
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
        {/* Main Toolbar */}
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
            <TooltipContent side="right">Move and edit objects</TooltipContent>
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
            <TooltipContent side="right">Draw on the board</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={() => onAdd('text', '')}
                className={cn(toolButtonClass, "bg-white text-primary hover:bg-primary/10")}
              >
                <Type className="w-6 h-6 mb-0.5" />
                <span className="text-[10px] font-bold uppercase">Text</span>
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">Add text box</TooltipContent>
          </Tooltip>

          {/* Emoji Button (Swapped with Image) */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Dialog open={isEmojiDialogOpen} onOpenChange={setIsEmojiDialogOpen}>
                <DialogTrigger asChild>
                  <button
                    className={cn(toolButtonClass, "bg-white text-primary hover:bg-primary/10")}
                  >
                    <Smile className="w-6 h-6 mb-0.5" />
                    <span className="text-[10px] font-bold uppercase">Emoji</span>
                  </button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-xl p-0 overflow-hidden">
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
                        placeholder="Search hundreds of emojis (e.g., 'science', 'math', 'smile')..." 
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
                      {filteredEmojiCategories.length === 0 && (
                        <div className="text-center py-20">
                          <p className="text-muted-foreground">No emojis found matching "{emojiSearch}"</p>
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                </DialogContent>
              </Dialog>
            </TooltipTrigger>
            <TooltipContent side="right">Add emojis and icons</TooltipContent>
          </Tooltip>

          {/* Image Button (Swapped with Emoji) */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Dialog open={isImageDialogOpen} onOpenChange={setIsImageDialogOpen}>
                <DialogTrigger asChild>
                  <button
                    className={cn(toolButtonClass, "bg-white text-primary hover:bg-primary/10")}
                  >
                    <ImageIcon className="w-6 h-6 mb-0.5" />
                    <span className="text-[10px] font-bold uppercase">Image</span>
                  </button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>Insert Image</DialogTitle>
                  </DialogHeader>
                  <Tabs defaultValue="url" className="w-full">
                    <TabsList className="grid w-full grid-cols-3">
                      <TabsTrigger value="url" className="flex items-center gap-2">
                        <LinkIcon className="w-4 h-4" /> URL
                      </TabsTrigger>
                      <TabsTrigger value="file" className="flex items-center gap-2">
                        <Upload className="w-4 h-4" /> File
                      </TabsTrigger>
                      <TabsTrigger value="drive" className="flex items-center gap-2">
                        <Cloud className="w-4 h-4" /> Drive
                      </TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="url" className="mt-4">
                      <form onSubmit={handleImageSubmit} className="space-y-4">
                        <div className="space-y-2">
                          <p className="text-sm text-muted-foreground">Enter a web address for the image.</p>
                          <Input 
                            placeholder="https://example.com/image.png" 
                            value={imageUrl}
                            onChange={(e) => setImageUrl(e.target.value)}
                          />
                        </div>
                        <Button type="submit" className="w-full" disabled={!imageUrl}>Add from URL</Button>
                      </form>
                    </TabsContent>

                    <TabsContent value="file" className="mt-4">
                      <div className="space-y-4 flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-xl bg-muted/30">
                        <Upload className="w-10 h-10 text-muted-foreground mb-2" />
                        <p className="text-sm text-center text-muted-foreground">Upload a photo directly from your device.</p>
                        <input 
                          type="file" 
                          ref={fileInputRef}
                          onChange={handleFileChange}
                          accept="image/*"
                          className="hidden" 
                        />
                        <Button onClick={() => fileInputRef.current?.click()} className="w-full">
                          Browse Files
                        </Button>
                      </div>
                    </TabsContent>

                    <TabsContent value="drive" className="mt-4">
                      <div className="space-y-4 flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-xl bg-muted/30 opacity-60">
                        <Cloud className="w-10 h-10 text-muted-foreground mb-2" />
                        <p className="text-sm text-center text-muted-foreground font-medium">Google Drive Integration</p>
                        <p className="text-xs text-center text-muted-foreground">Sign in to your Google account to access your photos and documents.</p>
                        <Button variant="outline" className="w-full mt-2" disabled>
                          Connect to Google Drive
                        </Button>
                      </div>
                    </TabsContent>
                  </Tabs>
                </DialogContent>
              </Dialog>
            </TooltipTrigger>
            <TooltipContent side="right">Add web image, file or Drive</TooltipContent>
          </Tooltip>
        </div>

        {/* Settings Toolbar */}
        {showSettingsToolbar && (
          <div className="w-[160px] bg-white/80 backdrop-blur-md p-3 rounded-2xl shadow-xl border border-white/20 animate-in slide-in-from-top-4 duration-300 pointer-events-auto">
            <div className="space-y-3">
              {activeTool === 'pen' && (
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
              )}
              
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-muted-foreground uppercase">
                  {selectedObject?.type === 'text' ? 'Text Color' : 'Color'}
                </p>
                <div className="flex flex-row gap-2 justify-between">
                  {BASIC_COLORS.map((color) => (
                    <button
                      key={color.value}
                      onClick={() => handleColorSelect(color.value)}
                      className={cn(
                        "w-6 h-6 rounded-full border border-border shadow-inner transition-all hover:scale-110",
                        (selectedObject?.color || penColor) === color.value ? "ring-2 ring-primary ring-offset-2 scale-110" : ""
                      )}
                      style={{ backgroundColor: color.value }}
                      title={color.name}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </TooltipProvider>
  );
}
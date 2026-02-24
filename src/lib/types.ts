
export type BoardObjectType = 'text' | 'image' | 'emoji' | 'path';

export interface Stroke {
  path: string;
  color: string;
  strokeWidth: number;
}

export interface BoardObject {
  id: string;
  type: BoardObjectType;
  content: string; // Used for text, emoji, image URL, or stringified Stroke[] for 'path'
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  fontSize?: number;
  color?: string;
  zIndex: number;
  strokeWidth?: number;
}

export interface BoardBackground {
  type: 'color' | 'image' | 'none';
  value: string;
}

export interface BoardState {
  objects: BoardObject[];
  background: BoardBackground;
}

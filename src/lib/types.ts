export type BoardObjectType = 'text' | 'image' | 'emoji' | 'path';

export interface BoardObject {
  id: string;
  type: BoardObjectType;
  content: string; // Used for text, emoji, image URL, or SVG path data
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

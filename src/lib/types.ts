export type BoardObjectType = 'text' | 'image' | 'emoji';

export interface BoardObject {
  id: string;
  type: BoardObjectType;
  content: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  fontSize?: number;
  color?: string;
  zIndex: number;
}
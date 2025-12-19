
export enum ImageSize {
  SIZE_1K = '1K',
  SIZE_2K = '2K',
  SIZE_4K = '4K',
}

export enum ColoringStyle {
  MANDALA = 'Mandala',
  PSYCHEDELIC = 'Psychedelic',
  MYTHICAL = 'Mythical',
  NATURE = 'Nature',
}

export interface MandalaImage {
  id: string;
  url: string;
  prompt: string;
  style: ColoringStyle;
  size: ImageSize;
  createdAt: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface AppState {
  images: MandalaImage[];
  chatHistory: ChatMessage[];
  isGenerating: boolean;
  isChatting: boolean;
  hasApiKey: boolean;
}

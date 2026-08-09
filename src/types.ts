export type MessageRole = 'user' | 'assistant';

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: number;
  imageAttachment?: {
    data: string; // base64 or object URL
    mimeType: string;
  };
  generatedImageUri?: string;
  groundingSources?: GroundingSource[];
  audioUrl?: string;
  isGeneratingAudio?: boolean;
  error?: string;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
  systemInstruction?: string;
  enableWebSearch?: boolean;
  temperature?: number;
}

export interface PromptTemplate {
  id: string;
  title: string;
  description: string;
  category: 'Writing' | 'Coding' | 'Analysis' | 'Creative' | 'Vision';
  prompt: string;
  iconName: string;
  enableWebSearch?: boolean;
  requiresImage?: boolean;
}

export type TTSVoice = 'Kore' | 'Puck' | 'Fenrir' | 'Zephyr' | 'Charon';

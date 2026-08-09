import { PromptTemplate } from '../types';

export const PROMPT_TEMPLATES: PromptTemplate[] = [
  {
    id: '1',
    title: 'Code Architecture Review',
    description: 'Analyze code structure, suggest refactoring & performance optimizations',
    category: 'Coding',
    prompt: 'Please review the following code snippet for clean architecture, performance bottlenecks, edge cases, and best practices:\n\n```typescript\n// Paste code here\n```',
    iconName: 'Code2',
  },
  {
    id: '2',
    title: 'Live News & Web Research',
    description: 'Fetch real-time information from Google Search grounding',
    category: 'Analysis',
    prompt: 'What are the latest breakthrough developments in space exploration and renewable technology this week?',
    iconName: 'Globe',
    enableWebSearch: true,
  },
  {
    id: '3',
    title: 'Concept Art Generator',
    description: 'Generate high resolution visual art from detailed text prompts',
    category: 'Creative',
    prompt: 'A futuristic cybernetic garden illuminated by bio-luminescent plants under a starry twilight sky, cinematic lighting, 4k digital art.',
    iconName: 'Sparkles',
  },
  {
    id: '4',
    title: 'Image & Diagram Inspector',
    description: 'Upload an image or diagram for detailed multimodal breakdown',
    category: 'Vision',
    prompt: 'Describe everything present in this image, including key text, visual hierarchy, diagram elements, and underlying context.',
    iconName: 'Image',
    requiresImage: true,
  },
  {
    id: '5',
    title: 'Executive Brief & Summary',
    description: 'Transform raw notes or documents into concise bullet points',
    category: 'Writing',
    prompt: 'Summarize the following document into executive key takeaways, action items, and risk factors:\n\n',
    iconName: 'FileText',
  },
];

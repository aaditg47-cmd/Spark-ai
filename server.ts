import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '25mb' }));

// Lazy GoogleGenAI client accessor
function getGenAIClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is not configured');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    hasApiKey: Boolean(process.env.GEMINI_API_KEY),
  });
});

// Main Chat endpoint (Supports Text, Vision, History, System Prompt & Web Search Grounding)
app.post('/api/chat', async (req, res) => {
  try {
    const { messages, systemInstruction, enableWebSearch, temperature } = req.body;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    const ai = getGenAIClient();

    // Format conversation history into contents array for Gemini
    const contents = messages.map((msg: any) => {
      const parts: any[] = [];

      if (msg.imageAttachment?.data) {
        // Remove data URL prefix if present
        const base64Data = msg.imageAttachment.data.includes('base64,')
          ? msg.imageAttachment.data.split('base64,')[1]
          : msg.imageAttachment.data;

        parts.push({
          inlineData: {
            mimeType: msg.imageAttachment.mimeType || 'image/jpeg',
            data: base64Data,
          },
        });
      }

      if (msg.content) {
        parts.push({ text: msg.content });
      }

      return {
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts,
      };
    });

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents,
      config: {
        systemInstruction:
          systemInstruction ||
          'You are a highly capable, articulate, and friendly AI Assistant. Provide helpful, accurate, well-formatted markdown responses.',
        temperature: typeof temperature === 'number' ? temperature : 0.7,
        tools: enableWebSearch ? [{ googleSearch: {} }] : undefined,
      },
    });

    const responseText = response.text || 'No response generated.';

    // Extract grounding sources if web search was used
    let groundingSources: { title: string; uri: string }[] = [];
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (chunks && Array.isArray(chunks)) {
      groundingSources = chunks
        .map((chunk: any) => ({
          title: chunk.web?.title || chunk.web?.uri || 'Web Source',
          uri: chunk.web?.uri || '',
        }))
        .filter((src) => Boolean(src.uri));
    }

    res.json({
      text: responseText,
      groundingSources,
    });
  } catch (error: any) {
    console.error('Error in /api/chat:', error);
    res.status(500).json({
      error: error.message || 'An error occurred while generating content',
    });
  }
});

// Image Generation endpoint
app.post('/api/generate-image', async (req, res) => {
  try {
    const { prompt, aspectRatio } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const ai = getGenAIClient();

    const response = await ai.models.generateContent({
      model: 'gemini-3.1-flash-lite-image',
      contents: {
        parts: [{ text: prompt }],
      },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio || '1:1',
        },
      },
    });

    let imageUrl: string | null = null;
    let descriptionText = '';

    const parts = response.candidates?.[0]?.content?.parts || [];
    for (const part of parts) {
      if (part.inlineData?.data) {
        imageUrl = `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
      } else if (part.text) {
        descriptionText += part.text;
      }
    }

    if (!imageUrl) {
      return res.status(500).json({
        error: 'Failed to generate image. ' + (descriptionText || ''),
      });
    }

    res.json({
      imageUrl,
      description: descriptionText,
    });
  } catch (error: any) {
    console.error('Error in /api/generate-image:', error);
    res.status(500).json({
      error: error.message || 'Failed to generate image',
    });
  }
});

// Text-to-Speech endpoint
app.post('/api/text-to-speech', async (req, res) => {
  try {
    const { text, voice } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Text is required for TTS' });
    }

    const ai = getGenAIClient();

    const response = await ai.models.generateContent({
      model: 'gemini-3.1-flash-tts-preview',
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {
              voiceName: voice || 'Kore',
            },
          },
        },
      },
    });

    const base64Audio =
      response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

    if (!base64Audio) {
      return res.status(500).json({ error: 'Failed to generate audio stream' });
    }

    res.json({
      audioData: `data:audio/wav;base64,${base64Audio}`,
    });
  } catch (error: any) {
    console.error('Error in /api/text-to-speech:', error);
    res.status(500).json({
      error: error.message || 'Failed to generate speech audio',
    });
  }
});

// Vite Development or Production Static Serving
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

// Summary length configurations
export const SUMMARY_CONFIG = {
  short: { maxLength: 50, minLength: 20 },
  medium: { maxLength: 130, minLength: 50 },
  long: { maxLength: 250, minLength: 100 },
} as const;

export type SummaryLength = keyof typeof SUMMARY_CONFIG;

// Maximum tokens for BART model (approximately 1024 tokens = ~4000 characters)
const MAX_CHUNK_LENGTH = 3500;
const OVERLAP = 200;

// New Hugging Face Inference API endpoint
const HF_API_URL = 'https://router.huggingface.co/hf-inference/models/facebook/bart-large-cnn';

/**
 * Split text into chunks that fit within model limits
 */
function splitIntoChunks(text: string): string[] {
  const chunks: string[] = [];
  
  if (text.length <= MAX_CHUNK_LENGTH) {
    return [text];
  }

  let startIndex = 0;
  while (startIndex < text.length) {
    let endIndex = startIndex + MAX_CHUNK_LENGTH;
    
    // Try to break at a sentence or paragraph boundary
    if (endIndex < text.length) {
      const lastPeriod = text.lastIndexOf('.', endIndex);
      const lastNewline = text.lastIndexOf('\n', endIndex);
      const breakPoint = Math.max(lastPeriod, lastNewline);
      
      if (breakPoint > startIndex + MAX_CHUNK_LENGTH / 2) {
        endIndex = breakPoint + 1;
      }
    }

    chunks.push(text.slice(startIndex, endIndex).trim());
    startIndex = endIndex - OVERLAP;
  }

  return chunks.filter(chunk => chunk.length > 50);
}

/**
 * Summarize a single chunk of text using Hugging Face
 */
async function summarizeChunk(
  text: string,
  lengthType: SummaryLength
): Promise<string> {
  const config = SUMMARY_CONFIG[lengthType];
  
  try {
    const response = await fetch(HF_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.HUGGINGFACE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        inputs: text,
        parameters: {
          max_length: config.maxLength,
          min_length: config.minLength,
          do_sample: false,
        },
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('Hugging Face API error:', errorData);
      throw new Error(`API request failed: ${response.status}`);
    }

    const result = await response.json();
    
    // Handle array response format
    if (Array.isArray(result) && result[0]?.summary_text) {
      return result[0].summary_text;
    }
    
    // Handle object response format
    if (result.summary_text) {
      return result.summary_text;
    }

    throw new Error('Unexpected response format');
  } catch (error) {
    console.error('Hugging Face API error:', error);
    throw new Error('Failed to generate summary. Please try again.');
  }
}

/**
 * Main summarization function that handles chunking for long texts
 */
export async function summarizeText(
  text: string,
  lengthType: SummaryLength
): Promise<string> {
  if (!process.env.HUGGINGFACE_API_KEY) {
    throw new Error('Hugging Face API key is not configured');
  }

  // Clean and validate text
  const cleanedText = text.trim().replace(/\s+/g, ' ');
  
  if (cleanedText.length < 50) {
    throw new Error('Text is too short to summarize. Please provide at least 50 characters.');
  }

  // Split into chunks if necessary
  const chunks = splitIntoChunks(cleanedText);
  
  if (chunks.length === 1) {
    // Single chunk - summarize directly
    return await summarizeChunk(chunks[0], lengthType);
  }

  // Multiple chunks - summarize each then combine
  console.log(`Processing ${chunks.length} chunks...`);
  
  const chunkSummaries = await Promise.all(
    chunks.map((chunk, index) => {
      console.log(`Summarizing chunk ${index + 1}/${chunks.length}`);
      return summarizeChunk(chunk, 'medium'); // Use medium for intermediate summaries
    })
  );

  // Combine chunk summaries
  const combinedSummary = chunkSummaries.join(' ');
  
  // If combined summary is still long, summarize again
  if (combinedSummary.length > MAX_CHUNK_LENGTH) {
    return await summarizeChunk(combinedSummary, lengthType);
  }

  // Final summarization with requested length
  return await summarizeChunk(combinedSummary, lengthType);
}

/**
 * Get word count from text
 */
export function getWordCount(text: string): number {
  return text.trim().split(/\s+/).filter(word => word.length > 0).length;
}

import mammoth from 'mammoth';
import pdf from 'pdf-parse';

export type SupportedFileType = 'text/plain' | 'application/pdf' | 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

const SUPPORTED_TYPES: SupportedFileType[] = [
  'text/plain',
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

/**
 * Validate file type and size
 */
export function validateFile(file: File): { valid: boolean; error?: string } {
  if (file.size > MAX_FILE_SIZE) {
    return { valid: false, error: 'File size must be less than 10MB' };
  }

  const fileType = file.type as SupportedFileType;
  const fileName = file.name.toLowerCase();

  // Check by extension as fallback
  const validExtension = 
    fileName.endsWith('.txt') || 
    fileName.endsWith('.pdf') || 
    fileName.endsWith('.docx');

  if (!SUPPORTED_TYPES.includes(fileType) && !validExtension) {
    return { valid: false, error: 'Unsupported file type. Please upload TXT, PDF, or DOCX files.' };
  }

  return { valid: true };
}

/**
 * Extract text from TXT file
 */
async function extractFromTxt(buffer: Buffer): Promise<string> {
  return buffer.toString('utf-8');
}

/**
 * Extract text from PDF file
 */
async function extractFromPdf(buffer: Buffer): Promise<string> {
  try {
    const data = await pdf(buffer);
    return data.text;
  } catch (error) {
    console.error('PDF extraction error:', error);
    throw new Error('Failed to extract text from PDF file');
  }
}

/**
 * Extract text from DOCX file
 */
async function extractFromDocx(buffer: Buffer): Promise<string> {
  try {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  } catch (error) {
    console.error('DOCX extraction error:', error);
    throw new Error('Failed to extract text from DOCX file');
  }
}

/**
 * Main function to extract text from uploaded file
 */
export async function extractTextFromFile(
  buffer: Buffer,
  fileName: string,
  mimeType: string
): Promise<string> {
  const lowerFileName = fileName.toLowerCase();

  // Determine file type by extension or mime type
  if (mimeType === 'text/plain' || lowerFileName.endsWith('.txt')) {
    return extractFromTxt(buffer);
  }

  if (mimeType === 'application/pdf' || lowerFileName.endsWith('.pdf')) {
    return extractFromPdf(buffer);
  }

  if (
    mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    lowerFileName.endsWith('.docx')
  ) {
    return extractFromDocx(buffer);
  }

  throw new Error('Unsupported file type');
}

/**
 * Sanitize text input to prevent XSS and clean up content
 */
export function sanitizeText(text: string): string {
  return text
    .replace(/<[^>]*>/g, '') // Remove HTML tags
    .replace(/[<>]/g, '') // Remove remaining angle brackets
    .replace(/javascript:/gi, '') // Remove javascript: protocols
    .replace(/on\w+=/gi, '') // Remove event handlers
    .trim();
}

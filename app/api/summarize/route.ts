import { NextRequest, NextResponse } from 'next/server';
import { summarizeText, getWordCount, SummaryLength, SUMMARY_CONFIG } from '@/lib/huggingface';
import { extractTextFromFile, sanitizeText } from '@/lib/extractText';
import prisma from '@/lib/prisma';

// Validate summary length type
function isValidLengthType(length: string): length is SummaryLength {
  return length in SUMMARY_CONFIG;
}

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get('content-type') || '';
    
    let text: string;
    let fileName: string | null = null;
    let lengthType: SummaryLength = 'medium';

    // Handle form data (file upload)
    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      const file = formData.get('file') as File | null;
      const textInput = formData.get('text') as string | null;
      const length = formData.get('lengthType') as string || 'medium';

      if (!isValidLengthType(length)) {
        return NextResponse.json(
          { error: 'Invalid summary length type. Use short, medium, or long.' },
          { status: 400 }
        );
      }
      lengthType = length;

      if (file && file.size > 0) {
        // File upload
        const buffer = Buffer.from(await file.arrayBuffer());
        fileName = file.name;
        
        try {
          text = await extractTextFromFile(buffer, file.name, file.type);
        } catch (error) {
          return NextResponse.json(
            { error: error instanceof Error ? error.message : 'Failed to extract text from file' },
            { status: 400 }
          );
        }
      } else if (textInput) {
        // Text input
        text = textInput;
      } else {
        return NextResponse.json(
          { error: 'Please provide either a file or text input' },
          { status: 400 }
        );
      }
    } 
    // Handle JSON body
    else if (contentType.includes('application/json')) {
      const body = await request.json();
      const { text: textInput, lengthType: length } = body;

      if (!textInput || typeof textInput !== 'string') {
        return NextResponse.json(
          { error: 'Text input is required' },
          { status: 400 }
        );
      }

      if (length && !isValidLengthType(length)) {
        return NextResponse.json(
          { error: 'Invalid summary length type. Use short, medium, or long.' },
          { status: 400 }
        );
      }

      text = textInput;
      lengthType = length || 'medium';
    } else {
      return NextResponse.json(
        { error: 'Invalid content type' },
        { status: 400 }
      );
    }

    // Sanitize and validate text
    text = sanitizeText(text);

    if (!text || text.length < 50) {
      return NextResponse.json(
        { error: 'Text is too short. Please provide at least 50 characters.' },
        { status: 400 }
      );
    }

    if (text.length > 500000) {
      return NextResponse.json(
        { error: 'Text is too long. Maximum 500,000 characters allowed.' },
        { status: 400 }
      );
    }

    const originalWordCount = getWordCount(text);

    // Generate summary using Hugging Face
    let summaryResult: string;
    try {
      summaryResult = await summarizeText(text, lengthType);
    } catch (error) {
      console.error('Summarization error:', error);
      return NextResponse.json(
        { error: error instanceof Error ? error.message : 'Failed to generate summary' },
        { status: 500 }
      );
    }

    const summaryWordCount = getWordCount(summaryResult);

    // Store in database
    try {
      const summary = await prisma.summary.create({
        data: {
          originalText: text.length > 10000 ? text.substring(0, 10000) + '...' : text,
          fileName,
          summaryResult,
          lengthType,
          wordCount: originalWordCount,
          summaryWordCount,
        },
      });

      return NextResponse.json({
        success: true,
        data: {
          id: summary.id,
          summary: summaryResult,
          originalWordCount,
          summaryWordCount,
          lengthType,
          fileName,
          createdAt: summary.createdAt,
        },
      });
    } catch (dbError) {
      console.error('Database error:', dbError);
      // Return summary even if database save fails
      return NextResponse.json({
        success: true,
        data: {
          summary: summaryResult,
          originalWordCount,
          summaryWordCount,
          lengthType,
          fileName,
        },
        warning: 'Summary generated but could not be saved to history',
      });
    }
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred. Please try again.' },
      { status: 500 }
    );
  }
}

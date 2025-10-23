import { NextResponse } from 'next/server';
import { answerQuestion } from '@/lib/quran';

export async function POST(request: Request) {
  try {
    const { question, limit } = await request.json();

    if (typeof question !== 'string' || !question.trim()) {
      return NextResponse.json(
        {
          success: false,
          error: 'Please include a non-empty "question" field in your request body.'
        },
        { status: 400 }
      );
    }

    const safeLimit = typeof limit === 'number' && limit > 0 && limit <= 10 ? limit : 5;
    const payload = answerQuestion(question, safeLimit);

    return NextResponse.json({ success: true, ...payload });
  } catch (error) {
    console.error('Failed to answer question', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Unable to process your request at this time.'
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    success: true,
    message: 'Send a POST request with a "question" to receive Quran-based guidance.'
  });
}

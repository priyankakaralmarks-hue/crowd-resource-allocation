import { NextResponse } from 'next/server';
import { voteForRequest } from '@/lib/db';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    
    // Extract voter identifier from request body, headers, or default client IP proxy
    const voterToken =
      body.voterToken ||
      request.headers.get('x-forwarded-for') ||
      request.headers.get('user-agent') ||
      'anonymous-voter';

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Request ID is required' },
        { status: 400 }
      );
    }

    const result = voteForRequest(id, voterToken);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.message, data: result.request },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: result.message,
      data: result.request,
    });
  } catch (error) {
    console.error('Error processing vote:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to record vote' },
      { status: 500 }
    );
  }
}

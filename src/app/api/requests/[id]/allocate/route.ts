import { NextResponse } from 'next/server';
import { updateAllocationStatus } from '@/lib/db';
import { AllocationStatus } from '@/types';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status, resourceId } = body;

    const validStatuses: AllocationStatus[] = ['Pending', 'Allocated', 'Rejected'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { success: false, error: 'Invalid status provided' },
        { status: 400 }
      );
    }

    const result = updateAllocationStatus(id, status, resourceId);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.message },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Request status updated to ${status}`,
      data: result.request,
    });
  } catch (error) {
    console.error('Error updating allocation status:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update allocation status' },
      { status: 500 }
    );
  }
}

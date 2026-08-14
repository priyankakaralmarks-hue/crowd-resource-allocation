import { NextResponse } from 'next/server';
import { getAllRequests, createRequest } from '@/lib/db';
import { UrgencyLevel } from '@/types';

export async function GET() {
  try {
    const requests = getAllRequests();
    return NextResponse.json({ success: true, data: requests });
  } catch (error) {
    console.error('Error fetching requests:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to retrieve resource requests' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { requesterName, category, description, quantity, urgency } = body;

    // Strict input validation
    if (!requesterName || typeof requesterName !== 'string' || requesterName.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'Requester name is required' },
        { status: 400 }
      );
    }

    if (!category || typeof category !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Resource category is required' },
        { status: 400 }
      );
    }

    if (!description || typeof description !== 'string' || description.trim().length < 10) {
      return NextResponse.json(
        { success: false, error: 'Description must be at least 10 characters long' },
        { status: 400 }
      );
    }

    const qtyNum = Number(quantity);
    if (isNaN(qtyNum) || qtyNum <= 0) {
      return NextResponse.json(
        { success: false, error: 'Quantity must be a positive number' },
        { status: 400 }
      );
    }

    const validUrgencies: UrgencyLevel[] = ['Critical', 'High', 'Medium', 'Low'];
    if (!validUrgencies.includes(urgency)) {
      return NextResponse.json(
        { success: false, error: 'Invalid urgency level specified' },
        { status: 400 }
      );
    }

    const newRequest = createRequest({
      requesterName: requesterName.trim(),
      category: category.trim(),
      description: description.trim(),
      quantity: qtyNum,
      urgency,
    });

    return NextResponse.json({ success: true, data: newRequest }, { status: 201 });
  } catch (error) {
    console.error('Error creating request:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to process resource request' },
      { status: 500 }
    );
  }
}

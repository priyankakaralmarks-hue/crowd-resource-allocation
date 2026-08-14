import { NextResponse } from 'next/server';
import { getAllResources, createResource } from '@/lib/db';

export async function GET() {
  try {
    const resources = getAllResources();
    return NextResponse.json({ success: true, data: resources });
  } catch (error) {
    console.error('Error fetching resources:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to retrieve available resources' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, category, totalQuantity, unit } = body;

    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'Resource item name is required' },
        { status: 400 }
      );
    }

    if (!category || typeof category !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Category is required' },
        { status: 400 }
      );
    }

    const qty = Number(totalQuantity);
    if (isNaN(qty) || qty <= 0) {
      return NextResponse.json(
        { success: false, error: 'Total quantity must be greater than zero' },
        { status: 400 }
      );
    }

    const newItem = createResource({
      name: name.trim(),
      category: category.trim(),
      totalQuantity: qty,
      unit: unit ? unit.trim() : 'units',
    });

    return NextResponse.json({ success: true, data: newItem }, { status: 201 });
  } catch (error) {
    console.error('Error creating resource item:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to add resource item' },
      { status: 500 }
    );
  }
}

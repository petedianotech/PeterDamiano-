import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { doc, updateDoc, increment } from 'firebase/firestore';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!id || id.startsWith('default-')) {
      return NextResponse.json({ success: true, message: 'Default blog view registered' });
    }

    const blogRef = doc(db, 'blogs', id);
    await updateDoc(blogRef, {
      views: increment(1)
    });

    return NextResponse.json({ success: true, id });
  } catch (err: any) {
    console.error('Error incrementing view in API route:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

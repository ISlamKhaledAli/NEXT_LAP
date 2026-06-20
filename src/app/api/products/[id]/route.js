import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Product from '@/lib/Product';

export async function GET(request, { params }) {
  try {
    await dbConnect();
    const { id } = await params;
    
    // Validate MongoDB ObjectId format
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return NextResponse.json({ error: 'Invalid product ID format' }, { status: 400 });
    }
    
    const product = await Product.findById(id);
    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }
    return NextResponse.json(product);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

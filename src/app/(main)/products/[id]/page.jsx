import dbConnect from '@/lib/db';
import Product from '@/lib/Product';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';

export async function generateStaticParams() {
  try {
    await dbConnect();
    const products = await Product.find({}, '_id');
    return products.map((product) => ({
      id: product._id.toString(),
    }));
  } catch (error) {
    console.error('Failed to generate static params at build time, falling back to dynamic rendering:', error);
    return [];
  }
}

export const dynamic = 'force-dynamic';

async function getProduct(id) {
  try {
    await dbConnect();
    if (!id || !id.match(/^[0-9a-fA-F]{24}$/)) return null;
    const product = await Product.findById(id);
    if (!product) return null;
    const obj = product.toObject();
    obj.id = obj._id.toString();
    obj._id = obj._id.toString();
    return obj;
  } catch (error) {
    console.error('Failed to get product from MongoDB:', error);
    return null;
  }
}

export default async function ProductDetailPage({ params }) {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) {
    notFound();
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 bg-gray-50 text-gray-900">
      {/* Back Button */}
      <Link
        href="/products"
        className="inline-block text-indigo-600 hover:text-indigo-500 font-medium mb-6 text-sm"
      >
        &larr; Back to Products
      </Link>

      {/* Product Card Container */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
        {/* Product Image */}
        <div className="relative aspect-square rounded-lg overflow-hidden bg-gray-100 border border-gray-200">
          <Image
            src={product.thumbnail}
            alt={product.title}
            fill
            sizes="(max-width: 768px) 100vw, 400px"
            className="object-cover"
            priority
          />
        </div>

        {/* Product Details */}
        <div className="space-y-4">
          <div className="space-y-1">
            <span className="inline-block text-xs font-semibold text-indigo-600 uppercase tracking-wider">
              {product.category}
            </span>
            <h1 className="text-2xl font-bold text-gray-900">
              {product.title}
            </h1>
            {product.brand && (
              <p className="text-sm text-gray-500">
                Brand: <span className="font-medium text-gray-800">{product.brand}</span>
              </p>
            )}
          </div>

          <div className="flex items-center gap-4 py-2 border-y border-gray-100">
            <span className="text-3xl font-extrabold text-gray-900">
              ${product.price}
            </span>
            <span className="text-sm text-amber-500 font-semibold">
              ★ {product.rating.toFixed(1)} / 5.0
            </span>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-gray-800">Description</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              {product.description}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

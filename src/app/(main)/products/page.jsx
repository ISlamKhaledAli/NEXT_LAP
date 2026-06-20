import dbConnect from '@/lib/db';
import Product from '@/lib/Product';
import ProductsClient from './ProductsClient';

export const dynamic = 'force-dynamic';

async function getAllProducts() {
  try {
    await dbConnect();
    const products = await Product.find({}).sort({ createdAt: -1 });
    return products.map((p) => {
      const obj = p.toObject();
      obj.id = obj._id.toString();
      obj._id = obj._id.toString();
      return obj;
    });
  } catch (error) {
    console.error('Failed to fetch products from MongoDB:', error);
    return [];
  }
}

export default async function ProductsPage() {
  const products = await getAllProducts();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 bg-gray-50 text-gray-900">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900">
          Product Catalog
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          Explore our collection — search, filter, and sort to find what you need.
        </p>
      </div>

      <ProductsClient products={products} />
    </div>
  );
}

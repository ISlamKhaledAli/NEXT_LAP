import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useSession, signIn, signOut, SessionProvider } from 'next-auth/react';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../api/auth/[...nextauth]';
import dbConnect from '@/lib/db';
import Product from '@/lib/Product';

export async function getServerSideProps(context) {
  const { id } = context.query;
  const session = await getServerSession(context.req, context.res, authOptions);

  if (!id || !id.match(/^[0-9a-fA-F]{24}$/)) {
    return { notFound: true };
  }

  let productObj = null;
  let dbError = false;

  try {
    await dbConnect();
    const product = await Product.findById(id);
    if (!product) {
      return { notFound: true };
    }
    const obj = product.toObject();
    obj.id = obj._id.toString();
    obj._id = obj._id.toString();
    obj.createdAt = obj.createdAt ? obj.createdAt.toString() : '';
    obj.updatedAt = obj.updatedAt ? obj.updatedAt.toString() : '';
    productObj = obj;
  } catch (err) {
    console.error('Failed to retrieve product details from database:', err);
    dbError = true;
  }

  return {
    props: {
      initialProduct: productObj ? JSON.parse(JSON.stringify(productObj)) : null,
      isGuest: !session,
      dbError,
    }
  };
}

function PagesProductDetailContent({ initialProduct, isGuest, dbError }) {
  const { data: session } = useSession();
  const router = useRouter();
  const { id } = router.query;

  const [product, setProduct] = useState(initialProduct || {});
  const [formData, setFormData] = useState({
    title: initialProduct?.title || '',
    description: initialProduct?.description || '',
    price: initialProduct?.price || '',
    category: initialProduct?.category || '',
    brand: initialProduct?.brand || '',
    thumbnail: initialProduct?.thumbnail || '',
  });

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (dbError || !initialProduct) {
    return (
      <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
        <header className="bg-white border-b border-gray-200 py-4 px-6 shadow-sm">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <Link href="/pages-products" className="text-xl font-bold text-indigo-600">
              NextStore Pages Router
            </Link>
          </div>
        </header>
        <div className="max-w-3xl mx-auto px-4 py-12">
          <Link href="/pages-products" className="inline-block text-indigo-600 hover:text-indigo-500 font-medium mb-6 text-sm">
            &larr; Back to Catalog
          </Link>
          <div className="bg-red-50 border border-red-200 text-red-800 p-6 rounded-xl flex items-center gap-3 shadow-sm">
            <span className="text-2xl">⚠️</span>
            <div>
              <p className="font-bold text-base">Database connection issue.</p>
              <p className="text-sm mt-1">Unable to fetch product details. Please ensure your local MongoDB daemon is running on port 27017.</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch(`/api/pages-products/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to update product');
      }

      setProduct(data);
      setIsEditing(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    
    setLoading(true);
    setError('');

    try {
      const res = await fetch(`/api/pages-products/${id}`, {
        method: 'DELETE'
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to delete product');
      }

      router.push('/pages-products');
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
      {/* Navigation Header */}
      <header className="bg-white border-b border-gray-200 py-4 px-6 shadow-sm">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <Link href="/pages-products" className="text-xl font-bold text-indigo-600">
            NextStore Pages Router
          </Link>
          <div className="flex items-center gap-4">
            {session ? (
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-700">Signed in as <strong>{session.user.name || session.user.email}</strong></span>
                <button
                  onClick={() => signOut({ callbackUrl: '/pages-products' })}
                  className="px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white rounded text-sm transition"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                onClick={() => signIn()}
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-sm transition"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-12">
        <Link
          href="/pages-products"
          className="inline-block text-indigo-600 hover:text-indigo-500 font-medium mb-6 text-sm"
        >
          &larr; Back to Catalog
        </Link>

        {error && <div className="p-3 bg-red-50 text-red-700 text-xs rounded mb-4">{error}</div>}

        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          {!isEditing ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="aspect-square bg-gray-100 rounded-xl overflow-hidden relative border border-gray-200">
                <img
                  src={product.thumbnail || 'https://cdn.dummyjson.com/products/images/beauty/Essence%20Mascara%20Lash%20Princess/thumbnail.png'}
                  alt={product.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="space-y-4">
                <div>
                  <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest">{product.category}</span>
                  <h1 className="text-2xl font-bold text-gray-900 mt-1">{product.title}</h1>
                  {product.brand && <p className="text-sm text-gray-500 mt-0.5">Brand: <strong>{product.brand}</strong></p>}
                </div>

                <div className="text-3xl font-extrabold text-gray-900 border-y border-gray-100 py-3">
                  ${product.price}
                </div>

                <div className="space-y-1">
                  <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider">Description</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{product.description || 'No description provided.'}</p>
                </div>

                {/* Operations */}
                {!isGuest && (
                  <div className="flex gap-4 pt-4">
                    <button
                      onClick={() => setIsEditing(true)}
                      className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-sm font-medium transition"
                    >
                      Edit Product
                    </button>
                    <button
                      onClick={handleDelete}
                      disabled={loading}
                      className="flex-1 py-2 bg-red-500 hover:bg-red-600 disabled:bg-red-300 text-white rounded text-sm font-medium transition"
                    >
                      Delete Product
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <form onSubmit={handleUpdate} className="space-y-4">
              <h2 className="text-xl font-bold mb-4">Edit Product Details</h2>
              
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Title</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  className="w-full p-2 border border-gray-300 rounded text-sm focus:outline-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="3"
                  className="w-full p-2 border border-gray-300 rounded text-sm focus:outline-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Price ($)</label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    step="0.01"
                    required
                    className="w-full p-2 border border-gray-300 rounded text-sm focus:outline-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Brand</label>
                  <input
                    type="text"
                    name="brand"
                    value={formData.brand}
                    onChange={handleChange}
                    className="w-full p-2 border border-gray-300 rounded text-sm focus:outline-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Category</label>
                <input
                  type="text"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full p-2 border border-gray-300 rounded text-sm focus:outline-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Image URL</label>
                <input
                  type="url"
                  name="thumbnail"
                  value={formData.thumbnail}
                  onChange={handleChange}
                  className="w-full p-2 border border-gray-300 rounded text-sm focus:outline-indigo-500"
                />
              </div>

              <div className="flex gap-4 pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-sm font-medium transition"
                >
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="flex-1 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded text-sm font-medium transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function PagesProductDetail(props) {
  return (
    <SessionProvider>
      <PagesProductDetailContent {...props} />
    </SessionProvider>
  );
}

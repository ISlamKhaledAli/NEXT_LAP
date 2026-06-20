import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useSession, signIn, signOut, SessionProvider } from 'next-auth/react';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../api/auth/[...nextauth]';
import dbConnect from '@/lib/db';
import Product from '@/lib/Product';

export async function getServerSideProps(context) {
  const session = await getServerSession(context.req, context.res, authOptions);
  
  // Fetch SSR Quote
  let quote = { quote: "Learning never exhausts the mind.", author: "Leonardo da Vinci" };
  try {
    const quoteRes = await fetch('https://dummyjson.com/quotes/random');
    if (quoteRes.ok) {
      quote = await quoteRes.json();
    }
  } catch (err) {
    console.error('Error fetching quote:', err);
  }

  let formattedProducts = [];
  let dbError = false;

  try {
    // Fetch Products from MongoDB
    await dbConnect();
    const products = await Product.find({}).sort({ createdAt: -1 });
    formattedProducts = products.map((p) => {
      const obj = p.toObject();
      obj.id = obj._id.toString();
      obj._id = obj._id.toString();
      obj.createdAt = obj.createdAt ? obj.createdAt.toString() : '';
      obj.updatedAt = obj.updatedAt ? obj.updatedAt.toString() : '';
      return obj;
    });
  } catch (err) {
    console.error('Failed to connect to database in getServerSideProps:', err);
    dbError = true;
  }

  const isGuest = !session;
  // If guest, restrict list to first 3 products
  const visibleProducts = isGuest ? formattedProducts.slice(0, 3) : formattedProducts;

  let serializedProducts = [];
  try {
    serializedProducts = JSON.parse(JSON.stringify(visibleProducts));
  } catch (e) {
    console.error('Failed to serialize products:', e);
  }

  return {
    props: {
      quote,
      initialProducts: serializedProducts,
      isGuest,
      dbError,
    }
  };
}

function PagesProductsContent({ quote, initialProducts, isGuest, dbError }) {
  const { data: session } = useSession();
  const router = useRouter();
  
  // Form state (using standard useState as requested)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    category: '',
    brand: '',
    thumbnail: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/pages-products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to create product');
      }

      // Clear form
      setFormData({
        title: '',
        description: '',
        price: '',
        category: '',
        brand: '',
        thumbnail: ''
      });

      // Refresh SSR data
      router.replace(router.asPath);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
      {/* Navigation Header */}
      <header className="bg-white border-b border-gray-200 py-4 px-6 shadow-sm">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <Link href="/" className="text-xl font-bold text-indigo-600">
            NextStore Pages Router
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/products" className="text-sm text-gray-600 hover:text-indigo-600">
              App Router View
            </Link>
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

      {/* SSR Quote Box */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-100 p-6 rounded-xl text-center">
          <p className="text-sm font-semibold text-indigo-600 uppercase tracking-wider mb-1">Server Side Rendered Quote of the Day</p>
          <p className="text-lg italic text-gray-800 font-medium">"{quote.quote}"</p>
          <p className="text-sm text-gray-500 mt-2">— {quote.author}</p>
        </div>
      </div>
      {/* Database Connection Alert */}
      {dbError && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
          <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-xl flex items-center gap-3">
            <span className="text-xl">⚠️</span>
            <div>
              <p className="font-bold text-sm">Database connection issue detected.</p>
              <p className="text-xs text-red-650">Could not retrieve the complete product catalog. Please ensure your local MongoDB daemon is running on port 27017.</p>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Products List (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Product Catalog</h2>
            {isGuest && (
              <span className="text-xs bg-amber-100 text-amber-800 px-2 py-1 rounded font-medium">
                Guest Mode: Showing first 3 products
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {initialProducts.map((product) => (
              <Link
                key={product.id}
                href={`/pages-products/${product.id}`}
                className="block bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-md transition group"
              >
                <div className="aspect-video w-full rounded-lg bg-gray-100 overflow-hidden relative mb-3">
                  <img
                    src={product.thumbnail || 'https://cdn.dummyjson.com/products/images/beauty/Essence%20Mascara%20Lash%20Princess/thumbnail.png'}
                    alt={product.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <h3 className="font-semibold text-gray-900 group-hover:text-indigo-600 transition truncate">
                  {product.title}
                </h3>
                <p className="text-xs text-gray-500 truncate mb-2">{product.brand}</p>
                <div className="flex justify-between items-center text-sm">
                  <span className="font-bold">${product.price}</span>
                  <span className="text-amber-500">★ {product.rating ? product.rating.toFixed(1) : '5.0'}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Create Product Form (1 col, authorized users only) */}
        <div className="bg-white border border-gray-200 p-6 rounded-xl shadow-sm h-fit">
          {!isGuest ? (
            <>
              <h2 className="text-xl font-bold mb-4">Add New Product</h2>
              {error && <div className="p-3 bg-red-50 text-red-700 text-xs rounded mb-4">{error}</div>}
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Title</label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                    className="w-full p-2 border border-gray-300 rounded text-sm focus:outline-indigo-500"
                    placeholder="E.g. Vintage Leather Jacket"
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
                    placeholder="Describe the product..."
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
                      placeholder="99.99"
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
                      placeholder="Brand name"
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
                    placeholder="e.g. clothing, electronics"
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
                    placeholder="https://..."
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-medium rounded text-sm transition"
                >
                  {loading ? 'Adding...' : 'Create Product'}
                </button>
              </form>
            </>
          ) : (
            <div className="text-center py-8 space-y-4">
              <h2 className="text-lg font-bold text-gray-800">Authorization</h2>
              <p className="text-sm text-gray-500">
                You are currently browsing as a <strong>Guest</strong>. Sign in using mock credentials to enable full CRUD actions and see all catalog items.
              </p>
              <div className="bg-gray-50 p-4 border border-gray-200 rounded-lg text-left text-xs text-gray-600 space-y-1">
                <p className="font-bold text-gray-700">Mock Login Details:</p>
                <p>Username: <code className="bg-gray-200 px-1 py-0.5 rounded">admin</code></p>
                <p>Password: <code className="bg-gray-200 px-1 py-0.5 rounded">password</code></p>
              </div>
              <button
                onClick={() => signIn()}
                className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-sm font-medium transition"
              >
                Sign In Now
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function PagesProducts(props) {
  return (
    <SessionProvider>
      <PagesProductsContent {...props} />
    </SessionProvider>
  );
}

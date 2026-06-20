import { useState, useEffect } from 'react';
import { signIn, getProviders, useSession, SessionProvider } from 'next-auth/react';
import { useRouter } from 'next/router';
import Link from 'next/link';

function SignInContent() {
  const { data: session } = useSession();
  const router = useRouter();
  const { callbackUrl, error: errorQuery } = router.query;

  const [providers, setProviders] = useState(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Redirect if already logged in
    if (session) {
      router.push(callbackUrl || '/pages-products');
    }
  }, [session, router, callbackUrl]);

  useEffect(() => {
    async function loadProviders() {
      const res = await getProviders();
      setProviders(res);
    }
    loadProviders();
  }, []);

  useEffect(() => {
    if (errorQuery) {
      if (errorQuery === 'CredentialsSignin') {
        setError('Invalid username or password. Please use admin / password.');
      } else {
        setError(errorQuery);
      }
    }
  }, [errorQuery]);

  const handleCredentialsSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await signIn('credentials', {
        redirect: false,
        username,
        password,
        callbackUrl: callbackUrl || '/pages-products'
      });

      if (res?.error) {
        setError('Invalid username or password. Please use admin / password.');
      } else if (res?.url) {
        router.push(res.url);
      }
    } catch (err) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6 text-gray-900 font-sans">
      <div className="max-w-md w-full space-y-8 bg-white border border-gray-200 p-8 rounded-2xl shadow-sm">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <Link href="/pages-products" className="text-2xl font-black tracking-tight text-indigo-600">
            NextStore
          </Link>
          <h2 className="text-xl font-bold text-gray-900 mt-3">Sign in to your account</h2>
          <p className="text-xs text-gray-500">Access full catalog items and CRUD operations</p>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-100 text-red-700 text-xs rounded-lg text-center font-medium">
            {error}
          </div>
        )}

        {/* Credentials Form */}
        <form onSubmit={handleCredentialsSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Username</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full p-2.5 border border-gray-300 rounded-lg text-sm focus:outline-indigo-500"
              placeholder="admin"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-2.5 border border-gray-300 rounded-lg text-sm focus:outline-indigo-500"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-medium rounded-lg text-sm transition"
          >
            {loading ? 'Signing in...' : 'Sign in with Credentials'}
          </button>
        </form>

        {/* Info Box showing mock credentials */}
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-100 p-4 rounded-xl text-xs text-amber-850 space-y-1">
          <p className="font-bold text-amber-900">💡 Mock Login for Instant Testing:</p>
          <p>Username: <code className="bg-white/60 px-1 py-0.5 rounded font-mono font-bold text-amber-950">admin</code></p>
          <p>Password: <code className="bg-white/60 px-1 py-0.5 rounded font-mono font-bold text-amber-950">password</code></p>
        </div>

        {/* Divider */}
        <div className="relative flex py-2 items-center">
          <div className="flex-grow border-t border-gray-200"></div>
          <span className="flex-shrink mx-4 text-gray-400 text-xs uppercase font-semibold">Or continue with</span>
          <div className="flex-grow border-t border-gray-200"></div>
        </div>

        {/* OAuth Providers */}
        <div className="space-y-3">
          {providers && Object.values(providers).map((provider) => {
            if (provider.id === 'credentials') return null;
            return (
              <button
                key={provider.id}
                onClick={() => signIn(provider.id, { callbackUrl: callbackUrl || '/pages-products' })}
                className="w-full py-2.5 px-4 border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium rounded-lg text-sm transition flex items-center justify-center gap-2"
              >
                <span>Sign in with {provider.name}</span>
              </button>
            );
          })}
        </div>

        <div className="text-center pt-2">
          <Link href="/pages-products" className="text-xs text-indigo-600 hover:text-indigo-500 font-medium">
            &larr; Back to Catalog
          </Link>
        </div>

      </div>
    </div>
  );
}

export default function SignIn() {
  return (
    <SessionProvider>
      <SignInContent />
    </SessionProvider>
  );
}

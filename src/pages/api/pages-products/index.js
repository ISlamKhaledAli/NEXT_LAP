import dbConnect from '@/lib/db';
import Product from '@/lib/Product';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';

export default async function handler(req, res) {
  await dbConnect();
  const session = await getServerSession(req, res, authOptions);

  if (req.method === 'GET') {
    try {
      const products = await Product.find({}).sort({ createdAt: -1 });
      
      // Map products to convert MongoDB ObjectIds to clean strings
      const formattedProducts = products.map((p) => {
        const obj = p.toObject();
        obj.id = obj._id.toString();
        obj._id = obj._id.toString();
        return obj;
      });

      // Authorization Behavior:
      // Guest user: Can view only first 3 products
      // Logged-in user: Can view all products
      if (!session) {
        return res.status(200).json({
          products: formattedProducts.slice(0, 3),
          isGuest: true
        });
      }

      return res.status(200).json({
        products: formattedProducts,
        isGuest: false
      });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  if (req.method === 'POST') {
    // Authorization: Only logged-in users can create
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized: Guest users cannot create products.' });
    }

    try {
      const { title, description, price, category, brand, thumbnail } = req.body;
      if (!title || !price) {
        return res.status(400).json({ error: 'Title and price are required.' });
      }

      const newProduct = await Product.create({
        title,
        description,
        price: parseFloat(price),
        category,
        brand,
        thumbnail: thumbnail || 'https://cdn.dummyjson.com/products/images/beauty/Essence%20Mascara%20Lash%20Princess/thumbnail.png',
        rating: 5.0
      });

      const obj = newProduct.toObject();
      obj.id = obj._id.toString();
      obj._id = obj._id.toString();

      return res.status(201).json(obj);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  res.setHeader('Allow', ['GET', 'POST']);
  return res.status(405).json({ error: `Method ${req.method} not allowed` });
}

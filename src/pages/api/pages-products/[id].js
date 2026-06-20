import dbConnect from '@/lib/db';
import Product from '@/lib/Product';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';

export default async function handler(req, res) {
  await dbConnect();
  const { id } = req.query;
  const session = await getServerSession(req, res, authOptions);

  if (!id || !id.match(/^[0-9a-fA-F]{24}$/)) {
    return res.status(400).json({ error: 'Invalid product ID format' });
  }

  if (req.method === 'GET') {
    try {
      const product = await Product.findById(id);
      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }
      const obj = product.toObject();
      obj.id = obj._id.toString();
      obj._id = obj._id.toString();
      return res.status(200).json(obj);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  // Authorization Check for mutating methods
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized: Guest users cannot modify products.' });
  }

  if (req.method === 'PUT') {
    try {
      const { title, description, price, category, brand, thumbnail } = req.body;
      if (!title || !price) {
        return res.status(400).json({ error: 'Title and price are required.' });
      }

      const updatedProduct = await Product.findByIdAndUpdate(
        id,
        {
          title,
          description,
          price: parseFloat(price),
          category,
          brand,
          thumbnail,
        },
        { new: true }
      );

      if (!updatedProduct) {
        return res.status(404).json({ error: 'Product not found' });
      }

      const obj = updatedProduct.toObject();
      obj.id = obj._id.toString();
      obj._id = obj._id.toString();
      return res.status(200).json(obj);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  if (req.method === 'DELETE') {
    try {
      const deletedProduct = await Product.findByIdAndDelete(id);
      if (!deletedProduct) {
        return res.status(404).json({ error: 'Product not found' });
      }
      return res.status(200).json({ message: 'Product deleted successfully' });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  res.setHeader('Allow', ['GET', 'PUT', 'DELETE']);
  return res.status(405).json({ error: `Method ${req.method} not allowed` });
}

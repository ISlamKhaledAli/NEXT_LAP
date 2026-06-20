import mongoose from 'mongoose';
import Product from './Product';

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error('Please define the MONGODB_URI environment variable inside .env.local');
}

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

const sampleProducts = [
  {
    title: "Essence Mascara Lash Princess",
    description: "The Essence Mascara Lash Princess is a popular mascara known for its volume and defining effects.",
    price: 9.99,
    category: "beauty",
    brand: "Essence",
    rating: 4.9,
    thumbnail: "https://cdn.dummyjson.com/products/images/beauty/Essence%20Mascara%20Lash%20Princess/thumbnail.png"
  },
  {
    title: "Eyeshadow Palette with Mirror",
    description: "A versatile eyeshadow palette featuring a mix of matte and shimmer shades.",
    price: 19.99,
    category: "beauty",
    brand: "Glamour",
    rating: 4.5,
    thumbnail: "https://cdn.dummyjson.com/products/images/beauty/Eyeshadow%20Palette%20with%20Mirror/thumbnail.png"
  },
  {
    title: "Powder Canister",
    description: "A loose setting powder designed to control shine and set makeup.",
    price: 14.99,
    category: "beauty",
    brand: "Velvet",
    rating: 4.2,
    thumbnail: "https://cdn.dummyjson.com/products/images/beauty/Powder%20Canister/thumbnail.png"
  },
  {
    title: "Red Lipstick",
    description: "A classic red lipstick with a matte finish and long-lasting formula.",
    price: 12.99,
    category: "beauty",
    brand: "Chic",
    rating: 4.7,
    thumbnail: "https://cdn.dummyjson.com/products/images/beauty/Red%20Lipstick/thumbnail.png"
  },
  {
    title: "Red Nail Polish",
    description: "A vibrant red nail polish with a high-shine finish.",
    price: 8.99,
    category: "beauty",
    brand: "NailArt",
    rating: 4.1,
    thumbnail: "https://cdn.dummyjson.com/products/images/beauty/Red%20Nail%20Polish/thumbnail.png"
  },
  {
    title: "Calvin Klein CK One",
    description: "CK One by Calvin Klein is a classic unisex fragrance featuring citrusy and green notes.",
    price: 49.99,
    category: "fragrances",
    brand: "Calvin Klein",
    rating: 4.85,
    thumbnail: "https://cdn.dummyjson.com/products/images/fragrances/Calvin%20Klein%20CK%20One/thumbnail.png"
  },
  {
    title: "Chanel Coco Mademoiselle",
    description: "Coco Mademoiselle by Chanel is an elegant and sophisticated women's perfume.",
    price: 129.99,
    category: "fragrances",
    brand: "Chanel",
    rating: 4.9,
    thumbnail: "https://cdn.dummyjson.com/products/images/fragrances/Chanel%20Coco%20Mademoiselle/thumbnail.png"
  },
  {
    title: "Dior Sauvage",
    description: "Dior Sauvage is a bold and fresh men's fragrance featuring notes of bergamot and pepper.",
    price: 95.00,
    category: "fragrances",
    brand: "Dior",
    rating: 4.8,
    thumbnail: "https://cdn.dummyjson.com/products/images/fragrances/Dior%20Sauvage/thumbnail.png"
  }
];

async function dbConnect() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
    };

    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongooseInstance) => {
      return mongooseInstance;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }

  // Seed products if empty
  try {
    const count = await Product.countDocuments();
    if (count === 0) {
      console.log('Database empty. Seeding sample products...');
      await Product.insertMany(sampleProducts);
      console.log('Database seeded successfully!');
    }
  } catch (err) {
    console.error('Error seeding products:', err);
  }

  return cached.conn;
}

export default dbConnect;

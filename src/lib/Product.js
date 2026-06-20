import mongoose from 'mongoose';

const ProductSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide a title for the product.'],
  },
  description: {
    type: String,
  },
  price: {
    type: Number,
    required: [true, 'Please provide a price for the product.'],
  },
  category: {
    type: String,
  },
  brand: {
    type: String,
  },
  rating: {
    type: Number,
    default: 0,
  },
  thumbnail: {
    type: String,
  },
}, {
  timestamps: true,
});

export default mongoose.models.Product || mongoose.model('Product', ProductSchema);

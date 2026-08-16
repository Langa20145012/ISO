import React from 'react';
import { Link } from 'react-router-dom';
import { Package, Star } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';

const categoryLabels = {
  electronics: 'Electronics',
  fashion: 'Fashion',
  home: 'Home & Living',
  beauty: 'Beauty',
  plumbing: 'Plumbing',
  toys: 'Toys',
  books: 'Books',
  grocery: 'Grocery',
};

export default function ProductCard({ product, index = 0 }) {

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
    >
      <Link to={`/product/${product.id}`} className="group block">
        <div className="bg-card text-card-foreground rounded-2xl border overflow-hidden transition-all duration-300 hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-1">
          <div className="aspect-video bg-muted relative overflow-hidden">
            {product.image_url ? (
              <img
                src={product.image_url}
                alt={product.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                <Package className="w-12 h-12 opacity-20" />
              </div>
            )}
            <Badge className="absolute top-3 left-3 bg-card/90 text-foreground backdrop-blur-sm border text-[11px]">
              {categoryLabels[product.category] || product.category}
            </Badge>
          </div>
          <div className="p-4">
            <p className="text-xs text-muted-foreground mb-1">{product.standardUser_name || 'pos'}</p>
            <h3 className="font-heading font-semibold text-sm leading-tight line-clamp-2 mb-1 group-hover:text-primary transition-colors">
              {product.title}
            </h3>
            {product.description && (
              <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
                {product.description}
              </p>
            )}
            <div className="flex items-end justify-between">
              <p className="font-heading font-bold text-lg text-primary">
                R{product.price?.toLocaleString('en-ZA', { minimumFractionDigits: 0 })}
              </p>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
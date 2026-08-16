import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Package, Truck, Shield, RotateCcw, Store } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { apiClient } from '@/api/posApi';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';

const categoryLabels = {
  electronics: 'Electronics', fashion: 'Fashion', home: 'Home & Living',
  beauty: 'Beauty', plumbing: 'Plumbing', toys: 'Toys', books: 'Books', grocery: 'Grocery',
};

export default function ProductDetail() {
  const { id } = useParams();

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', id],
    queryFn: async () => {
      return await apiClient.entities.Product.get(id);
    },
  });

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="aspect-square bg-muted rounded-2xl animate-pulse" />
          <div className="space-y-4">
            <div className="h-4 bg-muted rounded w-1/4" />
            <div className="h-8 bg-muted rounded w-3/4" />
            <div className="h-6 bg-muted rounded w-1/3" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 text-center">
        <p className="text-lg text-muted-foreground mb-4">Product not found</p>
        <Link to="/shop"><Button variant="outline">Back to Shop</Button></Link>
      </div>
    );
  }


  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <Link to="/shop" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Shop
      </Link>

      <div className="bg-card border rounded-[2rem] p-4 sm:p-6 md:p-8 shadow-sm">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-start">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="aspect-square bg-muted rounded-2xl overflow-hidden shadow-inner">
            {product.image_url ? (
              <img src={product.image_url} alt={product.title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                <Package className="w-20 h-20 opacity-10" />
              </div>
            )}
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="flex flex-col h-full">
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <Badge variant="default" className="bg-primary/10 text-primary hover:bg-primary/20 border-0">
                  {categoryLabels[product.category] || product.category}
                </Badge>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-muted/50 px-3 py-1 rounded-full font-medium">
                  <Store className="w-3.5 h-3.5" />
                  {product.standardUser_name || 'Marketplace StandardUser'}
                </div>
              </div>

              <h1 className="font-heading font-black text-3xl sm:text-4xl md:text-5xl mb-4 leading-[1.1] tracking-tight text-foreground">
                {product.title}
              </h1>

              <div className="flex items-baseline gap-2 mb-6">
                <span className="font-heading font-extrabold text-4xl text-primary drop-shadow-sm">
                  R{product.price?.toLocaleString('en-ZA', { minimumFractionDigits: 0 })}
                </span>
                <span className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Incl. VAT</span>
              </div>

              {product.description && (
                <div className="bg-muted/30 border border-border/50 rounded-2xl p-5 sm:p-6 shadow-inner mt-4">
                  <h3 className="font-heading font-semibold text-sm text-foreground mb-3 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-primary inline-block"></span>
                    Product Details
                  </h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{product.description}</p>
                </div>
              )}
            </div>

            <Separator className="my-6" />


            <div className="grid grid-cols-3 gap-3 mt-auto pt-4">
              {[
                { icon: Truck, label: 'Free Delivery' },
                { icon: Shield, label: 'Secure Payment' },
                { icon: RotateCcw, label: 'Easy Returns' },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex flex-col items-center justify-center gap-2 p-4 rounded-2xl bg-muted/30 border border-muted text-center hover:bg-muted/50 transition-colors">
                  <Icon className="w-5 h-5 text-primary" />
                  <span className="text-[11px] font-medium text-muted-foreground">{label}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
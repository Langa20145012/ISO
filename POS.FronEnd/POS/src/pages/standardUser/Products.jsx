import React, { useState } from 'react';
import { Plus, Pencil, Trash2, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { apiClient } from '@/api/posApi';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/lib/AuthContext';
import { Navigate } from 'react-router-dom';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import ProductDrawer from '@/components/standardUser/ProductDrawer';
import { useStoreProfileGuard } from '@/hooks/useStoreProfileGuard';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';

const categoryLabels = {
  electronics: 'Electronics', fashion: 'Fashion', home: 'Home & Living',
  beauty: 'Beauty', plumbing: 'Plumbing', toys: 'Toys', books: 'Books', grocery: 'Grocery',
};

export default function StandardUserProducts() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [filterCategory, setFilterCategory] = useState('all');
  useStoreProfileGuard();

  if (user?.role === 'delivery') {
    return <Navigate to="/standardUser/orders" replace />;
  }

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['standardUser-products', user?.id, user?.role],
    queryFn: () => {
      const filter = user?.role === 'admin' ? {} : { standardUser_id: user?.id };
      return apiClient.entities.Product.filter(filter, '-created_date', 100);
    },
    enabled: !!user?.id,
  });

  const handleEdit = (product) => {
    setEditProduct(product);
    setDrawerOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    await apiClient.entities.Product.delete(deleteId);
    toast.success('Product deleted');
    setDeleteId(null);
    queryClient.invalidateQueries({ queryKey: ['standardUser-products'] });
  };

  const refreshProducts = () => queryClient.invalidateQueries({ queryKey: ['standardUser-products'] });

  const filteredProducts = products.filter(p => filterCategory === 'all' || p.category === filterCategory);

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
        <div>
          <h1 className="font-heading font-bold text-2xl sm:text-3xl">Products</h1>
          <p className="text-muted-foreground text-sm mt-1">Showing {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''}</p>
        </div>
        <Button className="gap-2 rounded-full self-start sm:self-auto" onClick={() => { setEditProduct(null); setDrawerOpen(true); }}>
          <Plus className="w-4 h-4" /> Add Product
        </Button>
      </div>

      {products.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-2 hide-scrollbar">
          <Button 
            variant={filterCategory === 'all' ? 'default' : 'outline'} 
            size="sm" 
            onClick={() => setFilterCategory('all')}
            className="rounded-full shrink-0"
          >
            All
          </Button>
          {Object.entries(categoryLabels).map(([key, label]) => (
            <Button
              key={key}
              variant={filterCategory === key ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterCategory(key)}
              className="rounded-full shrink-0"
            >
              {label}
            </Button>
          ))}
        </div>
      )}

      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array(6).fill(0).map((_, i) => (
            <div key={i} className="bg-card rounded-xl border p-4 animate-pulse">
              <div className="aspect-video bg-muted rounded-lg mb-3" />
              <div className="h-4 bg-muted rounded w-3/4 mb-2" />
              <div className="h-3 bg-muted rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="text-center py-20 bg-card rounded-xl border">
          <Package className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
          <h2 className="font-heading font-semibold text-lg mb-2">No products found</h2>
          <p className="text-muted-foreground text-sm mb-4">Try changing your filter or add a new product.</p>
          <Button onClick={() => { setEditProduct(null); setDrawerOpen(true); }} className="gap-2 rounded-full">
            <Plus className="w-4 h-4" /> Add Product
          </Button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProducts.map((product, i) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="bg-card rounded-xl border overflow-hidden group"
            >
              <div className="aspect-video bg-muted relative overflow-hidden">
                {product.image_url ? (
                  <img src={product.image_url} alt={product.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Package className="w-10 h-10 text-muted-foreground/20" />
                  </div>
                )}
                {!product.is_active && (
                  <Badge className="absolute top-2 right-2 bg-muted text-muted-foreground">Inactive</Badge>
                )}
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="min-w-0">
                    <h3 className="font-heading font-semibold text-sm line-clamp-1">{product.title}</h3>
                    <div className="flex flex-wrap gap-1 mt-1">
                      <Badge variant="outline" className="text-[10px]">
                        {categoryLabels[product.category] || product.category}
                      </Badge>
                      {user?.role === 'admin' && (
                        <Badge variant="secondary" className="text-[10px] bg-accent/15 text-accent hover:bg-accent/20 border-accent/20">
                          {product.standardUser_name || 'Unknown StandardUser'}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <p className="font-heading font-bold text-primary shrink-0">R{product.price?.toLocaleString('en-ZA')}</p>
                </div>
                <p className="text-xs text-muted-foreground mb-3">Stock: {product.stock || 0}</p>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1 gap-1" onClick={() => handleEdit(product)}>
                    <Pencil className="w-3 h-3" /> Edit
                  </Button>
                  <Button variant="outline" size="sm" className="text-destructive hover:text-destructive gap-1" onClick={() => setDeleteId(product.id)}>
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <ProductDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} product={editProduct} onSaved={refreshProducts} />

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Product?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Minus, Plus, Trash2, ArrowLeft, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/lib/AuthContext';
import { apiClient } from '@/api/posApi';
import { toast } from '@/hooks/use-toast';
import { motion } from 'framer-motion';

export default function Cart() {
  const { items, total, count, updateQuantity, removeItem } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Guard: redirect to profile if buyer hasn't filled in ID number + address
  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;
    apiClient.auth.getBuyerProfile(user.id)
      .then((profile) => {
        if (cancelled) return;
        const incomplete = !profile || !profile.idNumber || !profile.address;
        if (incomplete) {
          toast({
            title: 'Complete your profile first',
            description: 'Please fill in your ID number and delivery address before shopping.',
            variant: 'destructive',
          });
          navigate('/profile');
        }
      })
      .catch(() => {
        if (cancelled) return;
        toast({
          title: 'Complete your profile first',
          description: 'Please fill in your ID number and delivery address before shopping.',
          variant: 'destructive',
        });
        navigate('/profile');
      });
    return () => { cancelled = true; };
  }, [user?.id]);

  const deliveryFee = total >= 500 ? 0 : 65;
  const grandTotal = total + deliveryFee;

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 sm:py-24 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="space-y-6"
        >
          <div className="w-20 h-20 rounded-full bg-muted mx-auto flex items-center justify-center">
            <ShoppingBag className="w-10 h-10 text-muted-foreground/50" />
          </div>
          <h2 className="font-heading font-bold text-2xl tracking-tight">Your cart is empty</h2>
          <p className="text-muted-foreground max-w-sm mx-auto">
            Browse our catalog and add items to your cart to start shopping.
          </p>
          <Link to="/shop">
            <Button className="rounded-full px-8 font-heading font-semibold mt-2">
              <ArrowLeft className="w-4 h-4 mr-2" /> Start Shopping
            </Button>
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <div className="flex items-center gap-2 mb-6">
        <Link to="/shop" className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1.5 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Shop
        </Link>
      </div>

      <h1 className="font-heading font-bold text-2xl sm:text-3xl mb-1">Shopping Cart</h1>
      <p className="text-muted-foreground text-sm mb-8">You have {count} item{count !== 1 ? 's' : ''} in your cart</p>

      <div className="grid lg:grid-cols-3 gap-6 lg:gap-8 items-start">
        {/* Cart items list */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item, index) => (
            <motion.div
              key={item.product_id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="overflow-hidden">
                <CardContent className="p-4 sm:p-5 flex gap-4">
                  {/* Image */}
                  <div className="w-20 h-20 sm:w-24 sm:h-24 bg-muted rounded-xl overflow-hidden shrink-0">
                    {item.image_url ? (
                      <img src={item.image_url} alt={item.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                        <ShoppingBag className="w-8 h-8 opacity-20" />
                      </div>
                    )}
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-heading font-semibold text-sm sm:text-base line-clamp-1 hover:text-primary transition-colors">
                          <Link to={`/product/${item.product_id}`}>{item.title}</Link>
                        </h3>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive shrink-0 -mt-1"
                          onClick={() => removeItem(item.product_id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                      <p className="text-xs text-muted-foreground -mt-0.5">{item.standardUser_name || 'Marketplace'}</p>
                    </div>

                    <div className="flex items-center justify-between mt-4">
                      {/* Price */}
                      <p className="font-heading font-bold text-base sm:text-lg text-primary">
                        R{item.price?.toLocaleString('en-ZA')}
                      </p>

                      {/* Quantity Selector */}
                      <div className="flex items-center bg-muted rounded-full shrink-0">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 rounded-full"
                          onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </Button>
                        <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 rounded-full"
                          onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Order Summary */}
        <div>
          <Card className="sticky top-24">
            <CardContent className="p-5 sm:p-6">
              <h2 className="font-heading font-bold text-lg mb-4">Summary</h2>
              
              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span className="font-medium text-foreground">R{total.toLocaleString('en-ZA')}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Delivery</span>
                  {deliveryFee === 0 ? (
                    <span className="font-medium text-primary">FREE</span>
                  ) : (
                    <span className="font-medium text-foreground">R{deliveryFee}</span>
                  )}
                </div>
                {deliveryFee > 0 && (
                  <p className="text-[11px] text-muted-foreground text-right bg-primary/5 rounded px-2 py-1">
                    Add <b>R{(500 - total).toLocaleString('en-ZA')}</b> more for FREE delivery
                  </p>
                )}
              </div>

              <Separator className="my-4" />

              <div className="flex justify-between font-heading font-bold text-lg mb-6">
                <span>Total</span>
                <span className="text-primary">R{grandTotal.toLocaleString('en-ZA')}</span>
              </div>

              <Button
                className="w-full h-12 rounded-full font-heading font-semibold gap-2"
                onClick={() => navigate('/checkout')}
              >
                Proceed to Checkout <ArrowRight className="w-4 h-4" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

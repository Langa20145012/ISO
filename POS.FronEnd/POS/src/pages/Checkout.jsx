import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, CreditCard, Lock, Loader2, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { apiClient } from '@/api/posApi';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/lib/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

// Format card number with spaces
const formatCard = (v) => v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
const formatExpiry = (v) => {
  const digits = v.replace(/\D/g, '').slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
};

const STEPS = ['Delivery', 'Payment', 'Confirm'];

export default function Checkout() {
  const { items, total, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(0); // 0=delivery, 1=payment, 2=processing/success
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);

  const [delivery, setDelivery] = useState({
    name: user?.full_name || '',
    email: user?.email || '',
    phone: '',
    city: '',
    address: '',
  });

  const [payment, setPayment] = useState({
    cardNumber: '',
    expiry: '',
    cvv: '',
    cardName: '',
  });

  const deliveryFee = total >= 500 ? 0 : 65;
  const grandTotal = total + deliveryFee;

  if (items.length === 0 && !success) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <p className="text-muted-foreground mb-4">Your cart is empty</p>
        <Link to="/shop"><Button variant="outline">Back to Shop</Button></Link>
      </div>
    );
  }

  const handlePlaceOrder = async () => {
    setProcessing(true);
    setStep(2);

    // Simulate payment processing delay
    await new Promise(res => setTimeout(res, 2500));

    const standardUserGroups = {};
    items.forEach(item => {
      const vid = item.standardUser_id || 'unknown';
      if (!standardUserGroups[vid]) standardUserGroups[vid] = [];
      standardUserGroups[vid].push(item);
    });

    const shippingAddress = `${delivery.name}, ${delivery.address}, ${delivery.city}, ${delivery.phone}`;

    await Promise.all(
      Object.entries(standardUserGroups).map(([standardUserId, standardUserItems]) =>
        apiClient.entities.Order.create({
          buyer_id: user?.id,
          buyer_name: delivery.name,
          buyer_email: delivery.email,
          standardUser_id: standardUserId,
          items: standardUserItems,
          total: standardUserItems.reduce((s, i) => s + i.price * i.quantity, 0),
          status: 'pending',
          shipping_address: shippingAddress,
        })
      )
    );

    clearCart();
    setProcessing(false);
    setSuccess(true);
  };

  // Success screen
  if (success) {
    return (
      <div className="max-w-md mx-auto px-4 py-12">
        <div className="bg-card border rounded-[1.5rem] p-8 sm:p-10 text-center shadow-sm">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200 }}>
            <div className="w-24 h-24 rounded-full bg-primary/10 mx-auto flex items-center justify-center mb-6">
              <CheckCircle2 className="w-12 h-12 text-primary" />
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <h2 className="font-heading font-bold text-2xl mb-2">Payment Successful!</h2>
            <p className="text-muted-foreground mb-2">Your order has been placed and confirmed.</p>
            <p className="text-sm text-muted-foreground mb-8">A confirmation will be sent to <span className="font-medium text-foreground">{delivery.email}</span></p>
            <div className="bg-muted/50 border rounded-xl p-4 mb-8 text-left">
              <div className="flex justify-between text-sm mb-1.5">
                <span className="text-muted-foreground">Amount Paid</span>
                <span className="font-heading font-bold text-primary text-lg">R{grandTotal.toLocaleString('en-ZA')}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Card</span>
                <span className="font-medium">Ã¢â‚¬Â¢Ã¢â‚¬Â¢Ã¢â‚¬Â¢Ã¢â‚¬Â¢ {payment.cardNumber.replace(/\s/g, '').slice(-4)}</span>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button variant="outline" className="flex-1 rounded-full h-11" onClick={() => navigate('/shop')}>Continue Shopping</Button>
              <Button className="flex-1 rounded-full gap-2 h-11" onClick={() => navigate('/orders')}>
                <ShoppingBag className="w-4 h-4" /> My Orders
              </Button>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  // Processing screen
  if (step === 2 && processing) {
    return (
      <div className="max-w-md mx-auto px-4 py-12">
        <div className="bg-card border rounded-[1.5rem] p-8 sm:p-10 text-center shadow-sm">
          <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
            <Loader2 className="w-12 h-12 text-primary mx-auto mb-6" />
          </motion.div>
          <h2 className="font-heading font-bold text-xl mb-2">Processing PaymentÃ¢â‚¬Â¦</h2>
          <p className="text-muted-foreground text-sm">Please wait, do not close this page.</p>
          <div className="mt-6 space-y-2 text-sm text-left bg-muted/50 border rounded-xl p-4 max-w-xs mx-auto">
            {['Verifying card details', 'Authorising payment', 'Confirming order'].map((msg, i) => (
              <motion.div key={msg} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.8 }}
                className="flex items-center gap-2 text-muted-foreground">
                <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                {msg}
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <Link to="/cart" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Cart
      </Link>
      <h1 className="font-heading font-bold text-2xl sm:text-3xl mb-6">Checkout</h1>

      {/* Step indicators */}
      <div className="flex items-center gap-2 mb-8">
        {STEPS.map((s, i) => (
          <React.Fragment key={s}>
            <div className={`flex items-center gap-2 text-sm font-medium transition-colors ${i <= step ? 'text-primary' : 'text-muted-foreground'}`}>
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${i < step ? 'bg-primary text-primary-foreground' : i === step ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                {i < step ? <CheckCircle2 className="w-3.5 h-3.5" /> : i + 1}
              </div>
              <span className="hidden sm:inline">{s}</span>
            </div>
            {i < STEPS.length - 1 && <div className={`flex-1 h-px transition-colors ${i < step ? 'bg-primary' : 'bg-border'}`} />}
          </React.Fragment>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6 lg:gap-8">
        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            {/* Step 0: Delivery */}
            {step === 0 && (
              <motion.div key="delivery" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
                <div className="bg-card rounded-xl border p-5 mb-4">
                  <h3 className="font-heading font-semibold mb-4">Delivery Details</h3>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Full Name</Label>
                      <Input required value={delivery.name} onChange={e => setDelivery({ ...delivery, name: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label>Email</Label>
                      <Input required type="email" value={delivery.email} onChange={e => setDelivery({ ...delivery, email: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label>Phone</Label>
                      <Input required value={delivery.phone} onChange={e => setDelivery({ ...delivery, phone: e.target.value })} placeholder="+27..." />
                    </div>
                    <div className="space-y-2">
                      <Label>City</Label>
                      <Input required value={delivery.city} onChange={e => setDelivery({ ...delivery, city: e.target.value })} />
                    </div>
                    <div className="sm:col-span-2 space-y-2">
                      <Label>Street Address</Label>
                      <Textarea required value={delivery.address} onChange={e => setDelivery({ ...delivery, address: e.target.value })} rows={2} />
                    </div>
                  </div>
                </div>
                <Button
                  className="w-full rounded-full font-heading font-semibold"
                  size="lg"
                  disabled={!delivery.name || !delivery.email || !delivery.phone || !delivery.city || !delivery.address}
                  onClick={() => setStep(1)}
                >
                  Continue to Payment
                </Button>
              </motion.div>
            )}

            {/* Step 1: Payment */}
            {step === 1 && (
              <motion.div key="payment" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="bg-card rounded-xl border p-5 mb-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-heading font-semibold">Payment Details</h3>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground bg-muted rounded-full px-3 py-1">
                      <Lock className="w-3 h-3" /> Simulated Ã¢â‚¬â€ test only
                    </div>
                  </div>

                  {/* Test card hint */}
                  <div className="bg-accent/10 border border-accent/30 rounded-lg p-3 mb-5 text-xs text-accent-foreground">
                    <p className="font-semibold mb-1">Test Card Details</p>
                    <p>Card: <span className="font-mono font-bold">4242 4242 4242 4242</span></p>
                    <p>Expiry: <span className="font-mono font-bold">12/28</span> &nbsp; CVV: <span className="font-mono font-bold">123</span></p>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Card Number</Label>
                      <div className="relative">
                        <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          placeholder="4242 4242 4242 4242"
                          value={payment.cardNumber}
                          onChange={e => setPayment({ ...payment, cardNumber: formatCard(e.target.value) })}
                          className="pl-10 font-mono"
                          maxLength={19}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Name on Card</Label>
                      <Input
                        placeholder="John Doe"
                        value={payment.cardName}
                        onChange={e => setPayment({ ...payment, cardName: e.target.value })}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Expiry Date</Label>
                        <Input
                          placeholder="MM/YY"
                          value={payment.expiry}
                          onChange={e => setPayment({ ...payment, expiry: formatExpiry(e.target.value) })}
                          maxLength={5}
                          className="font-mono"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>CVV</Label>
                        <Input
                          placeholder="123"
                          value={payment.cvv}
                          onChange={e => setPayment({ ...payment, cvv: e.target.value.replace(/\D/g, '').slice(0, 3) })}
                          maxLength={3}
                          className="font-mono"
                          type="password"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button variant="outline" className="rounded-full px-6" onClick={() => setStep(0)}>
                    <ArrowLeft className="w-4 h-4 mr-2" /> Back
                  </Button>
                  <Button
                    className="flex-1 rounded-full font-heading font-semibold gap-2"
                    size="lg"
                    disabled={payment.cardNumber.replace(/\s/g,'').length < 16 || payment.expiry.length < 5 || payment.cvv.length < 3 || !payment.cardName}
                    onClick={handlePlaceOrder}
                  >
                    <Lock className="w-4 h-4" /> Pay R{grandTotal.toLocaleString('en-ZA')}
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Order Summary sidebar */}
        <div>
          <div className="bg-card rounded-xl border p-5 sticky top-20">
            <h3 className="font-heading font-semibold mb-4">Order Summary</h3>
            <div className="space-y-3 mb-4">
              {items.map(item => (
                <div key={item.product_id} className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-muted overflow-hidden shrink-0">
                    {item.image_url && <img src={item.image_url} alt="" className="w-full h-full object-cover" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium line-clamp-1">{item.title}</p>
                    <p className="text-xs text-muted-foreground">Ãƒâ€”{item.quantity}</p>
                  </div>
                  <p className="text-xs font-semibold">R{(item.price * item.quantity).toLocaleString('en-ZA')}</p>
                </div>
              ))}
            </div>
            <Separator className="my-3" />
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>R{total.toLocaleString('en-ZA')}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Delivery</span><span className="text-primary font-medium">{deliveryFee === 0 ? 'FREE' : `R${deliveryFee}`}</span></div>
            </div>
            <Separator className="my-3" />
            <div className="flex justify-between font-heading font-bold text-lg">
              <span>Total</span>
              <span className="text-primary">R{grandTotal.toLocaleString('en-ZA')}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
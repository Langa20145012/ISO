import React, { useState, useEffect } from 'react';
import { Clock, Truck, CheckCircle2, XCircle, ShoppingBag, ChevronDown, Shield, Mail, Loader2, KeyRound, RefreshCw } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { apiClient } from '@/api/posApi';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/lib/AuthContext';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { useToast } from '@/hooks/use-toast';
import { useStoreProfileGuard } from '@/hooks/useStoreProfileGuard';
import { motion, AnimatePresence } from 'framer-motion';

const statusConfig = {
  pending:   { label: 'Pending',   icon: Clock,        class: 'bg-accent/20 text-accent-foreground border-accent/30' },
  shipped:   { label: 'Shipped',   icon: Truck,        class: 'bg-blue-500/10 text-blue-700 border-blue-500/20' },
  delivered: { label: 'Delivered', icon: CheckCircle2, class: 'bg-primary/10 text-primary border-primary/20' },
  cancelled: { label: 'Cancelled', icon: XCircle,      class: 'bg-destructive/10 text-destructive border-destructive/20' },
};

const getTransitions = (role) => {
  if (role === 'delivery') {
    return { pending: ['delivered'], delivered: [] };
  }
  return {
    pending:   ['shipped', 'cancelled'],
    shipped:   ['delivered', 'cancelled'],
    delivered: [],
    cancelled: [],
  };
};

/* Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
   Delivery Confirmation Modal
Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ */
function DeliveryCodeModal({ order, currentUser, onClose, onConfirmed }) {
  const [step, setStep] = useState('sending'); // 'sending' | 'entry' | 'verifying'
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  // Kick off code generation as soon as the modal opens
  React.useEffect(() => {
    sendCode();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sendCode = async () => {
    setStep('sending');
    setError('');
    try {
      await apiClient.entities.Order.initiateDelivery(order.id);
      setStep('entry');
    } catch (err) {
      setError(err.message || 'Failed to send code. Please try again.');
      setStep('entry'); // still let them try; code might have been stored
    }
  };

  const handleConfirm = async () => {
    if (!code.trim()) {
      setError('Please enter the confirmation code.');
      return;
    }
    setStep('verifying');
    setError('');
    try {
      await apiClient.entities.Order.confirmDelivery(
        order.id, 
        code.trim(), 
        currentUser?.id, 
        currentUser?.full_name
      );
      onConfirmed();
    } catch (err) {
      setError(err.message || 'Invalid code. Please try again.');
      setStep('entry');
    }
  };

  return (
    /* Backdrop */
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 20 }}
          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          className="w-full max-w-md bg-card border border-border rounded-2xl shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="bg-gradient-to-br from-primary/90 to-primary p-6 text-primary-foreground">
            <div className="flex items-center gap-3 mb-1">
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-heading font-bold text-lg leading-tight">Delivery Confirmation</h2>
                <p className="text-primary-foreground/70 text-xs">Proof-of-Delivery Code Required</p>
              </div>
            </div>
          </div>

          {/* Body */}
          <div className="p-6 space-y-5">
            {/* Order Summary */}
            <div className="rounded-xl bg-muted/50 border p-4 text-sm space-y-1">
              <p className="font-semibold text-foreground">{order.buyer_name || 'Customer'}</p>
              <p className="text-muted-foreground">{order.buyer_email}</p>
              <p className="text-primary font-bold text-base">R{order.total_amount?.toLocaleString('en-ZA')}</p>
            </div>

            {step === 'sending' ? (
              <div className="flex flex-col items-center gap-3 py-4">
                <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
                  <Mail className="w-7 h-7 text-primary animate-pulse" />
                </div>
                <p className="font-semibold text-foreground text-center">Sending code to buyerÃ¢â‚¬Â¦</p>
                <p className="text-sm text-muted-foreground text-center">
                  A 6-digit confirmation code is being emailed to <strong>{order.buyer_email}</strong>.
                </p>
                <Loader2 className="w-5 h-5 text-primary animate-spin" />
              </div>
            ) : (
              <>
                <div className="flex items-start gap-3 rounded-xl bg-blue-500/10 border border-blue-500/20 p-4">
                  <Mail className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-semibold text-blue-800 dark:text-blue-300">Code sent to buyer</p>
                    <p className="text-blue-700/70 dark:text-blue-400/70 mt-0.5">
                      Ask the buyer to check their email at <strong>{order.buyer_email}</strong> and share the 6-digit code with you.
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold flex items-center gap-2">
                    <KeyRound className="w-4 h-4 text-primary" />
                    Enter Buyer's Confirmation Code
                  </label>
                  <Input
                    id="delivery-code-input"
                    type="text"
                    inputMode="numeric"
                    maxLength={10}
                    placeholder="e.g. 483291"
                    value={code}
                    onChange={(e) => {
                      setCode(e.target.value);
                      setError('');
                    }}
                    onKeyDown={(e) => e.key === 'Enter' && handleConfirm()}
                    className="text-center text-2xl font-mono tracking-[0.4em] h-14 bg-background border-border"
                    autoFocus
                    disabled={step === 'verifying'}
                  />
                  {error && (
                    <p className="text-sm text-destructive flex items-center gap-1.5">
                      <XCircle className="w-4 h-4 shrink-0" />
                      {error}
                    </p>
                  )}
                </div>

                <p className="text-xs text-muted-foreground text-center">
                  The code expires in 30 minutes. Need a new one?{' '}
                  <button
                    type="button"
                    onClick={sendCode}
                    className="text-primary underline underline-offset-2 inline-flex items-center gap-1"
                  >
                    <RefreshCw className="w-3 h-3" /> Resend
                  </button>
                </p>
              </>
            )}
          </div>

          {/* Footer */}
          {step !== 'sending' && (
            <div className="px-6 pb-6 flex gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onClick={onClose}
                disabled={step === 'verifying'}
              >
                Cancel
              </Button>
              <Button
                className="flex-1 gap-2"
                onClick={handleConfirm}
                disabled={step === 'verifying' || !code.trim()}
              >
                {step === 'verifying' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    VerifyingÃ¢â‚¬Â¦
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    Confirm Delivery
                  </>
                )}
              </Button>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
   Main Orders Page
Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ */
export default function StandardUserOrders() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { toast: notify } = useToast();
  const [filterStatus, setFilterStatus] = useState('all');
  useStoreProfileGuard();

  // Guard: delivery users must fill in vehicle type + registration before accessing orders
  useEffect(() => {
    if (!user?.id || user?.role !== 'delivery') return;
    let cancelled = false;
    apiClient.auth.getDeliveryProfile(user.id)
      .then((profile) => {
        if (cancelled) return;
        const incomplete = !profile || !profile.vehicleType || !profile.registrationNumber;
        if (incomplete) {
          notify({
            title: 'Complete your delivery profile first',
            description: 'Please fill in your vehicle type and registration number before accessing orders.',
            variant: 'destructive',
          });
          navigate('/standardUser/delivery-profile');
        }
      })
      .catch(() => {
        if (cancelled) return;
        notify({
          title: 'Complete your delivery profile first',
          description: 'Please fill in your vehicle details before accessing orders.',
          variant: 'destructive',
        });
        navigate('/standardUser/delivery-profile');
      });
    return () => { cancelled = true; };
  }, [user?.id, user?.role]);

  // Track which order has the POD modal open
  const [podOrder, setPodOrder] = useState(null);

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['standardUser-orders', user?.id, user?.role],
    queryFn: () => {
      const filterParams = user?.role === 'delivery' ? {} : { standardUser_id: user?.id };
      return apiClient.entities.Order.filter(filterParams, '-created_date', 100);
    },
    enabled: !!user?.id,
  });

  /* Regular (non-delivery) status update */
  const updateStatus = async (orderId, newStatus) => {
    await apiClient.entities.Order.update(orderId, { status: newStatus });
    toast.success(`Order marked as ${newStatus}`);
    queryClient.invalidateQueries({ queryKey: ['standardUser-orders'] });
  };

  /* Delivery person clicks "Mark as Delivered" Ã¢â€ â€™ open POD modal */
  const handleMarkDelivered = (order) => {
    setPodOrder(order);
  };

  /* POD flow completed successfully */
  const handlePodConfirmed = () => {
    setPodOrder(null);
    toast.success('Delivery confirmed! Order marked as delivered.');
    queryClient.invalidateQueries({ queryKey: ['standardUser-orders'] });
  };

  const roleFilteredOrders = user?.role === 'delivery'
    ? orders.filter(o => o.status === 'pending' || o.status === 'delivered')
    : orders;

  const filteredOrders = roleFilteredOrders.filter(
    o => filterStatus === 'all' || o.status === filterStatus,
  );

  const visibleStatuses = Object.keys(statusConfig).filter(
    key => user?.role !== 'delivery' || key === 'pending' || key === 'delivered',
  );

  return (
    <div>
      {/* POD Modal */}
      {podOrder && (
        <DeliveryCodeModal
          order={podOrder}
          currentUser={user}
          onClose={() => setPodOrder(null)}
          onConfirmed={handlePodConfirmed}
        />
      )}

      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading font-bold text-2xl sm:text-3xl">Orders</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Showing {filteredOrders.length} order{filteredOrders.length !== 1 ? 's' : ''}
          </p>
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 hide-scrollbar">
          <Button
            variant={filterStatus === 'all' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilterStatus('all')}
            className="rounded-full shrink-0"
          >
            All
          </Button>
          {visibleStatuses.map(key => (
            <Button
              key={key}
              variant={filterStatus === key ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterStatus(key)}
              className="rounded-full shrink-0"
            >
              {statusConfig[key].label}
            </Button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array(6).fill(0).map((_, i) => (
            <div key={i} className="bg-card rounded-xl border p-5 animate-pulse">
              <div className="h-4 bg-muted rounded w-1/4 mb-3" />
              <div className="h-3 bg-muted rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="text-center py-20 bg-card rounded-xl border">
          <ShoppingBag className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
          <h2 className="font-heading font-semibold text-lg mb-2">No orders found</h2>
          <p className="text-muted-foreground text-sm">No orders match the current filter.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredOrders.map((order, i) => {
            const cfg = statusConfig[order.status] || statusConfig.pending;
            const StatusIcon = cfg.icon;

            /* For delivery role: only show "Mark as Delivered" when pending */
            const isDeliveryRole = user?.role === 'delivery';
            const canMarkDelivered = isDeliveryRole && order.status === 'pending';

            /* For non-delivery roles, use normal dropdown */
            const nextStatuses = !isDeliveryRole
              ? (getTransitions(user?.role)[order.status] || [])
              : [];

            return (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="bg-card rounded-xl border overflow-hidden"
              >
                <div className="p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                    <div>
                      <p className="font-heading font-semibold text-sm">{order.buyer_name || 'Customer'}</p>
                      <p className="text-xs text-muted-foreground">{order.buyer_email}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {order.created_date && format(new Date(order.created_date), 'MMM d, yyyy Ã‚Â· h:mm a')}
                      </p>
                      {order.status === 'delivered' && order.delivery_agent_name && (
                        <p className="text-xs font-medium text-primary mt-1 flex items-center gap-1">
                          <Truck className="w-3 h-3" />
                          Delivered by {order.delivery_agent_name}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 flex-wrap justify-end">
                      <Badge className={`${cfg.class} border gap-1`}>
                        <StatusIcon className="w-3 h-3" />
                        {cfg.label}
                      </Badge>

                      {/* Delivery Role: POD Button */}
                      {canMarkDelivered && (
                        <Button
                          size="sm"
                          className="gap-1.5 h-7 bg-primary hover:bg-primary/90"
                          onClick={() => handleMarkDelivered(order)}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Mark Delivered
                        </Button>
                      )}

                      {/* User: waiting for code entry */}
                      {order.has_pending_delivery_code && order.status !== 'delivered' && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-1.5 h-7 border-amber-500 text-amber-600 hover:bg-amber-50"
                          onClick={() => handleMarkDelivered(order)}
                        >
                          <KeyRound className="w-3 h-3" />
                          Enter Code
                        </Button>
                      )}

                      {/* Non-delivery roles: Dropdown */}
                      {!isDeliveryRole && nextStatuses.length > 0 && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="sm" className="gap-1 h-7">
                              Update <ChevronDown className="w-3 h-3" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent>
                            {nextStatuses.map(status => {
                              const s = statusConfig[status];
                              const SIcon = s.icon;
                              return (
                                <DropdownMenuItem 
                                  key={status} 
                                  onClick={() => status === 'delivered' ? handleMarkDelivered(order) : updateStatus(order.id, status)}
                                >
                                  <SIcon className="w-4 h-4 mr-2" />
                                  Mark as {s.label}
                                </DropdownMenuItem>
                              );
                            })}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2 mb-4">
                    {order.items?.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-muted overflow-hidden shrink-0">
                          {item.product_image_url && (
                            <img src={item.product_image_url} alt="" className="w-full h-full object-cover" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium line-clamp-1">{item.product_title}</p>
                          <p className="text-xs text-muted-foreground">
                            Qty: {item.quantity} Ãƒâ€” R{item.unit_price?.toLocaleString('en-ZA')}
                          </p>
                        </div>
                        <p className="text-sm font-semibold">
                          R{(item.unit_price * item.quantity).toLocaleString('en-ZA')}
                        </p>
                      </div>
                    ))}
                  </div>

                  {order.delivery_address && (
                    <p className="text-xs text-muted-foreground mb-3">Ã°Å¸â€œÂ {order.delivery_address}</p>
                  )}

                  {/* POD pending indicator */}
                  {order.has_pending_delivery_code && order.status !== 'delivered' && (
                    <div className="flex items-center gap-2 text-xs text-amber-600 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 rounded-lg px-3 py-2 mb-3">
                      <Shield className="w-3.5 h-3.5 shrink-0" />
                      Delivery code sent to buyer Ã¢â‚¬â€ awaiting confirmation
                    </div>
                  )}

                  <div className="flex justify-between items-center pt-3 border-t">
                    <span className="text-sm text-muted-foreground">Order Total</span>
                    <span className="font-heading font-bold text-primary text-lg">
                      R{order.total_amount?.toLocaleString('en-ZA')}
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
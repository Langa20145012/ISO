import React, { useState } from 'react';
import { Package, Clock, Truck, CheckCircle2, XCircle, Calendar, MapPin, Phone, MessageSquare, Wrench, Star } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { apiClient } from '@/api/posApi';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/lib/AuthContext';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

const statusConfig = {
  pending: { label: 'Pending', icon: Clock, class: 'bg-accent/20 text-accent-foreground border-accent/30' },
  shipped: { label: 'Shipped', icon: Truck, class: 'bg-blue-500/10 text-blue-700 border-blue-500/20' },
  delivered: { label: 'Delivered', icon: CheckCircle2, class: 'bg-primary/10 text-primary border-primary/20' },
  cancelled: { label: 'Cancelled', icon: XCircle, class: 'bg-destructive/10 text-destructive border-destructive/20' },
};

const bookingStatusConfig = {
  Pending: { label: 'Pending', icon: Clock, class: 'bg-amber-500/10 text-amber-700 border-amber-500/20' },
  Accepted: { label: 'Accepted', icon: CheckCircle2, class: 'bg-blue-500/10 text-blue-700 border-blue-500/20' },
  Completed: { label: 'Completed', icon: CheckCircle2, class: 'bg-primary/10 text-primary border-primary/20' },
  Rejected: { label: 'Rejected', icon: XCircle, class: 'bg-destructive/10 text-destructive border-destructive/20' },
};

/* Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
   Service Completion Rating Popup Modal
Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ */
function ServiceRatingPopupModal({ booking, onClose, onSubmit, isSubmitting, currentRating, setCurrentRating, currentComment, setCurrentComment }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
    >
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
              <Star className="w-5 h-5 fill-white text-white" />
            </div>
            <div>
              <h2 className="font-heading font-bold text-lg leading-tight">Rate Service</h2>
              <p className="text-primary-foreground/70 text-xs">Share your experience</p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          <div className="text-sm leading-relaxed text-muted-foreground">
            There was a service performed by <strong className="text-foreground">{booking.standardUserName || 'your professional'}</strong> for <strong className="text-foreground">"{booking.serviceTitle}"</strong>.
            <p className="mt-2 text-sm text-foreground">
              Please rate the service so we could provide a better service in future.
            </p>
          </div>

          <div className="flex flex-col items-center justify-center gap-2 py-2 bg-muted/30 border rounded-xl">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Tap to Rate</span>
            <div className="flex items-center gap-2">
              {Array(5).fill(0).map((_, idx) => {
                const starVal = idx + 1;
                return (
                  <button
                    type="button"
                    key={idx}
                    onClick={() => setCurrentRating(starVal)}
                    className="transition-transform hover:scale-125 active:scale-90"
                  >
                    <Star
                      className={`w-8 h-8 ${
                        starVal <= currentRating
                          ? 'text-amber-500 fill-amber-500 drop-shadow-sm'
                          : 'text-muted-foreground/30'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="popup-comment" className="text-xs font-semibold text-foreground">
              Review Comments (optional)
            </label>
            <textarea
              id="popup-comment"
              className="w-full bg-background border border-border rounded-xl p-3 text-sm h-20 resize-none focus:outline-none focus:ring-2 focus:ring-primary/50 transition-shadow"
              placeholder="How was the job? What did you like?"
              value={currentComment}
              onChange={(e) => setCurrentComment(e.target.value)}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 pb-6 flex gap-3">
          <button
            type="button"
            className="flex-1 px-4 py-2.5 text-sm font-semibold text-muted-foreground bg-muted/50 hover:bg-muted/80 rounded-xl transition-colors"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="flex-1 px-4 py-2.5 text-sm font-semibold text-primary-foreground bg-primary hover:bg-primary/95 rounded-xl transition-colors flex items-center justify-center gap-1.5 shadow-md shadow-primary/20"
            onClick={onSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <span className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
            ) : (
              'Submit Review'
            )}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function BuyerOrders() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('products');
  const queryClient = useQueryClient();
  const [currentRating, setCurrentRating] = useState(5);
  const [currentComment, setCurrentComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [skippedBookings, setSkippedBookings] = useState([]);
  const [popupBooking, setPopupBooking] = useState(null);
  const [ratingBookingId, setRatingBookingId] = useState(null);

  const handleSubmitRating = async (bookingId) => {
    setIsSubmitting(true);
    try {
      await apiClient.entities.Service.rateRequest(bookingId, currentRating, currentComment);
      toast.success('Thank you! Your rating has been submitted.');
      setPopupBooking(null);
      setRatingBookingId(null);
      setCurrentComment('');
      setCurrentRating(5);
      queryClient.invalidateQueries({ queryKey: ['buyer-bookings'] });
    } catch (err) {
      toast.error(err.message || 'Failed to submit rating.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const { data: orders = [], isLoading: isLoadingOrders } = useQuery({
    queryKey: ['buyer-orders', user?.id],
    queryFn: () => apiClient.entities.Order.filter({ buyer_id: user?.id }, '-created_date', 50),
    enabled: !!user?.id && activeTab === 'products',
  });

  const { data: bookings = [], isLoading: isLoadingBookings } = useQuery({
    queryKey: ['buyer-bookings', user?.id],
    queryFn: () => apiClient.entities.Service.filterRequests({ buyer_id: user?.id }),
    enabled: !!user?.id,
  });

  React.useEffect(() => {
    if (isLoadingBookings || bookings.length === 0) return;
    
    const unrated = bookings.find(
      (b) => b.status === 'Completed' && !b.rating && !skippedBookings.includes(b.id)
    );
    
    if (unrated) {
      setPopupBooking(unrated);
    } else {
      setPopupBooking(null);
    }
  }, [bookings, isLoadingBookings, skippedBookings]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-8 py-8 sm:py-10 bg-card border rounded-[2rem] shadow-sm my-6 sm:my-8 font-body">
      <AnimatePresence>
        {popupBooking && (
          <ServiceRatingPopupModal
            booking={popupBooking}
            onClose={() => {
              setSkippedBookings(prev => [...prev, popupBooking.id]);
              setPopupBooking(null);
            }}
            onSubmit={() => handleSubmitRating(popupBooking.id)}
            isSubmitting={isSubmitting}
            currentRating={currentRating}
            setCurrentRating={setCurrentRating}
            currentComment={currentComment}
            setCurrentComment={setCurrentComment}
          />
        )}
      </AnimatePresence>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-heading font-bold text-2xl sm:text-3xl mb-1">My Bookings & Orders</h1>
          <p className="text-muted-foreground text-sm">
            {activeTab === 'products' 
              ? `${orders.length} Order${orders.length !== 1 ? 's' : ''}` 
              : `${bookings.length} Service Request${bookings.length !== 1 ? 's' : ''}`
            }
          </p>
        </div>

        {/* Tab Selector */}
        <div className="flex bg-muted/60 p-1 rounded-full border shrink-0 max-w-xs self-start sm:self-auto shadow-inner">
          <button
            onClick={() => setActiveTab('products')}
            className={`flex-1 px-4 py-2 text-xs font-semibold rounded-full transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'products'
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Package className="w-3.5 h-3.5" /> Products
          </button>
          <button
            onClick={() => setActiveTab('services')}
            className={`flex-1 px-4 py-2 text-xs font-semibold rounded-full transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'services'
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Wrench className="w-3.5 h-3.5" /> Services
          </button>
        </div>
      </div>

      {activeTab === 'products' ? (
        /* PRODUCT ORDERS TAB */
        isLoadingOrders ? (
          <div className="space-y-4">
            {Array(3).fill(0).map((_, i) => (
              <div key={i} className="bg-card rounded-xl border p-5 animate-pulse">
                <div className="h-4 bg-muted rounded w-1/4 mb-3" />
                <div className="h-3 bg-muted rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-20 h-20 rounded-full bg-muted mx-auto flex items-center justify-center mb-6">
              <Package className="w-10 h-10 text-muted-foreground/50" />
            </div>
            <h2 className="font-heading font-bold text-xl mb-2">No orders yet</h2>
            <p className="text-muted-foreground text-sm">Your orders will appear here once you make a purchase.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order, i) => {
              const cfg = statusConfig[order.status] || statusConfig.pending;
              const StatusIcon = cfg.icon;
              return (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="bg-card rounded-xl border overflow-hidden shadow-sm hover:shadow transition-shadow"
                >
                  <div className="p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                      <div>
                        <p className="text-xs font-semibold text-foreground">Order #{order.id?.slice(-8)}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {order.created_date && format(new Date(order.created_date), 'MMM d, yyyy Ã‚Â· h:mm a')}
                        </p>
                      </div>
                      <Badge className={`${cfg.class} border gap-1`}>
                        <StatusIcon className="w-3 h-3" />
                        {cfg.label}
                      </Badge>
                    </div>

                    <div className="space-y-2">
                      {order.items?.map((item, idx) => (
                        <div key={idx} className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-muted overflow-hidden shrink-0">
                            {item.product_image_url && <img src={item.product_image_url} alt="" className="w-full h-full object-cover" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium line-clamp-1">{item.product_title}</p>
                            <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                          </div>
                          <p className="text-sm font-semibold">R{(item.unit_price * item.quantity).toLocaleString('en-ZA')}</p>
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-between items-center mt-4 pt-3 border-t">
                      <span className="text-sm text-muted-foreground">Total</span>
                      <span className="font-heading font-bold text-primary">R{order.total_amount?.toLocaleString('en-ZA')}</span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )
      ) : (
        /* SERVICE BOOKINGS TAB */
        isLoadingBookings ? (
          <div className="space-y-4">
            {Array(3).fill(0).map((_, i) => (
              <div key={i} className="bg-card rounded-xl border p-5 animate-pulse">
                <div className="h-4 bg-muted rounded w-1/4 mb-3" />
                <div className="h-3 bg-muted rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-20 h-20 rounded-full bg-muted mx-auto flex items-center justify-center mb-6">
              <Wrench className="w-10 h-10 text-muted-foreground/50" />
            </div>
            <h2 className="font-heading font-bold text-xl mb-2">No bookings yet</h2>
            <p className="text-muted-foreground text-sm">Your service bookings will appear here once you request a service.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking, i) => {
              const cfg = bookingStatusConfig[booking.status] || bookingStatusConfig.Pending;
              const StatusIcon = cfg.icon;

              let displayNotes = booking.notes || '';
              let displayAddress = '';
              let displayPhone = '';

              if (booking.notes?.includes('What is needed:')) {
                const lines = booking.notes.split('\n');
                displayNotes = lines.find(l => l.startsWith('What is needed:'))?.replace('What is needed:', '').trim() || booking.notes;
                displayAddress = lines.find(l => l.startsWith('Address:'))?.replace('Address:', '').trim() || '';
                displayPhone = lines.find(l => l.startsWith('Phone Number:'))?.replace('Phone Number:', '').trim() || '';
              }

              return (
                <motion.div
                  key={booking.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="bg-card rounded-xl border overflow-hidden shadow-sm hover:shadow transition-shadow"
                >
                  <div className="p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                      <div>
                        <h3 className="font-heading font-bold text-base text-foreground leading-tight">{booking.serviceTitle}</h3>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Provided by <strong>{booking.standardUserName || 'Professional'}</strong>
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Requested on {booking.createdDate && format(new Date(booking.createdDate), 'MMM d, yyyy Ã‚Â· h:mm a')}
                        </p>
                      </div>
                      <Badge className={`${cfg.class} border gap-1`}>
                        <StatusIcon className="w-3 h-3" />
                        {cfg.label}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-b py-3 my-3">
                      <div className="space-y-2 text-xs">
                        {booking.scheduledDate && (
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Calendar className="w-4 h-4 text-primary shrink-0" />
                            <span>
                              Preferred Date: <strong>{format(new Date(booking.scheduledDate), 'MMM d, yyyy')}</strong>
                            </span>
                          </div>
                        )}
                        {displayAddress && (
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <MapPin className="w-4 h-4 text-primary shrink-0" />
                            <span className="truncate">Address: <strong>{displayAddress}</strong></span>
                          </div>
                        )}
                        {displayPhone && (
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Phone className="w-4 h-4 text-primary shrink-0" />
                            <span>Phone: <strong>{displayPhone}</strong></span>
                          </div>
                        )}
                      </div>

                      <div className="bg-muted/40 rounded-xl p-3 border flex flex-col justify-center">
                        <p className="text-[10px] font-bold text-foreground mb-1 flex items-center gap-1 uppercase tracking-wider">
                          <MessageSquare className="w-3.5 h-3.5 text-primary" />
                          Requirements
                        </p>
                        <p className="text-xs text-muted-foreground leading-relaxed italic">
                          "{displayNotes || 'No specific requirements mentioned'}"
                        </p>
                      </div>
                    </div>

                    {/* Rating and review feedback section */}
                    {booking.status === 'Completed' && (
                      <div className="border-t border-dashed pt-3 mt-3">
                        {booking.rating ? (
                          <div className="bg-primary/5 rounded-xl p-4 border border-primary/10">
                            <div className="flex items-center gap-1.5 mb-1.5">
                              <span className="text-xs font-semibold text-muted-foreground mr-1">Your Rating:</span>
                              {Array(5).fill(0).map((_, idx) => {
                                const starVal = idx + 1;
                                return (
                                  <Star
                                    key={idx}
                                    className={`w-4 h-4 ${
                                      starVal <= booking.rating
                                        ? 'text-amber-500 fill-amber-500'
                                        : 'text-muted/40'
                                    }`}
                                  />
                                );
                              })}
                            </div>
                            {booking.reviewComment && (
                              <p className="text-xs text-muted-foreground italic leading-relaxed">
                                "{booking.reviewComment}"
                              </p>
                            )}
                          </div>
                        ) : (
                          ratingBookingId === booking.id ? (
                            <div className="bg-muted/40 rounded-xl p-4 border space-y-3">
                              <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
                                Rate this service
                              </h4>
                              
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-muted-foreground">Select Stars:</span>
                                <div className="flex items-center gap-1">
                                  {Array(5).fill(0).map((_, idx) => {
                                    const starVal = idx + 1;
                                    return (
                                      <button
                                        type="button"
                                        key={idx}
                                        onClick={() => setCurrentRating(starVal)}
                                        className="transition-transform hover:scale-110 active:scale-95"
                                      >
                                        <Star
                                          className={`w-5 h-5 ${
                                            starVal <= currentRating
                                              ? 'text-amber-500 fill-amber-500'
                                              : 'text-muted-foreground/30'
                                          }`}
                                        />
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              <div className="space-y-1">
                                <label htmlFor={`comment-${booking.id}`} className="text-xs text-muted-foreground block">
                                  Review Comment (optional):
                                </label>
                                <textarea
                                  id={`comment-${booking.id}`}
                                  className="w-full bg-background border rounded-lg p-2 text-xs h-16 resize-none focus:outline-none focus:ring-1 focus:ring-primary"
                                  placeholder="What was your experience? How can they improve?"
                                  value={currentComment}
                                  onChange={(e) => setCurrentComment(e.target.value)}
                                />
                              </div>

                              <div className="flex items-center gap-2 justify-end">
                                <button
                                  type="button"
                                  disabled={isSubmitting}
                                  onClick={() => setRatingBookingId(null)}
                                  className="px-3 py-1.5 text-xs font-medium text-muted-foreground bg-background hover:bg-muted/50 rounded-lg border transition-colors"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  disabled={isSubmitting}
                                  onClick={() => handleSubmitRating(booking.id)}
                                  className="px-3 py-1.5 text-xs font-semibold text-primary-foreground bg-primary hover:bg-primary/90 rounded-lg transition-colors flex items-center gap-1.5"
                                >
                                  {isSubmitting && <span className="w-3 h-3 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />}
                                  Submit Review
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex justify-between items-center bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/20 rounded-xl p-3">
                              <span className="text-xs text-amber-700 dark:text-amber-400">
                                This job is completed! Please leave your rating and review.
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  setRatingBookingId(booking.id);
                                  setCurrentRating(5);
                                  setCurrentComment('');
                                }}
                                className="px-3 py-1.5 text-xs font-semibold text-amber-700 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 rounded-lg transition-colors flex items-center gap-1"
                              >
                                <Star className="w-3.5 h-3.5 fill-amber-700" />
                                Rate Service
                              </button>
                            </div>
                          )
                        )}
                      </div>
                    )}

                    <div className="flex justify-between items-center pt-2">
                      <span className="text-sm text-muted-foreground">Status / Agreed Price</span>
                      <span className="font-heading font-extrabold text-[#15803d] text-lg">
                        {booking.agreedPrice ? `R${booking.agreedPrice.toLocaleString('en-ZA')}` : 'Awaiting Quote'}
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )
      )}
    </div>
  );
}
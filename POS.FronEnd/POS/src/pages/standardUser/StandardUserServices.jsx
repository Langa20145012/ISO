import React, { useState } from 'react';
import { Plus, Pencil, Trash2, Wrench, Calendar, MapPin, Phone, Check, X, CheckCircle, Shield, Mail, Loader2, KeyRound, RefreshCw, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { apiClient } from '@/api/posApi';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/lib/AuthContext';
import { Navigate } from 'react-router-dom';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import ServiceDrawer from '@/components/standardUser/ServiceDrawer';
import { useStoreProfileGuard } from '@/hooks/useStoreProfileGuard';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';

const categoryLabels = {
  plumbing: 'Plumbing', electrical: 'Electrical', mechanic: 'Mechanic',
  cleaning: 'Cleaning', carpentry: 'Carpentry', painting: 'Painting', 
  landscaping: 'Landscaping', security: 'Security', 'it-support': 'IT Support', 
  tutoring: 'Tutoring', other: 'Other',
};

/* Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
   Service Completion Confirmation Modal
Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ */
function ServiceCompletionCodeModal({ booking, onClose, onConfirmed }) {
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
      await apiClient.entities.Service.initiateCompletion(booking.id);
      setStep('entry');
    } catch (err) {
      setError(err.message || 'Failed to send code. Please try again.');
      setStep('entry'); // still let them try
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
      await apiClient.entities.Service.confirmCompletion(booking.id, code.trim());
      onConfirmed();
    } catch (err) {
      setError(err.message || 'Invalid code. Please try again.');
      setStep('entry');
    }
  };

  return (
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
                <h2 className="font-heading font-bold text-lg leading-tight">Service Job Completion</h2>
                <p className="text-primary-foreground/70 text-xs">Proof-of-Completion Code Required</p>
              </div>
            </div>
          </div>

          {/* Body */}
          <div className="p-6 space-y-5">
            {/* Summary */}
            <div className="rounded-xl bg-muted/50 border p-4 text-sm space-y-1">
              <p className="font-semibold text-foreground">{booking.serviceTitle || 'Service Job'}</p>
              <p className="text-muted-foreground">Customer ID: {booking.buyerId}</p>
              <p className="text-primary font-bold text-base">
                {booking.agreedPrice ? `R${booking.agreedPrice.toLocaleString('en-ZA')}` : 'Quote Pending'}
              </p>
            </div>

            {step === 'sending' ? (
              <div className="flex flex-col items-center gap-3 py-4">
                <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
                  <Mail className="w-7 h-7 text-primary animate-pulse" />
                </div>
                <p className="font-semibold text-foreground text-center">Sending code to clientÃ¢â‚¬Â¦</p>
                <p className="text-sm text-muted-foreground text-center">
                  A 6-digit confirmation code is being sent to the client.
                </p>
                <Loader2 className="w-5 h-5 text-primary animate-spin" />
              </div>
            ) : (
              <>
                <div className="flex items-start gap-3 rounded-xl bg-blue-500/10 border border-blue-500/20 p-4">
                  <Mail className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-semibold text-blue-800 dark:text-blue-300">Code sent to client</p>
                    <p className="text-blue-700/70 dark:text-blue-400/70 mt-0.5">
                      Ask the client to check their email and share the 6-digit completion code with you.
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold flex items-center gap-2">
                    <KeyRound className="w-4 h-4 text-primary" />
                    Enter Client's Confirmation Code
                  </label>
                  <Input
                    id="completion-code-input"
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
                    <CheckCircle className="w-4 h-4" />
                    Confirm Completion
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

export default function StandardUserServices() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('services'); // 'services' | 'bookings'
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editService, setEditService] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [filterCategory, setFilterCategory] = useState('all');
  const [completionBooking, setCompletionBooking] = useState(null);
  useStoreProfileGuard();

  if (user?.role === 'delivery') {
    return <Navigate to="/standardUser/orders" replace />;
  }

  // Fetch StandardUser Services
  const { data: services = [], isLoading: isLoadingServices } = useQuery({
    queryKey: ['standardUser-services', user?.id, user?.role],
    queryFn: () => {
      const filter = user?.role === 'admin' ? {} : { standardUser_id: user?.id };
      return apiClient.entities.Service.filter(filter, '-created_date', 100);
    },
    enabled: !!user?.id && activeTab === 'services',
  });

  // Fetch Service Bookings/Requests
  const { data: bookings = [], isLoading: isLoadingBookings } = useQuery({
    queryKey: ['standardUser-bookings', user?.id, user?.role],
    queryFn: () => {
      const filter = user?.role === 'admin' ? {} : { standardUser_id: user?.id };
      return apiClient.entities.Service.filterRequests(filter);
    },
    enabled: !!user?.id && activeTab === 'bookings',
  });

  const handleEdit = (service) => {
    setEditService(service);
    setDrawerOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    await apiClient.entities.Service.delete(deleteId);
    toast.success('Service deleted');
    setDeleteId(null);
    queryClient.invalidateQueries({ queryKey: ['standardUser-services'] });
  };

  const handleUpdateStatus = async (bookingId, newStatus) => {
    try {
      await apiClient.entities.Service.updateRequestStatus(bookingId, newStatus);
      toast.success(`Booking status updated to ${newStatus}`);
      queryClient.invalidateQueries({ queryKey: ['standardUser-bookings'] });
    } catch (err) {
      toast.error(err.message || 'Failed to update status');
    }
  };

  const refreshServices = () => queryClient.invalidateQueries({ queryKey: ['standardUser-services'] });

  const filteredServices = services.filter(s => filterCategory === 'all' || s.category === filterCategory);

  return (
    <div className="font-body">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-heading font-bold text-2xl sm:text-3xl">Services Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {activeTab === 'services' 
              ? `Manage your service listings (${filteredServices.length})` 
              : `Manage client booking requests (${bookings.length})`
            }
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          {/* Tab Selector */}
          <div className="flex bg-muted/60 p-1 rounded-full border shadow-inner">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setActiveTab('services')}
              className={`rounded-full px-4 text-xs font-semibold h-8 transition-all ${
                activeTab === 'services' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              My Services
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setActiveTab('bookings')}
              className={`rounded-full px-4 text-xs font-semibold h-8 transition-all ${
                activeTab === 'bookings' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Requests ({bookings.length})
            </Button>
          </div>

          {activeTab === 'services' && (
            <Button className="gap-2 rounded-full h-9" onClick={() => { setEditService(null); setDrawerOpen(true); }}>
              <Plus className="w-4 h-4" /> Add Service
            </Button>
          )}
        </div>
      </div>

      {activeTab === 'services' ? (
        /* MY SERVICES TAB */
        <div>
          {services.length > 0 && (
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

          {isLoadingServices ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array(6).fill(0).map((_, i) => (
                <div key={i} className="bg-card rounded-xl border p-4 animate-pulse">
                  <div className="aspect-video bg-muted rounded-lg mb-3" />
                  <div className="h-4 bg-muted rounded w-3/4 mb-2" />
                  <div className="h-3 bg-muted rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : filteredServices.length === 0 ? (
            <div className="text-center py-20 bg-card rounded-xl border">
              <Wrench className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
              <h2 className="font-heading font-semibold text-lg mb-2">No services found</h2>
              <p className="text-muted-foreground text-sm mb-4">Try changing your filter or add a new service.</p>
              <Button onClick={() => { setEditService(null); setDrawerOpen(true); }} className="gap-2 rounded-full">
                <Plus className="w-4 h-4" /> Add Service
              </Button>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredServices.map((service, i) => (
                <motion.div
                  key={service.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="bg-card rounded-xl border overflow-hidden group"
                >
                  <div className="aspect-video bg-muted relative overflow-hidden">
                    {service.image_url ? (
                      <img src={service.image_url} alt={service.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Wrench className="w-10 h-10 text-muted-foreground/20" />
                      </div>
                    )}
                    {!service.is_active && (
                      <Badge className="absolute top-2 right-2 bg-muted text-muted-foreground">Inactive</Badge>
                    )}
                  </div>
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="min-w-0">
                        <h3 className="font-heading font-semibold text-sm line-clamp-1">{service.title}</h3>
                        <div className="flex flex-wrap gap-1 mt-1">
                          <Badge variant="outline" className="text-[10px]">
                            {categoryLabels[service.category] || service.category}
                          </Badge>
                          {user?.role === 'admin' && (
                            <Badge variant="secondary" className="text-[10px] bg-accent/15 text-accent hover:bg-accent/20 border-accent/20">
                              {service.standardUser_name || 'Unknown StandardUser'}
                            </Badge>
                          )}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        {service.pricing_type === 'Quote' ? (
                          <p className="font-heading font-bold text-primary">Quote</p>
                        ) : (
                          <p className="font-heading font-bold text-primary">
                            R{service.price?.toLocaleString('en-ZA')}
                            {service.pricing_type === 'Hourly' && <span className="text-xs font-normal text-muted-foreground">/hr</span>}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2 mt-4">
                      <Button variant="outline" size="sm" className="flex-1 gap-1" onClick={() => handleEdit(service)}>
                        <Pencil className="w-3 h-3" /> Edit
                      </Button>
                      <Button variant="outline" size="sm" className="text-destructive hover:text-destructive gap-1" onClick={() => setDeleteId(service.id)}>
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* SERVICE BOOKINGS TAB */
        <div>
          {isLoadingBookings ? (
            <div className="grid sm:grid-cols-2 gap-4">
              {Array(4).fill(0).map((_, i) => (
                <div key={i} className="bg-card rounded-xl border p-5 animate-pulse h-[200px]" />
              ))}
            </div>
          ) : bookings.length === 0 ? (
            <div className="text-center py-20 bg-card rounded-xl border">
              <Calendar className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
              <h2 className="font-heading font-semibold text-lg mb-2">No requests yet</h2>
              <p className="text-muted-foreground text-sm">You haven't received any bookings or quote requests yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {bookings.map((booking, i) => {
                let displayNotes = booking.notes || '';
                let displayAddress = '';
                let displayPhone = '';

                if (booking.notes?.includes('What is needed:')) {
                  const lines = booking.notes.split('\n');
                  displayNotes = lines.find(l => l.startsWith('What is needed:'))?.replace('What is needed:', '').trim() || booking.notes;
                  displayAddress = lines.find(l => l.startsWith('Address:'))?.replace('Address:', '').trim() || '';
                  displayPhone = lines.find(l => l.startsWith('Phone Number:'))?.replace('Phone Number:', '').trim() || '';
                }

                const statusColors = {
                  Pending: 'bg-amber-500/10 text-amber-700 border-amber-500/20',
                  Accepted: 'bg-blue-500/10 text-blue-700 border-blue-500/20',
                  Completed: 'bg-primary/10 text-primary border-primary/20',
                  Rejected: 'bg-destructive/10 text-destructive border-destructive/20',
                };

                return (
                  <motion.div
                    key={booking.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="bg-card rounded-xl border overflow-hidden p-5 shadow-sm hover:shadow transition-shadow flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                        <div>
                          <h3 className="font-heading font-bold text-base leading-tight">{booking.serviceTitle}</h3>
                          <p className="text-[10px] text-muted-foreground mt-0.5">
                            Customer ID: <strong>{booking.buyerId}</strong>
                            {user?.role === 'admin' && (
                              <>
                                {' '}Ã‚Â· StandardUser: <strong>{booking.standardUserName || 'StandardUser'}</strong>
                              </>
                            )}
                          </p>
                          <p className="text-[10px] text-muted-foreground">
                            Received on {booking.createdDate && format(new Date(booking.createdDate), 'MMM d, yyyy Ã‚Â· h:mm a')}
                          </p>
                        </div>
                        <Badge className={`${statusColors[booking.status] || 'bg-muted'} border`}>
                          {booking.status}
                        </Badge>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-b py-3 my-3 text-xs">
                        <div className="space-y-2">
                          {booking.scheduledDate && (
                            <div className="flex items-center gap-2 text-muted-foreground">
                              <Calendar className="w-4 h-4 text-primary shrink-0" />
                              <span>
                                Date: <strong>{format(new Date(booking.scheduledDate), 'MMM d, yyyy')}</strong>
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
                          <p className="text-[10px] font-bold text-foreground mb-1 uppercase tracking-wider">
                            Customer Notes
                          </p>
                          <p className="text-xs text-muted-foreground leading-relaxed italic">
                            "{displayNotes || 'No specific notes'}"
                          </p>
                        </div>
                      </div>

                      {/* Completion code pending indicator */}
                      {booking.hasPendingCompletionCode && booking.status !== 'Completed' && (
                        <div className="flex items-center gap-2 text-xs text-amber-600 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 rounded-lg px-3 py-2 mt-2">
                          <Shield className="w-3.5 h-3.5 shrink-0" />
                          Completion OTP code sent to buyer Ã¢â‚¬â€ awaiting confirmation
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-4 pt-2 mt-2 border-t border-border/40">
                      <div className="text-xs">
                        <span className="text-muted-foreground">Price: </span>
                        <span className="font-heading font-bold text-primary text-sm">
                          {booking.agreedPrice ? `R${booking.agreedPrice.toLocaleString('en-ZA')}` : 'Quote Pending'}
                        </span>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex items-center gap-2">
                        {booking.status === 'Pending' && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-destructive hover:bg-destructive/10 border-destructive/20 gap-1 rounded-full px-3 h-8"
                              onClick={() => handleUpdateStatus(booking.id, 'Rejected')}
                            >
                              <X className="w-3 h-3" /> Decline
                            </Button>
                            <Button
                              size="sm"
                              className="bg-primary hover:bg-primary/95 gap-1 rounded-full px-3 h-8"
                              onClick={() => handleUpdateStatus(booking.id, 'Accepted')}
                            >
                              <Check className="w-3 h-3" /> Accept
                            </Button>
                          </>
                        )}
                        {booking.status === 'Accepted' && (
                          booking.hasPendingCompletionCode ? (
                            <Button
                              size="sm"
                              variant="outline"
                              className="gap-1.5 h-8 border-amber-500 text-amber-600 hover:bg-amber-50 rounded-full px-3"
                              onClick={() => setCompletionBooking(booking)}
                            >
                              <KeyRound className="w-3.5 h-3.5" /> Enter Code
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              className="bg-primary hover:bg-primary/95 gap-1 rounded-full px-3 h-8"
                              onClick={() => setCompletionBooking(booking)}
                            >
                              <CheckCircle className="w-3.5 h-3.5" /> Complete
                            </Button>
                          )
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Service Completion Code Modal */}
      {completionBooking && (
        <ServiceCompletionCodeModal
          booking={completionBooking}
          onClose={() => setCompletionBooking(null)}
          onConfirmed={() => {
            setCompletionBooking(null);
            toast.success('Service marked as completed successfully!');
            queryClient.invalidateQueries({ queryKey: ['standardUser-bookings'] });
          }}
        />
      )}

      <ServiceDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} service={editService} onSaved={refreshServices} />

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Service?</AlertDialogTitle>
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

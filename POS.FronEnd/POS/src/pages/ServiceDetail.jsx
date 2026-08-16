import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, MapPin, Store, Wrench, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { apiClient } from '@/api/posApi';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/lib/AuthContext';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

const categoryIcons = {
  plumbing: 'Ã°Å¸ÂªÂ ',
  electrical: 'Ã¢Å¡Â¡',
  mechanic: 'Ã°Å¸Å¡â€”',
  cleaning: 'Ã°Å¸Â§Â¹',
  carpentry: 'Ã°Å¸ÂªÅ¡',
  painting: 'Ã°Å¸Å½Â¨',
  landscaping: 'Ã°Å¸ÂÂ¡',
  security: 'Ã°Å¸â€ºÂ¡Ã¯Â¸Â',
  'it-support': 'Ã°Å¸â€™Â»',
  tutoring: 'Ã°Å¸â€œÅ¡',
  other: 'Ã°Å¸â€ºÂ Ã¯Â¸Â',
};

const categoryLabels = {
  plumbing: 'Plumbing',
  electrical: 'Electrical',
  mechanic: 'Mechanic',
  cleaning: 'Cleaning',
  carpentry: 'Carpentry',
  painting: 'Painting',
  landscaping: 'Landscaping',
  security: 'Security',
  'it-support': 'IT Support',
  tutoring: 'Tutoring',
  other: 'Other',
};

export default function ServiceDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [notes, setNotes] = useState('');
  const [address, setAddress] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { data: service, isLoading } = useQuery({
    queryKey: ['service', id],
    queryFn: async () => {
      return await apiClient.entities.Service.get(id);
    },
  });

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid lg:grid-cols-12 gap-8 animate-pulse">
          <div className="lg:col-span-7 space-y-6">
            <div className="aspect-[16/10] bg-muted rounded-[2rem]" />
            <div className="h-6 bg-muted rounded w-1/4" />
            <div className="h-10 bg-muted rounded w-3/4" />
            <div className="h-6 bg-muted rounded w-1/2" />
          </div>
          <div className="lg:col-span-5 h-[400px] bg-muted rounded-[2rem]" />
        </div>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 text-center">
        <p className="text-lg text-muted-foreground mb-4">Service not found</p>
        <Link to="/services">
          <Button variant="outline" className="rounded-full">Back to Services</Button>
        </Link>
      </div>
    );
  }

  const handleBooking = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please login to request a service");
      return;
    }
    setSubmitting(true);
    try {
      const combinedNotes = `What is needed: ${notes}\n\nAddress: ${address || 'Not specified'}\nPhone Number: ${phone || 'Not specified'}`;
      
      await apiClient.entities.Service.requestQuote({
        service_id: service.id,
        standardUser_id: service.standardUser_id,
        buyer_id: user.id,
        scheduled_date: preferredDate ? new Date(preferredDate).toISOString() : null,
        notes: combinedNotes,
      });

      toast.success("Service booking request sent successfully!");
      setNotes('');
      setAddress('');
      setPreferredDate('');
      setPhone('');
    } catch (err) {
      toast.error(err.message || "Failed to submit booking");
    } finally {
      setSubmitting(false);
    }
  };

  const catKey = service.category?.toLowerCase() || 'other';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 font-body">
      <Link to="/services" className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Services
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Column - Service Info */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }} 
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-7 space-y-5"
        >
          <div className="aspect-[16/10] bg-muted rounded-[2rem] overflow-hidden border border-border shadow-sm">
            {service.image_url ? (
              <img src={service.image_url} alt={service.title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                <Wrench className="w-16 h-16 opacity-25" />
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-secondary border text-secondary-foreground text-xs font-semibold shadow-sm">
              <span>{categoryIcons[catKey] || 'Ã°Å¸â€ºÂ Ã¯Â¸Â'}</span>
              <span>{categoryLabels[catKey] || service.category}</span>
            </div>

            <h1 className="font-heading font-black text-3xl sm:text-4xl md:text-5xl leading-tight tracking-tight text-foreground">
              {service.title}
            </h1>

            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-muted-foreground text-sm font-medium">
                <Store className="w-4.5 h-4.5 text-muted-foreground/70" />
                <span>{service.standardUser_name || 'Marketplace StandardUser'}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground text-sm font-medium">
                <MapPin className="w-4.5 h-4.5 text-muted-foreground/70" />
                <span>{service.service_area || 'Local Area'}</span>
              </div>
            </div>

            <div className="text-4xl font-heading font-black text-[#15803d] tracking-tight py-2">
              {service.pricing_type === 'Quote' ? (
                <span>Quote req.</span>
              ) : (
                <>
                  <span>R</span>
                  {service.price?.toFixed(2)}
                  {service.pricing_type === 'Hourly' && <span className="text-sm font-normal text-muted-foreground">/hr</span>}
                </>
              )}
            </div>

            <div className="space-y-3 pt-6 border-t border-border/80">
              <h3 className="font-heading font-bold text-lg text-foreground">About this Service</h3>
              <p className="text-muted-foreground text-sm leading-relaxed whitespace-pre-line">
                {service.description || 'No description provided.'}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Right Column - Booking Form */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }} 
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-5"
        >
          <div className="bg-card border border-border/80 rounded-[2rem] p-6 sm:p-8 shadow-sm space-y-6">
            <h2 className="font-heading font-bold text-xl text-foreground">Book this Service</h2>

            <form onSubmit={handleBooking} className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground flex items-center gap-1">
                  What do you need? <span className="text-destructive">*</span>
                </label>
                <Textarea
                  placeholder="Describe your problem or what you need done..."
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  required
                  className="min-h-[110px] rounded-xl resize-none border border-border bg-background focus-visible:ring-primary text-sm p-3"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Your Address
                </label>
                <Input
                  placeholder="Where do you need the service?"
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  className="rounded-xl border border-border bg-background focus-visible:ring-primary text-sm h-11 px-3"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Preferred Date
                </label>
                <Input
                  type="date"
                  value={preferredDate}
                  onChange={e => setPreferredDate(e.target.value)}
                  className="rounded-xl border border-border bg-background focus-visible:ring-primary text-sm h-11 px-3"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Phone Number
                </label>
                <Input
                  placeholder="+27..."
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  className="rounded-xl border border-border bg-background focus-visible:ring-primary text-sm h-11 px-3"
                />
              </div>

              <Button
                type="submit"
                disabled={submitting}
                className="w-full rounded-full bg-[#85b0a2] hover:bg-[#749f91] text-white py-6 flex items-center justify-center gap-2 font-heading font-semibold shadow-md active:scale-[0.98] transition-all"
              >
                <Send className="w-4 h-4" /> Book Now
              </Button>
            </form>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

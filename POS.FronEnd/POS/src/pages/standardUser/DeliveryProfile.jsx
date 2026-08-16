import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Save, Truck, Car, Bike, ShieldCheck } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { apiClient } from '@/api/posApi';
import { useAuth } from '@/lib/AuthContext';
import { cn } from '@/lib/utils';

const VEHICLE_TYPES = [
  {
    id: 'Bike',
    label: 'Motorcycle / Bike',
    description: 'Fast urban delivery',
    icon: Bike,
    gradient: 'from-orange-500/20 to-amber-500/10',
    border: 'border-orange-500/40',
    activeBg: 'bg-orange-500/15',
    activeBorder: 'border-orange-500',
    iconColor: 'text-orange-500',
  },
  {
    id: 'Car',
    label: 'Car',
    description: 'Compact deliveries',
    icon: Car,
    gradient: 'from-blue-500/20 to-sky-500/10',
    border: 'border-blue-500/40',
    activeBg: 'bg-blue-500/15',
    activeBorder: 'border-blue-500',
    iconColor: 'text-blue-500',
  },
  {
    id: 'Truck',
    label: 'Truck',
    description: 'Bulk & large orders',
    icon: Truck,
    gradient: 'from-purple-500/20 to-violet-500/10',
    border: 'border-purple-500/40',
    activeBg: 'bg-purple-500/15',
    activeBorder: 'border-purple-500',
    iconColor: 'text-purple-500',
  },
  {
    id: 'PrivateCar',
    label: 'Private Car',
    description: 'Personal vehicle',
    icon: Car,
    gradient: 'from-emerald-500/20 to-green-500/10',
    border: 'border-emerald-500/40',
    activeBg: 'bg-emerald-500/15',
    activeBorder: 'border-emerald-500',
    iconColor: 'text-emerald-500',
  },
];

export default function DeliveryProfile() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    vehicleType: '',
    registrationNumber: '',
    vinNumber: '',
    discExpiryDate: '',
    licenceNumber: '',
  });

  // Load from API on mount
  useEffect(() => {
    if (!user?.id) return;
    const load = async () => {
      setLoading(true);
      try {
        const profile = await apiClient.auth.getDeliveryProfile(user.id);
        if (profile) {
          setFormData({
            vehicleType: profile.vehicleType || '',
            registrationNumber: profile.registrationNumber || '',
            vinNumber: profile.vinNumber || '',
            discExpiryDate: profile.discExpiryDate
              ? profile.discExpiryDate.split('T')[0] // format for date input
              : '',
            licenceNumber: profile.licenceNumber || '',
          });
        }
      } catch (e) {
        // No profile yet
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user?.id]);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.vehicleType) {
      toast({ title: 'Vehicle Type Required', description: 'Please select the type of vehicle you use for deliveries.', variant: 'destructive' });
      return;
    }
    setSaving(true);
    try {
      await apiClient.auth.saveDeliveryProfile({
        userId: user?.id,
        vehicleType: formData.vehicleType,
        registrationNumber: formData.registrationNumber,
        vinNumber: formData.vinNumber,
        discExpiryDate: formData.discExpiryDate || null,
        licenceNumber: formData.licenceNumber,
      });
      toast({ title: 'Profile Saved', description: 'Your delivery profile has been updated.' });
    } catch (err) {
      toast({ title: 'Error', description: err.message || 'Failed to save profile.', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  // Check disc expiry warning
  const discExpired = formData.discExpiryDate
    ? new Date(formData.discExpiryDate) < new Date()
    : false;
  const discExpiringSoon = formData.discExpiryDate && !discExpired
    ? (new Date(formData.discExpiryDate) - new Date()) < 1000 * 60 * 60 * 24 * 30
    : false;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-60">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl pb-12">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Truck className="w-5 h-5 text-primary" />
            </div>
            <h1 className="text-3xl font-heading font-bold tracking-tight">Delivery Profile</h1>
          </div>
          <p className="text-sm text-muted-foreground ml-[52px]">
            Your vehicle information for completing deliveries.
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">

        {/* Vehicle Type Selector */}
        <div className="border rounded-[1.5rem] p-6 sm:p-8 bg-card shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <Truck className="w-5 h-5 text-primary" />
            <h2 className="text-xl font-bold">Vehicle Type</h2>
          </div>
          <p className="text-sm text-muted-foreground mb-6 ml-8">Select the type of vehicle you use for deliveries.</p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {VEHICLE_TYPES.map(({ id, label, description, icon: Icon, gradient, border, activeBg, activeBorder, iconColor }) => {
              const isActive = formData.vehicleType === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, vehicleType: id }))}
                  className={cn(
                    'relative flex flex-col items-center gap-3 p-5 rounded-2xl border-2 transition-all duration-200 cursor-pointer text-center group',
                    isActive
                      ? `${activeBg} ${activeBorder} shadow-md scale-[1.02]`
                      : `bg-muted/30 ${border} hover:bg-muted/50 hover:scale-[1.01]`
                  )}
                >
                  {isActive && (
                    <div className="absolute top-2 right-2">
                      <ShieldCheck className="w-4 h-4 text-primary" />
                    </div>
                  )}
                  <div className={cn(
                    'w-12 h-12 rounded-xl flex items-center justify-center',
                    `bg-gradient-to-br ${gradient}`
                  )}>
                    <Icon className={cn('w-6 h-6', isActive ? iconColor : 'text-muted-foreground group-hover:' + iconColor)} />
                  </div>
                  <div>
                    <p className={cn('font-semibold text-sm', isActive ? 'text-foreground' : 'text-muted-foreground')}>{label}</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">{description}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Vehicle Details */}
        <div className="border rounded-[1.5rem] p-6 sm:p-8 bg-card shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <ShieldCheck className="w-5 h-5 text-primary" />
            <h2 className="text-xl font-bold">Vehicle Details</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            <div className="space-y-2">
              <Label htmlFor="registrationNumber" className="text-sm font-medium">Registration Number</Label>
              <Input
                id="registrationNumber"
                value={formData.registrationNumber}
                onChange={handleChange}
                placeholder="e.g. GP 123-456"
                className="h-11 bg-background border-border/50 font-mono tracking-widest uppercase"
              />
              <p className="text-[11px] text-muted-foreground">Vehicle licence plate number.</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="vinNumber" className="text-sm font-medium">VIN Number</Label>
              <Input
                id="vinNumber"
                value={formData.vinNumber}
                onChange={handleChange}
                placeholder="e.g. 1HGBH41JXMN109186"
                maxLength={17}
                className="h-11 bg-background border-border/50 font-mono tracking-wider uppercase"
              />
              <p className="text-[11px] text-muted-foreground">17-character Vehicle Identification Number.</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="discExpiryDate" className="text-sm font-medium">
                Licence Disc Expiry Date
                {discExpired && (
                  <span className="ml-2 text-destructive font-semibold text-xs">âš  EXPIRED</span>
                )}
                {discExpiringSoon && !discExpired && (
                  <span className="ml-2 text-amber-500 font-semibold text-xs">âš  Expiring soon</span>
                )}
              </Label>
              <Input
                id="discExpiryDate"
                type="date"
                value={formData.discExpiryDate}
                onChange={handleChange}
                className={cn(
                  'h-11 bg-background border-border/50',
                  discExpired && 'border-destructive text-destructive',
                  discExpiringSoon && !discExpired && 'border-amber-500'
                )}
              />
              <p className="text-[11px] text-muted-foreground">The expiry date printed on your vehicle's licence disc.</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="licenceNumber" className="text-sm font-medium">Driver's Licence Number</Label>
              <Input
                id="licenceNumber"
                value={formData.licenceNumber}
                onChange={handleChange}
                placeholder="e.g. 73064820"
                className="h-11 bg-background border-border/50 font-mono tracking-widest"
              />
              <p className="text-[11px] text-muted-foreground">Your SA driver's licence card number.</p>
            </div>

          </div>
        </div>

        {/* Save */}
        <div className="flex justify-end pt-2">
          <Button type="submit" size="lg" className="h-12 px-8 font-semibold shadow-md gap-2" disabled={saving}>
            {saving ? (
              <><Loader2 className="w-5 h-5 animate-spin" /> Saving...</>
            ) : (
              <><Save className="w-5 h-5" /> Save Profile</>
            )}
          </Button>
        </div>

      </form>
    </div>
  );
}

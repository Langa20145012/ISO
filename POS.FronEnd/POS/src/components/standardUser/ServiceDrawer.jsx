import React, { useState, useEffect } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { apiClient } from '@/api/posApi';
import { useAuth } from '@/lib/AuthContext';
import { toast } from 'sonner';
import { Upload } from 'lucide-react';

const categories = [
  { key: 'plumbing', label: 'Plumbing' },
  { key: 'electrical', label: 'Electrical' },
  { key: 'mechanic', label: 'Mechanic' },
  { key: 'cleaning', label: 'Cleaning' },
  { key: 'carpentry', label: 'Carpentry' },
  { key: 'painting', label: 'Painting' },
  { key: 'landscaping', label: 'Landscaping' },
  { key: 'security', label: 'Security' },
  { key: 'it-support', label: 'IT Support' },
  { key: 'tutoring', label: 'Tutoring' },
  { key: 'other', label: 'Other' },
];

export default function ServiceDrawer({ open, onClose, service, onSaved }) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', price: '', pricing_type: 'Quote', category: 'other',
    service_area: '', image_url: '', is_active: true,
  });

  useEffect(() => {
    if (service) {
      setForm({
        title: service.title || '',
        description: service.description || '',
        price: service.price?.toString() || '',
        pricing_type: service.pricing_type || 'Quote',
        category: service.category || 'other',
        service_area: service.service_area || '',
        image_url: service.image_url || '',
        is_active: service.is_active !== false,
      });
    } else {
      setForm({ title: '', description: '', price: '', pricing_type: 'Quote', category: 'other', service_area: '', image_url: '', is_active: true });
    }
  }, [service, open]);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await apiClient.upload.image(file);
      setForm(prev => ({ ...prev, image_url: file_url }));
    } catch (err) {
      toast.error('Image upload failed: ' + err.message);
    }
    setUploading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const data = {
      ...form,
      price: parseFloat(form.price || '0'),
      standardUser_id: user?.id,
      standardUser_name: user?.full_name || 'StandardUser',
    };

    try {
      if (service) {
        await apiClient.entities.Service.update(service.id, data);
        toast.success('Service updated');
      } else {
        await apiClient.entities.Service.create(data);
        toast.success('Service created');
      }
      onSaved();
      onClose();
    } catch (err) {
      toast.error(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="font-heading">{service ? 'Edit Service' : 'Add Service'}</SheetTitle>
        </SheetHeader>
        <form onSubmit={handleSubmit} className="space-y-5 mt-6">
          <div className="space-y-2">
            <Label>Service Title</Label>
            <Input required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Price (ZAR)</Label>
              <Input required type="number" min="0" step="0.01" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Pricing Type</Label>
              <Select value={form.pricing_type} onValueChange={v => setForm({ ...form, pricing_type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Fixed">Fixed Price</SelectItem>
                  <SelectItem value="Hourly">Hourly Rate</SelectItem>
                  <SelectItem value="Quote">Needs Quote</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={form.category} onValueChange={v => setForm({ ...form, category: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {categories.map(c => <SelectItem key={c.key} value={c.key}>{c.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Service Area (e.g. Pretoria)</Label>
              <Input required value={form.service_area} onChange={e => setForm({ ...form, service_area: e.target.value })} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Service Image</Label>
            {form.image_url && (
              <div className="w-full aspect-video rounded-lg bg-muted overflow-hidden mb-2">
                <img src={form.image_url} alt="" className="w-full h-full object-cover" />
              </div>
            )}
            <div className="relative">
              <Input type="file" accept="image/*" onChange={handleImageUpload} className="opacity-0 absolute inset-0 cursor-pointer" />
              <Button type="button" variant="outline" className="w-full gap-2" disabled={uploading}>
                <Upload className="w-4 h-4" />
                {uploading ? 'Uploading...' : 'Upload Image'}
              </Button>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <Label>Active Service</Label>
            <Switch checked={form.is_active} onCheckedChange={v => setForm({ ...form, is_active: v })} />
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
            <Button type="submit" className="flex-1" disabled={loading}>
              {loading ? 'Saving...' : service ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}

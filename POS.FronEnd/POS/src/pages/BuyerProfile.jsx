import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { User, MapPin, Loader2, Save, Search, CreditCard, Info, CheckCircle } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { apiClient } from '@/api/posApi';
import { useAuth } from '@/lib/AuthContext';

export default function BuyerProfile() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [mapsLoaded, setMapsLoaded] = useState(false);
  const [mapsLoadError, setMapsLoadError] = useState(false);

  const [formData, setFormData] = useState({
    idNumber: '',
    address: '',
    city: '',
    province: '',
    lat: '',
    lng: '',
  });

  const autocompleteInputRef = useRef(null);
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerInstanceRef = useRef(null);
  const autocompleteInstanceRef = useRef(null);

  // Load profile from API on mount
  useEffect(() => {
    if (!user?.id) return;
    const load = async () => {
      setLoading(true);
      try {
        const profile = await apiClient.auth.getBuyerProfile(user.id);
        if (profile) {
          setFormData({
            idNumber: profile.idNumber || '',
            address: profile.address || '',
            city: profile.city || '',
            province: profile.province || '',
            lat: profile.lat != null ? String(profile.lat) : '',
            lng: profile.lng != null ? String(profile.lng) : '',
          });
        }
      } catch (e) {
        // No profile yet â€” silently ignore
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user?.id]);

  // Load Google Maps
  useEffect(() => {
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
    if (window.google?.maps) { setMapsLoaded(true); return; }
    const existing = document.getElementById('google-maps-script');
    if (existing) {
      existing.addEventListener('load', () => setMapsLoaded(true));
      return;
    }
    const script = document.createElement('script');
    script.id = 'google-maps-script';
    script.src = apiKey
      ? `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`
      : `https://maps.googleapis.com/maps/api/js?libraries=places`;
    script.async = true;
    script.defer = true;
    script.onload = () => setMapsLoaded(true);
    script.onerror = () => setMapsLoadError(true);
    document.head.appendChild(script);
  }, []);

  const updateLocationFromGeocode = (place, latVal, lngVal) => {
    const components = place.address_components || [];
    let suburb = '', locality = '', adminArea1 = '';
    components.forEach(c => {
      if (c.types.includes('sublocality') || c.types.includes('sublocality_level_1')) suburb = c.long_name;
      else if (c.types.includes('locality')) locality = c.long_name;
      else if (c.types.includes('administrative_area_level_1')) adminArea1 = c.long_name;
    });
    setFormData(prev => ({
      ...prev,
      address: place.formatted_address || '',
      lat: latVal.toFixed(6),
      lng: lngVal.toFixed(6),
      city: locality || suburb || '',
      province: adminArea1 || '',
    }));
  };

  const setupMarkerListeners = (marker) => {
    marker.addListener('dragend', () => {
      const pos = marker.getPosition();
      const latVal = pos.lat(), lngVal = pos.lng();
      const geocoder = new window.google.maps.Geocoder();
      geocoder.geocode({ location: { lat: latVal, lng: lngVal } }, (results, status) => {
        if (status === 'OK' && results[0]) {
          updateLocationFromGeocode(results[0], latVal, lngVal);
        } else {
          setFormData(prev => ({ ...prev, lat: latVal.toFixed(6), lng: lngVal.toFixed(6) }));
        }
      });
    });
  };

  // Init map once loaded
  useEffect(() => {
    if (!mapsLoaded || !mapContainerRef.current || !window.google?.maps) return;
    const initialLat = parseFloat(formData.lat);
    const initialLng = parseFloat(formData.lng);
    const hasCoords = !isNaN(initialLat) && !isNaN(initialLng);
    let map;
    try {
      map = new window.google.maps.Map(mapContainerRef.current, {
        center: hasCoords ? { lat: initialLat, lng: initialLng } : { lat: -26.2041, lng: 28.0473 },
        zoom: hasCoords ? 16 : 8,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
      });
      mapInstanceRef.current = map;
    } catch (e) { setMapsLoadError(true); return; }

    if (hasCoords) {
      try {
        const marker = new window.google.maps.Marker({
          position: { lat: initialLat, lng: initialLng }, map, draggable: true,
          animation: window.google.maps.Animation.DROP,
        });
        markerInstanceRef.current = marker;
        setupMarkerListeners(marker);
      } catch (e) { /* ignore */ }
    }

    if (window.google.maps.places?.Autocomplete) {
      try {
        const autocomplete = new window.google.maps.places.Autocomplete(autocompleteInputRef.current, {
          componentRestrictions: { country: 'za' },
          fields: ['address_components', 'formatted_address', 'geometry'],
        });
        autocompleteInstanceRef.current = autocomplete;
        autocomplete.addListener('place_changed', () => {
          const place = autocomplete.getPlace();
          if (!place.geometry?.location) return;
          const latVal = place.geometry.location.lat();
          const lngVal = place.geometry.location.lng();
          map.setCenter({ lat: latVal, lng: lngVal });
          map.setZoom(16);
          if (markerInstanceRef.current) {
            markerInstanceRef.current.setPosition({ lat: latVal, lng: lngVal });
          } else {
            const marker = new window.google.maps.Marker({
              position: { lat: latVal, lng: lngVal }, map, draggable: true,
              animation: window.google.maps.Animation.DROP,
            });
            markerInstanceRef.current = marker;
            setupMarkerListeners(marker);
          }
          updateLocationFromGeocode(place, latVal, lngVal);
        });
      } catch (e) { /* ignore */ }
    }
    return () => {
      if (window.google?.maps) {
        try {
          if (markerInstanceRef.current) window.google.maps.event.clearInstanceListeners(markerInstanceRef.current);
          if (autocompleteInstanceRef.current) window.google.maps.event.clearInstanceListeners(autocompleteInstanceRef.current);
        } catch (e) { /* ignore */ }
      }
    };
  }, [mapsLoaded]);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
    if ((id === 'lat' || id === 'lng') && mapInstanceRef.current) {
      const latVal = parseFloat(id === 'lat' ? value : formData.lat);
      const lngVal = parseFloat(id === 'lng' ? value : formData.lng);
      if (!isNaN(latVal) && !isNaN(lngVal)) {
        const newPos = { lat: latVal, lng: lngVal };
        mapInstanceRef.current.setCenter(newPos);
        if (markerInstanceRef.current) {
          markerInstanceRef.current.setPosition(newPos);
        } else {
          const marker = new window.google.maps.Marker({
            position: newPos, map: mapInstanceRef.current, draggable: true,
            animation: window.google.maps.Animation.DROP,
          });
          markerInstanceRef.current = marker;
          setupMarkerListeners(marker);
        }
      }
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiClient.auth.saveBuyerProfile({
        userId: user?.id,
        idNumber: formData.idNumber,
        address: formData.address,
        city: formData.city,
        province: formData.province,
        lat: formData.lat,
        lng: formData.lng,
      });
      toast({ title: 'Profile Saved', description: 'Your profile has been updated successfully.' });
      navigate('/home');
    } catch (err) {
      toast({ title: 'Error', description: err.message || 'Failed to save profile.', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-60">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 pb-16">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <User className="w-5 h-5 text-primary" />
          </div>
          <h1 className="text-3xl font-heading font-bold tracking-tight">My Profile</h1>
        </div>
        <p className="text-muted-foreground ml-[52px] text-sm">
          Keep your personal info and default delivery address up to date.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">

        {/* Personal Info Section */}
        <div className="border rounded-[1.5rem] p-6 sm:p-8 bg-card shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <CreditCard className="w-5 h-5 text-primary" />
            <h2 className="text-xl font-bold">Personal Information</h2>
          </div>

          <div className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="idNumber" className="text-base">South African ID Number</Label>
              <div className="relative">
                <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                <Input
                  id="idNumber"
                  value={formData.idNumber}
                  onChange={handleChange}
                  placeholder="e.g. 9001015009087"
                  maxLength={13}
                  className="pl-10 h-12 bg-background border-border/50 text-base font-mono tracking-widest"
                />
              </div>
              <p className="text-xs text-muted-foreground">Your 13-digit SA ID number. Stored securely and used for verification.</p>
            </div>
          </div>
        </div>

        {/* Delivery Address Section */}
        <div className="border rounded-[1.5rem] p-6 sm:p-8 bg-card shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <MapPin className="w-5 h-5 text-primary" />
            <h2 className="text-xl font-bold">Default Delivery Address</h2>
          </div>
          <p className="text-sm text-muted-foreground mb-6 ml-8">
            This address will be pre-filled when you check out. Search for your address or drag the map pin to your exact location.
          </p>

          <div className="space-y-5">
            {/* Address Search */}
            <div className="space-y-2">
              <Label htmlFor="addressSearch" className="text-base">Search Address</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                <Input
                  ref={autocompleteInputRef}
                  id="addressSearch"
                  type="text"
                  placeholder="Start typing your South African address..."
                  className="pl-10 h-12 bg-background border-border/50 text-base"
                />
              </div>
            </div>

            {/* No API key notice */}
            {!import.meta.env.VITE_GOOGLE_MAPS_API_KEY && (
              <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 text-amber-500 text-sm flex gap-3 items-start">
                <Info className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Developer Map Mode</p>
                  <p className="text-amber-500/80 mt-1">Add <code>VITE_GOOGLE_MAPS_API_KEY</code> to your <code>.env.local</code> for full map functionality. You can still manually enter your address below.</p>
                </div>
              </div>
            )}

            {/* Map */}
            <div className="relative rounded-xl overflow-hidden border bg-muted">
              {mapsLoadError ? (
                <div className="flex flex-col items-center justify-center h-64 p-6 text-center">
                  <p className="text-destructive font-medium mb-2">Google Maps failed to load</p>
                  <p className="text-sm text-muted-foreground">Please enter your address manually below.</p>
                </div>
              ) : !mapsLoaded ? (
                <div className="flex flex-col items-center justify-center h-64 space-y-3">
                  <Loader2 className="w-8 h-8 text-primary animate-spin" />
                  <p className="text-sm text-muted-foreground animate-pulse">Loading map...</p>
                </div>
              ) : (
                <div ref={mapContainerRef} className="w-full h-64" style={{ minHeight: '256px' }} />
              )}
            </div>

            {/* Address fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="address" className="text-sm font-medium">Street Address</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                  <Input
                    id="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Enter your street address"
                    className="pl-10 h-10 bg-background border-border/50 text-sm"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="city" className="text-sm font-medium">City / Suburb</Label>
                <Input
                  id="city"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="e.g. Rosebank"
                  className="h-10 bg-background border-border/50 text-sm"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="province" className="text-sm font-medium">Province</Label>
                <Input
                  id="province"
                  value={formData.province}
                  onChange={handleChange}
                  placeholder="e.g. Gauteng"
                  className="h-10 bg-background border-border/50 text-sm"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lat" className="text-sm font-medium">Latitude</Label>
                <Input
                  id="lat"
                  value={formData.lat}
                  onChange={handleChange}
                  placeholder="e.g. -26.204100"
                  className="h-10 bg-background border-border/50 text-sm font-mono"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lng" className="text-sm font-medium">Longitude</Label>
                <Input
                  id="lng"
                  value={formData.lng}
                  onChange={handleChange}
                  placeholder="e.g. 28.047300"
                  className="h-10 bg-background border-border/50 text-sm font-mono"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Save Button */}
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

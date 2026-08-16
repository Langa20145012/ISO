import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Store, Upload, MapPin, Loader2, Save, Search, Info, Image, Globe, Linkedin, Facebook, Instagram, Twitter, Users, Briefcase, FileText, CheckCircle2, ShieldCheck } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { apiClient } from '@/api/posApi';
// base44 client removed ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“ using real API client
import { useAuth } from '@/lib/AuthContext';
import TeamManagement from './TeamManagement';

export default function StoreProfile() {
  const { user, checkUserAuth } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  
  // Maps API loading states
  const [mapsLoaded, setMapsLoaded] = useState(false);
  const [mapsLoadError, setMapsLoadError] = useState(false);

  const [formData, setFormData] = useState({
    shopName: '',
    tagline: '',
    about: '',
    logoUrl: '',
    bannerUrl: '',
    address: '',
    city: '',
    province: '',
    lat: '',
    lng: '',
    website: '',
    linkedin: '',
    facebook: '',
    instagram: '',
    twitter: '',
    otherLinks: '',
    purchasingRole: '',
    supplierRole: '',
    hrRole: '',
    trainingRole: '',
    releaseApproverRole: '',
    salesRole: '',
    tendersRole: '',
    financeRole: '',
    topExecutiveTitle: '',
    companyDo: '',
    mainProducts: '',
    industry: '',
    employeeCount: ''
  });

  const autocompleteInputRef = useRef(null);
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerInstanceRef = useRef(null);
  const autocompleteInstanceRef = useRef(null);

  // Calculate profile completion percentage
  const calculateCompletion = () => {
    const requiredFields = ['shopName', 'about', 'address', 'companyDo', 'mainProducts', 'topExecutiveTitle', 'industry'];
    const filledFields = requiredFields.filter(field => formData[field] && formData[field].trim() !== '');
    return Math.round((filledFields.length / requiredFields.length) * 100);
  };
  const completionPercentage = calculateCompletion();

  // 1. Load initial data from database (API) on mount, fall back to localStorage
  useEffect(() => {
    const loadProfileData = async () => {
      // Fetch the full StoreProfile from the database
      if (user?.id) {
        try {
          const profile = await apiClient.auth.getStoreProfile(user.id);
          if (profile) {
            setFormData(prev => ({
              ...prev,
              shopName: profile.storeName || prev.shopName,
              tagline: profile.tagline || prev.tagline,
              about: profile.about || prev.about,
              logoUrl: profile.logoUrl || prev.logoUrl,
              bannerUrl: profile.bannerUrl || prev.bannerUrl,
              address: profile.address || prev.address,
              city: profile.city || prev.city,
              province: profile.province || prev.province,
              lat: profile.lat != null ? String(profile.lat) : prev.lat,
              lng: profile.lng != null ? String(profile.lng) : prev.lng,
              website: profile.website || prev.website,
              linkedin: profile.linkedin || prev.linkedin,
              facebook: profile.facebook || prev.facebook,
              instagram: profile.instagram || prev.instagram,
              twitter: profile.twitter || prev.twitter,
              otherLinks: profile.otherLinks || prev.otherLinks,
              purchasingRole: profile.purchasingRole || prev.purchasingRole,
              supplierRole: profile.supplierRole || prev.supplierRole,
              hrRole: profile.hrRole || prev.hrRole,
              trainingRole: profile.trainingRole || prev.trainingRole,
              releaseApproverRole: profile.releaseApproverRole || prev.releaseApproverRole,
              salesRole: profile.salesRole || prev.salesRole,
              tendersRole: profile.tendersRole || prev.tendersRole,
              financeRole: profile.financeRole || prev.financeRole,
              topExecutiveTitle: profile.topExecutiveTitle || prev.topExecutiveTitle,
              companyDo: profile.companyDo || prev.companyDo,
              mainProducts: profile.mainProducts || prev.mainProducts,
              industry: profile.industry || prev.industry,
              employeeCount: profile.employeeCount || prev.employeeCount,
            }));
          }
        } catch (e) {
          console.error('Failed to load company profile from API:', e);
        }
      }
    };

    loadProfileData();
  }, [user?.id]);

  // 2. Load Google Maps script dynamically
  useEffect(() => {
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
    
    const loadScript = () => {
      if (window.google && window.google.maps) { setMapsLoaded(true); return; }
      const existingScript = document.getElementById('google-maps-script');
      if (existingScript) {
        const handleLoad = () => setMapsLoaded(true);
        existingScript.addEventListener('load', handleLoad);
        return () => existingScript.removeEventListener('load', handleLoad);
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
    };

    const cleanup = loadScript();
    return cleanup;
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
      province: adminArea1 || ''
    }));
  };

  const setupMarkerListeners = (marker) => {
    marker.addListener('dragend', () => {
      const position = marker.getPosition();
      const latVal = position.lat(), lngVal = position.lng();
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

  // 3. Initialize Google Maps & Autocomplete once API is loaded
  useEffect(() => {
    if (!mapsLoaded || !mapContainerRef.current) return;
    if (!window.google || !window.google.maps) { setMapsLoadError(true); return; }

    const initialLat = parseFloat(formData.lat);
    const initialLng = parseFloat(formData.lng);
    const hasCoords = !isNaN(initialLat) && !isNaN(initialLng);

    let map;
    try {
      map = new window.google.maps.Map(mapContainerRef.current, {
        center: hasCoords ? { lat: initialLat, lng: initialLng } : { lat: -26.2041, lng: 28.0473 },
        zoom: hasCoords ? 16 : 8,
        mapTypeControl: false, streetViewControl: false, fullscreenControl: false,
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

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    try {
      const { file_url } = await apiClient.upload.image(file);
      setFormData(prev => ({ ...prev, logoUrl: file_url }));
      toast({ title: "Logo Uploaded", description: "Company logo uploaded successfully!" });
    } catch (err) {
      toast({ title: "Upload Failed", description: err.message || "Failed to upload logo image.", variant: "destructive" });
    } finally { setUploadingLogo(false); }
  };

  const handleBannerUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingBanner(true);
    try {
      const { file_url } = await apiClient.upload.image(file);
      setFormData(prev => ({ ...prev, bannerUrl: file_url }));
      toast({ title: "Banner Uploaded", description: "Company banner uploaded successfully!" });
    } catch (err) {
      toast({ title: "Upload Failed", description: err.message || "Failed to upload banner image.", variant: "destructive" });
    } finally { setUploadingBanner(false); }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      localStorage.setItem('standardUser_store_profile', JSON.stringify(formData));
      
      await apiClient.auth.updateProfile({
        userId: user.id,
        name: user.full_name,
        isStandardUser: true,
        ...formData
      });
      
      toast({ title: "Success", description: "Company profile saved successfully!" });
    } catch (err) {
      toast({ title: "Error", description: err.message || "Failed to update profile", variant: "destructive" });
    } finally { setLoading(false); }
  };

  return (
    <div className="w-full pb-12 relative">
      {/* Decorative background glows */}
      <div className="absolute top-10 -right-20 w-80 h-80 bg-primary/5 rounded-full blur-[100px] pointer-events-none -z-10" />
      <div className="absolute bottom-20 -left-20 w-80 h-80 bg-blue-500/5 rounded-full blur-[100px] pointer-events-none -z-10" />
      <div className="absolute top-1/2 left-1/3 w-60 h-60 bg-amber-500/5 rounded-full blur-[80px] pointer-events-none -z-10" />

      {/* Settings Header & Tabs */}
      <div className="flex flex-col gap-6 mb-8 relative z-10">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Settings</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage your company profile and team access
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {/* Tabs */}
          <div className="flex items-center gap-2 p-1 bg-muted/30 rounded-2xl border border-border/40 w-fit">
            <button
              onClick={() => setActiveTab('profile')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${
                activeTab === 'profile' 
                  ? 'bg-background border border-border/50 shadow-sm text-foreground' 
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
              }`}
            >
              <Store className="w-4 h-4" />
              Company Profile
            </button>
            <button
              onClick={() => setActiveTab('team')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${
                activeTab === 'team' 
                  ? 'bg-background border border-border/50 shadow-sm text-foreground' 
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
              }`}
            >
              <Users className="w-4 h-4" />
              Team Management
            </button>
          </div>

          {/* Profile Completion Metric (Only show on Profile tab) */}
          {activeTab === 'profile' && (
            <div className="flex items-center gap-4 bg-card border rounded-full px-5 py-2.5 shadow-sm max-w-sm w-full sm:w-auto relative overflow-hidden hover:shadow-md transition-all duration-300 animate-in fade-in slide-in-from-right-4">
              <div className="absolute bottom-0 left-0 w-full h-1 bg-muted">
                <div className="h-full bg-primary transition-all duration-500 ease-in-out" style={{ width: `${completionPercentage}%` }} />
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary" />
                <span className="text-sm font-semibold text-foreground/80 whitespace-nowrap">Profile Completion</span>
              </div>
              <div className="flex-1 min-w-[100px] h-2 bg-muted rounded-full overflow-hidden mx-2 hidden sm:block">
                <div className="h-full bg-primary transition-all duration-500 ease-in-out" style={{ width: `${completionPercentage}%` }} />
              </div>
              <span className="text-lg font-black text-primary">{completionPercentage}%</span>
            </div>
          )}
        </div>
      </div>

      {activeTab === 'profile' ? (
      <form onSubmit={handleSave} className="space-y-8 relative z-10 animate-in fade-in duration-500">
        
        {/* Professional 3-Column Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 sm:gap-8 items-start">
          
          {/* COLUMN 1: Profile & Identity (Green Theme) */}
          <div className="space-y-6 sm:space-y-8">
            
            {/* Company Images */}
            <div className="border border-border/50 rounded-[1.5rem] p-6 bg-gradient-to-br from-card via-card to-primary/5 shadow-sm hover:shadow-md hover:shadow-primary/5 hover:border-primary/30 transition-all duration-300">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <Image className="w-5 h-5 text-primary" />
                </div>
                <h2 className="text-lg font-bold tracking-tight text-foreground">Company Images</h2>
              </div>
              <p className="text-xs text-muted-foreground mb-6 ml-12">Personalise your company front.</p>

              <div className="space-y-6">
                {/* Logo */}
                <div className="space-y-3">
                  <Label className="text-sm font-medium text-foreground/80">Company Logo</Label>
                  {formData.logoUrl && (
                    <div className="w-24 h-24 rounded-2xl bg-muted border border-border/40 overflow-hidden shadow-inner group relative">
                      <img src={formData.logoUrl} alt="Company Logo" className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                    </div>
                  )}
                  <div className="relative">
                    <input type="file" accept="image/*" onChange={handleLogoUpload} disabled={uploadingLogo}
                      className="opacity-0 absolute inset-0 w-full h-full cursor-pointer z-10" />
                    <Button variant="outline" type="button" className="gap-2 border-border/50 h-11 w-full bg-background/50 hover:bg-background transition-all" disabled={uploadingLogo}>
                      {uploadingLogo ? <><Loader2 className="w-4 h-4 animate-spin text-primary" /> Uploading...</> : <><Upload className="w-4 h-4" /> Upload Logo</>}
                    </Button>
                  </div>
                </div>

                {/* Banner */}
                <div className="space-y-3">
                  <Label className="text-sm font-medium text-foreground/80">Company Banner</Label>
                  {formData.bannerUrl && (
                    <div className="w-full aspect-[3/1] rounded-2xl bg-muted border border-border/40 overflow-hidden shadow-inner group relative">
                      <img src={formData.bannerUrl} alt="Company Banner" className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                    </div>
                  )}
                  <div className="relative">
                    <input type="file" accept="image/*" onChange={handleBannerUpload} disabled={uploadingBanner}
                      className="opacity-0 absolute inset-0 w-full h-full cursor-pointer z-10" />
                    <Button variant="outline" type="button" className="gap-2 border-border/50 h-11 w-full bg-background/50 hover:bg-background transition-all" disabled={uploadingBanner}>
                      {uploadingBanner ? <><Loader2 className="w-4 h-4 animate-spin text-primary" /> Uploading...</> : <><Upload className="w-4 h-4" /> Upload Banner</>}
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            {/* Company Information */}
            <div className="border border-border/50 rounded-[1.5rem] p-6 sm:p-8 bg-gradient-to-br from-card via-card to-primary/5 shadow-sm hover:shadow-md hover:shadow-primary/5 hover:border-primary/30 transition-all duration-300">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <Store className="w-5 h-5 text-primary" />
                </div>
                <h2 className="text-lg font-bold tracking-tight text-foreground">Company Information</h2>
              </div>
              <p className="text-xs text-muted-foreground mb-6 ml-12">Your company name and description shown to buyers.</p>

              <div className="grid grid-cols-1 gap-5">
                <div className="space-y-2">
                  <Label htmlFor="shopName" className="text-sm font-medium">Shop Name *</Label>
                  <Input id="shopName" placeholder="My Awesome Store" value={formData.shopName}
                    onChange={handleChange} className="h-11 bg-background/50 hover:bg-background border-border/50 focus-visible:ring-primary focus-visible:border-primary transition-all duration-200" required />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tagline" className="text-sm font-medium">Tagline</Label>
                  <Input id="tagline" placeholder="Quality products, great prices" value={formData.tagline}
                    onChange={handleChange} className="h-11 bg-background/50 hover:bg-background border-border/50 focus-visible:ring-primary focus-visible:border-primary transition-all duration-200" />
                  <p className="text-[11px] text-muted-foreground">Short catchy phrase shown under your company name.</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="about" className="text-sm font-medium">About Your Company</Label>
                  <Textarea id="about" placeholder="Tell buyers about your company..." value={formData.about}
                    onChange={handleChange} className="min-h-[120px] bg-background/50 hover:bg-background border-border/50 resize-y p-4 focus-visible:ring-primary focus-visible:border-primary transition-all duration-200 text-sm" />
                </div>
              </div>
            </div>

            {/* Company Overview */}
            <div className="border border-border/50 rounded-[1.5rem] p-6 sm:p-8 bg-gradient-to-br from-card via-card to-primary/5 shadow-sm hover:shadow-md hover:shadow-primary/5 hover:border-primary/30 transition-all duration-300">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5 text-primary" />
                </div>
                <h2 className="text-lg font-bold tracking-tight text-foreground">Company Overview</h2>
              </div>
              <p className="text-[13px] text-muted-foreground mb-6 ml-12 leading-relaxed">Context pulled automatically by AI when generating QMS documents.</p>

              <div className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="companyDo" className="text-sm font-medium">What does the company do?</Label>
                  <Textarea id="companyDo" value={formData.companyDo} onChange={handleChange}
                    placeholder="e.g. Stark Stahl works with steel..."
                    className="min-h-[120px] bg-background/50 hover:bg-background border-border/50 resize-y p-3 text-sm leading-relaxed focus-visible:ring-primary focus-visible:border-primary transition-all duration-200" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="mainProducts" className="text-sm font-medium">Main Products & Services</Label>
                  <Textarea id="mainProducts" value={formData.mainProducts} onChange={handleChange}
                    placeholder="e.g. Sheet metal enclosures..."
                    className="min-h-[80px] bg-background/50 hover:bg-background border-border/50 resize-y p-3 text-sm leading-relaxed focus-visible:ring-primary focus-visible:border-primary transition-all duration-200" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Industry / Sector</Label>
                    <Select value={formData.industry} onValueChange={(val) => setFormData(prev => ({ ...prev, industry: val }))}>
                      <SelectTrigger className="h-11 bg-background/50 hover:bg-background border-border/50 focus-visible:ring-primary focus-visible:border-primary transition-all duration-200">
                        <SelectValue placeholder="Select industry" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Engineering & Manufacturing">Engineering & Manufacturing</SelectItem>
                        <SelectItem value="Technology & Software">Technology & Software</SelectItem>
                        <SelectItem value="Retail & E-commerce">Retail & E-commerce</SelectItem>
                        <SelectItem value="Healthcare & Medical">Healthcare & Medical</SelectItem>
                        <SelectItem value="Finance & Insurance">Finance & Insurance</SelectItem>
                        <SelectItem value="Education & Training">Education & Training</SelectItem>
                        <SelectItem value="Construction & Real Estate">Construction & Real Estate</SelectItem>
                        <SelectItem value="Logistics & Supply Chain">Logistics & Supply Chain</SelectItem>
                        <SelectItem value="Hospitality & Food Service">Hospitality & Food Service</SelectItem>
                        <SelectItem value="Professional Services">Professional Services</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Number of Employees</Label>
                    <Select value={formData.employeeCount} onValueChange={(val) => setFormData(prev => ({ ...prev, employeeCount: val }))}>
                      <SelectTrigger className="h-11 bg-background/50 hover:bg-background border-border/50 focus-visible:ring-primary focus-visible:border-primary transition-all duration-200">
                        <SelectValue placeholder="Select size" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1-10 employees">1-10 employees</SelectItem>
                        <SelectItem value="11-50 employees">11-50 employees</SelectItem>
                        <SelectItem value="51-200 employees">51-200 employees</SelectItem>
                        <SelectItem value="201-500 employees">201-500 employees</SelectItem>
                        <SelectItem value="500+ employees">500+ employees</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* COLUMN 2: Reach & Presence (Blue Theme) */}
          <div className="space-y-6 sm:space-y-8">
            
            {/* Contact & Location */}
            <div className="border border-border/50 rounded-[1.5rem] p-6 sm:p-8 bg-gradient-to-br from-card via-card to-blue-500/5 shadow-sm hover:shadow-md hover:shadow-blue-500/5 hover:border-blue-500/30 transition-all duration-300">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-9 h-9 rounded-xl bg-blue-500/10 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <h2 className="text-lg font-bold tracking-tight text-foreground">Contact & Location</h2>
              </div>
              <p className="text-xs text-muted-foreground mb-6 ml-12">
                Search for your physical address and drag the map pin to set your exact pickup location. Delivery drivers will use this to navigate to your shop.
              </p>

              <div className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="addressSearch" className="text-sm font-medium">Search Address</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                    <Input ref={autocompleteInputRef} id="addressSearch" type="text"
                      placeholder="Start typing your South African address..."
                      className="pl-10 h-11 bg-background/50 hover:bg-background border-border/50 focus-visible:ring-blue-500 focus-visible:border-blue-500 transition-all duration-200" />
                  </div>
                </div>

                {!import.meta.env.VITE_GOOGLE_MAPS_API_KEY && (
                  <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 text-amber-600 dark:text-amber-400 text-xs flex gap-3 items-start">
                    <Info className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">Developer Map Mode</p>
                      <p className="text-amber-600/80 dark:text-amber-400/80 mt-1">Add <code>VITE_GOOGLE_MAPS_API_KEY</code> to your <code>.env.local</code> for full map functionality.</p>
                    </div>
                  </div>
                )}

                <div className="relative rounded-xl overflow-hidden border border-border/40 bg-muted/30">
                  {mapsLoadError ? (
                    <div className="flex flex-col items-center justify-center h-72 p-6 text-center">
                      <p className="text-destructive font-medium mb-2">Google Maps Load Failed</p>
                      <p className="text-sm text-muted-foreground">Please enter your address manually below.</p>
                    </div>
                  ) : !mapsLoaded ? (
                    <div className="flex flex-col items-center justify-center h-72 space-y-3">
                      <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
                      <p className="text-sm text-muted-foreground animate-pulse">Loading interactive map...</p>
                    </div>
                  ) : (
                    <div ref={mapContainerRef} className="w-full h-72 shadow-inner" style={{ minHeight: '288px' }} />
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="address" className="text-sm font-medium">Physical Address *</Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                      <Input id="address" value={formData.address} onChange={handleChange} required
                        placeholder="Enter or select your physical address"
                        className="pl-10 h-11 bg-background/50 hover:bg-background border-border/50 focus-visible:ring-blue-500 focus-visible:border-blue-500 transition-all duration-200" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="city" className="text-sm font-medium">City / Suburb *</Label>
                    <Input id="city" value={formData.city} onChange={handleChange} required
                      placeholder="e.g. Rosebank" className="h-11 bg-background/50 hover:bg-background border-border/50 focus-visible:ring-blue-500 focus-visible:border-blue-500 transition-all duration-200" />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="province" className="text-sm font-medium">Province *</Label>
                    <Input id="province" value={formData.province} onChange={handleChange} required
                      placeholder="e.g. Gauteng" className="h-11 bg-background/50 hover:bg-background border-border/50 focus-visible:ring-blue-500 focus-visible:border-blue-500 transition-all duration-200" />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="lat" className="text-sm font-medium">Latitude *</Label>
                    <Input id="lat" value={formData.lat} onChange={handleChange} required
                      placeholder="e.g. -26.204100" className="h-11 bg-background/50 hover:bg-background border-border/50 font-mono text-sm focus-visible:ring-blue-500 focus-visible:border-blue-500 transition-all duration-200" />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="lng" className="text-sm font-medium">Longitude *</Label>
                    <Input id="lng" value={formData.lng} onChange={handleChange} required
                      placeholder="e.g. 28.047300" className="h-11 bg-background/50 hover:bg-background border-border/50 font-mono text-sm focus-visible:ring-blue-500 focus-visible:border-blue-500 transition-all duration-200" />
                  </div>
                </div>
              </div>
            </div>

            {/* Website & Social Media */}
            <div className="border border-border/50 rounded-[1.5rem] p-6 bg-gradient-to-br from-card via-card to-blue-500/5 shadow-sm hover:shadow-md hover:shadow-blue-500/5 hover:border-blue-500/30 transition-all duration-300">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-9 h-9 rounded-xl bg-blue-500/10 flex items-center justify-center shrink-0">
                  <Globe className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <h2 className="text-lg font-bold tracking-tight text-foreground">Social Media</h2>
              </div>
              <p className="text-xs text-muted-foreground mb-6 ml-12">Online presence links</p>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="website" className="text-sm font-medium">Website</Label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                    <Input id="website" value={formData.website} onChange={handleChange}
                      placeholder="https://company.com"
                      className="pl-10 h-11 bg-background/50 hover:bg-background border-border/50 focus-visible:ring-blue-500 focus-visible:border-blue-500 transition-all duration-200" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="linkedin" className="text-sm font-medium">LinkedIn</Label>
                  <div className="relative">
                    <Linkedin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                    <Input id="linkedin" value={formData.linkedin} onChange={handleChange}
                      placeholder="https://linkedin.com/company/..."
                      className="pl-10 h-11 bg-background/50 hover:bg-background border-border/50 focus-visible:ring-blue-500 focus-visible:border-blue-500 transition-all duration-200" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="facebook" className="text-sm font-medium">Facebook</Label>
                  <div className="relative">
                    <Facebook className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                    <Input id="facebook" value={formData.facebook} onChange={handleChange}
                      placeholder="https://facebook.com/..."
                      className="pl-10 h-11 bg-background/50 hover:bg-background border-border/50 focus-visible:ring-blue-500 focus-visible:border-blue-500 transition-all duration-200" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="instagram" className="text-sm font-medium">Instagram</Label>
                  <div className="relative">
                    <Instagram className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                    <Input id="instagram" value={formData.instagram} onChange={handleChange}
                      placeholder="https://instagram.com/..."
                      className="pl-10 h-11 bg-background/50 hover:bg-background border-border/50 focus-visible:ring-blue-500 focus-visible:border-blue-500 transition-all duration-200" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="twitter" className="text-sm font-medium">X (Twitter)</Label>
                  <div className="relative">
                    <Twitter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                    <Input id="twitter" value={formData.twitter} onChange={handleChange}
                      placeholder="https://x.com/..."
                      className="pl-10 h-11 bg-background/50 hover:bg-background border-border/50 focus-visible:ring-blue-500 focus-visible:border-blue-500 transition-all duration-200" />
                  </div>
                </div>

                <div className="space-y-2 pt-2">
                  <Label htmlFor="otherLinks" className="text-sm font-medium">Other Links</Label>
                  <Textarea id="otherLinks" placeholder="https://vimeo.com/..." value={formData.otherLinks}
                    onChange={handleChange} className="min-h-[80px] bg-background/50 hover:bg-background border-border/50 resize-y p-3 font-mono text-xs focus-visible:ring-blue-500 focus-visible:border-blue-500 transition-all duration-200" />
                </div>
              </div>
            </div>

          </div>

          {/* COLUMN 3: Team Governance & QMS Compliance (Amber Theme) */}
          <div className="space-y-6 sm:space-y-8">
            
            {/* Company Leadership */}
            <div className="border border-border/50 rounded-[1.5rem] p-6 bg-gradient-to-br from-card via-card to-amber-500/5 shadow-sm hover:shadow-md hover:shadow-amber-500/5 hover:border-amber-500/30 transition-all duration-300">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-9 h-9 rounded-xl bg-amber-500/10 flex items-center justify-center shrink-0">
                  <Briefcase className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                </div>
                <h2 className="text-lg font-bold tracking-tight text-foreground">Company Leadership</h2>
              </div>
              <p className="text-xs text-muted-foreground mb-6 ml-12 leading-relaxed">The senior-most executive role — used in quality policies.</p>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Top Executive Title</Label>
                  <Select value={formData.topExecutiveTitle} onValueChange={(val) => setFormData(prev => ({ ...prev, topExecutiveTitle: val }))}>
                    <SelectTrigger className="h-11 bg-background/50 hover:bg-background border-border/50 focus-visible:ring-accent focus-visible:border-accent transition-all duration-200">
                      <SelectValue placeholder="Select title" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="CEO">CEO</SelectItem>
                      <SelectItem value="Managing Director">Managing Director</SelectItem>
                      <SelectItem value="Director">Director</SelectItem>
                      <SelectItem value="Managing Member">Managing Member</SelectItem>
                      <SelectItem value="Executive Chairman">Executive Chairman</SelectItem>
                      <SelectItem value="President">President</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Key Functional Roles */}
            <div className="border border-border/50 rounded-[1.5rem] p-6 bg-gradient-to-br from-card via-card to-amber-500/5 shadow-sm hover:shadow-md hover:shadow-amber-500/5 hover:border-amber-500/30 transition-all duration-300">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-9 h-9 rounded-xl bg-amber-500/10 flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                </div>
                <h2 className="text-lg font-bold tracking-tight text-foreground">Key Functional Roles</h2>
              </div>
              <p className="text-xs text-muted-foreground mb-6 ml-12 leading-relaxed">Job titles only — people come and go, but job titles remain. Used by AI when generating procedures.</p>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="purchasingRole" className="text-sm font-medium">Purchasing Responsible</Label>
                  <Input id="purchasingRole" value={formData.purchasingRole} onChange={handleChange}
                    placeholder="e.g. Managing Director" className="h-11 bg-background/50 hover:bg-background border-border/50 focus-visible:ring-accent focus-visible:border-accent transition-all duration-200" />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="supplierRole" className="text-sm font-medium">Supplier Management Responsible</Label>
                  <Input id="supplierRole" value={formData.supplierRole} onChange={handleChange}
                    placeholder="e.g. Admin Clerk" className="h-11 bg-background/50 hover:bg-background border-border/50 focus-visible:ring-accent focus-visible:border-accent transition-all duration-200" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="hrRole" className="text-sm font-medium">HR Manager</Label>
                  <Input id="hrRole" value={formData.hrRole} onChange={handleChange}
                    placeholder="e.g. Managing Director" className="h-11 bg-background/50 hover:bg-background border-border/50 focus-visible:ring-accent focus-visible:border-accent transition-all duration-200" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="trainingRole" className="text-sm font-medium">Training Coordinator</Label>
                  <p className="text-[11px] text-muted-foreground -mt-1 mb-1 line-clamp-1">Internal/external training & induction</p>
                  <Input id="trainingRole" value={formData.trainingRole} onChange={handleChange}
                    placeholder="e.g. Managing Director" className="h-11 bg-background/50 hover:bg-background border-border/50 focus-visible:ring-accent focus-visible:border-accent transition-all duration-200" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="releaseApproverRole" className="text-sm font-medium">Product / Service Release Approver</Label>
                  <p className="text-[11px] text-muted-foreground -mt-1 mb-1 line-clamp-1">Who signs off on final product release</p>
                  <Input id="releaseApproverRole" value={formData.releaseApproverRole} onChange={handleChange}
                    placeholder="e.g. Operations Manager" className="h-11 bg-background/50 hover:bg-background border-border/50 focus-visible:ring-accent focus-visible:border-accent transition-all duration-200" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="salesRole" className="text-sm font-medium">Sales Manager</Label>
                  <Input id="salesRole" value={formData.salesRole} onChange={handleChange}
                    placeholder="e.g. Operations Director" className="h-11 bg-background/50 hover:bg-background border-border/50 focus-visible:ring-accent focus-visible:border-accent transition-all duration-200" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tendersRole" className="text-sm font-medium">Tenders / Bids Responsible</Label>
                  <Input id="tendersRole" value={formData.tendersRole} onChange={handleChange}
                    placeholder="e.g. Managing Director" className="h-11 bg-background/50 hover:bg-background border-border/50 focus-visible:ring-accent focus-visible:border-accent transition-all duration-200" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="financeRole" className="text-sm font-medium">Invoicing / Finance Responsible</Label>
                  <Input id="financeRole" value={formData.financeRole} onChange={handleChange}
                    placeholder="e.g. Managing Director" className="h-11 bg-background/50 hover:bg-background border-border/50 focus-visible:ring-accent focus-visible:border-accent transition-all duration-200" />
                </div>
              </div>
            </div>

            {/* QMS AI Readiness */}
            <div className="border border-blue-500/20 bg-gradient-to-br from-blue-500/5 to-blue-500/10 rounded-[1.5rem] p-6 shadow-sm hover:shadow-md hover:shadow-blue-500/5 transition-all duration-300">
              <div className="flex items-start gap-3">
                <div className="p-2.5 bg-blue-500/15 rounded-xl shrink-0">
                  <ShieldCheck className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-blue-900 dark:text-blue-200 text-sm tracking-tight">QMS AI Readiness</h3>
                  <p className="text-xs text-blue-800/80 dark:text-blue-300/80 mt-1.5 leading-relaxed">
                    The AI actively reads your profile overview and role assignments to generate perfectly tailored ISO documentation. The more detail you provide, the better the results.
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end pt-6 border-t mt-4 relative z-10">
          <Button type="submit" size="lg" className="h-12 px-10 font-bold shadow-md hover:shadow-lg transition-all duration-300 bg-primary hover:bg-primary/90 text-primary-foreground gap-2 rounded-xl" disabled={loading}>
            {loading ? (
              <><Loader2 className="w-5 h-5 animate-spin" /> Saving...</>
            ) : (
              <><Save className="w-5 h-5" /> Save Profile</>
            )}
          </Button>
        </div>

      </form>
      ) : (
        <TeamManagement />
      )}
    </div>
  );
}

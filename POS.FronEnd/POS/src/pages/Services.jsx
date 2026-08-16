import React, { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { apiClient } from '@/api/posApi';
import { useQuery } from '@tanstack/react-query';
import ServiceCard from '@/components/services/ServiceCard';

const categories = [
  { key: 'all', label: 'All Services' },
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

export default function Services() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'all');
  const [sortBy, setSortBy] = useState('newest');

  const { data: services = [], isLoading } = useQuery({
    queryKey: ['services-shop'],
    queryFn: () => apiClient.entities.Service.filter({ is_active: true }, '-created_date', 100),
  });

  const filtered = useMemo(() => {
    let result = [...services];

    if (selectedCategory !== 'all') {
      result = result.filter(s => s.category?.toLowerCase() === selectedCategory.toLowerCase());
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(s =>
        s.title?.toLowerCase().includes(q) ||
        s.description?.toLowerCase().includes(q) ||
        s.standardUser_name?.toLowerCase().includes(q) ||
        s.service_area?.toLowerCase().includes(q)
      );
    }

    if (sortBy === 'price_low') result.sort((a, b) => (a.price || 0) - (b.price || 0));
    else if (sortBy === 'price_high') result.sort((a, b) => (b.price || 0) - (a.price || 0));
    else if (sortBy === 'name') result.sort((a, b) => a.title?.localeCompare(b.title));

    return result;
  }, [services, selectedCategory, search, sortBy]);

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    if (cat === 'all') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', cat);
    }
    setSearchParams(searchParams);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="font-heading font-bold text-2xl sm:text-3xl mb-1">Services</h1>
        <p className="text-muted-foreground text-sm">Find trusted professionals near you</p>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search services, skills, location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 rounded-full bg-card"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2">
              <X className="w-4 h-4 text-muted-foreground" />
            </button>
          )}
        </div>
        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger className="w-full sm:w-44 rounded-full bg-card">
            <SlidersHorizontal className="w-4 h-4 mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest First</SelectItem>
            <SelectItem value="price_low">Price: Low to High</SelectItem>
            <SelectItem value="price_high">Price: High to Low</SelectItem>
            <SelectItem value="name">Name A-Z</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Category Pills */}
      <div className="flex gap-2 overflow-x-auto pb-4 mb-6 scrollbar-hide">
        {categories.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => handleCategoryChange(key)}
            className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all ${
              selectedCategory === key
                ? 'bg-primary text-primary-foreground'
                : 'bg-card border hover:border-primary/30 text-muted-foreground hover:text-foreground'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Services Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {Array(6).fill(0).map((_, i) => (
            <div key={i} className="bg-card rounded-2xl border overflow-hidden animate-pulse flex flex-col h-[300px]">
              <div className="h-40 bg-muted" />
              <div className="p-4 flex flex-col gap-2 flex-1">
                <div className="h-4 bg-muted rounded w-1/3" />
                <div className="h-5 bg-muted rounded w-3/4" />
                <div className="mt-auto h-8 bg-muted rounded w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {filtered.map((service, i) => (
            <ServiceCard key={service.id} service={service} index={i} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <p className="text-muted-foreground text-lg mb-2">No services found</p>
          <p className="text-sm text-muted-foreground">Try adjusting your search or filters</p>
        </div>
      )}
    </div>
  );
}

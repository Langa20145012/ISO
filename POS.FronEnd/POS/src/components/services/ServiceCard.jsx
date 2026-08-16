import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Wrench } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export default function ServiceCard({ service, index }) {
  return (
    <div
      className="group bg-card rounded-2xl border overflow-hidden transition-all hover:shadow-lg hover:border-primary/30 flex flex-col h-full opacity-0 animate-[fadeInUp_0.5s_ease-out_forwards]"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <Link to={`/service/${service.id}`} className="block relative aspect-video overflow-hidden bg-muted">
        {service.image_url ? (
          <img
            src={service.image_url}
            alt={service.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground">
            <Wrench className="w-12 h-12 opacity-20" />
          </div>
        )}
        <div className="absolute top-2 left-2 flex gap-1">
          <Badge variant="secondary" className="bg-background/80 backdrop-blur-sm border-0 font-medium shadow-sm capitalize">
            {service.category}
          </Badge>
        </div>
      </Link>

      <div className="p-4 flex flex-col flex-1">
        <Link to={`/service/${service.id}`} className="block mb-2 group/title">
          <p className="text-xs text-muted-foreground mb-1">{service.standardUser_name}</p>
          <h3 className="font-semibold text-base line-clamp-2 leading-tight group-hover/title:text-primary transition-colors">
            {service.title}
          </h3>
        </Link>

        <div className="flex items-center gap-1 text-xs text-muted-foreground mb-3">
          <MapPin className="w-3 h-3" />
          <span className="truncate">{service.service_area || 'Local'}</span>
        </div>

        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <div>
            <div className="text-lg font-bold tracking-tight text-primary flex items-baseline gap-1">
              {service.pricing_type === 'Quote' ? (
                <span>Quote req.</span>
              ) : (
                <>
                  <span className="text-sm font-semibold">R</span>
                  {service.price?.toFixed(2)}
                  {service.pricing_type === 'Hourly' && <span className="text-xs font-normal text-muted-foreground">/hr</span>}
                </>
              )}
            </div>
          </div>

          <Link to={`/service/${service.id}`}>
            <Button size="sm" className="rounded-full px-4 shrink-0 transition-transform active:scale-95 shadow-sm">
              Book Now
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

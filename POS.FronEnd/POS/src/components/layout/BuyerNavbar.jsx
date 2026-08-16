import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Search, User, Store, LogOut, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/lib/AuthContext';
import { apiClient } from '@/api/posApi';

export default function BuyerNavbar() {
  const { count } = useCart();
  const location = useLocation();
  const { user, logout } = useAuth();
  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 bg-card/80 backdrop-blur-xl border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          <Link to="/home" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
              <Store className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-heading font-bold text-xl tracking-tight">
              ISO<span className="text-accent">&nbsp;Standards III</span>
            </span>
          </Link>

          <div className="flex items-center gap-1 sm:gap-2">


            {user?.role !== 'buyer' && (
              <Link to="/standardUser/dashboard">
                <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground">
                  <User className="w-4 h-4" />
                  <span className="hidden sm:inline text-[1.2em]">Dashboard</span>
                </Button>
              </Link>
            )}

            {user && (
              <div className="flex flex-col items-end mr-2 ml-2">
                <span className="text-sm font-semibold leading-none">{user.full_name || 'User'}</span>
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider mt-1">{user.role}</span>
              </div>
            )}

            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground"
              onClick={() => logout()}
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}
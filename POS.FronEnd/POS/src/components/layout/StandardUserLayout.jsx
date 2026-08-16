import React, { useState } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import StandardUserSidebar from './StandardUserSidebar';
import { Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/AuthContext';

export default function StandardUserLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuth();

  if (user && user.role === 'buyer') {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen bg-black flex flex-col justify-center relative overflow-hidden p-2 sm:p-3 md:p-4 lg:p-5 selection:bg-primary/30">
      {/* Fixed Background Image & Gradients (matching Landing page) */}
      <div
        className="fixed inset-0 bg-cover bg-center bg-no-repeat z-0"
        style={{
          backgroundImage: `url(${import.meta.env.PROD ? '' : ''})`
        }}
      />
      <div className="fixed inset-0 bg-gradient-to-tr from-slate-900/95 via-slate-900/80 to-primary/30 z-0" />
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-accent/20 via-transparent to-transparent z-0" />
      
      {/* Grid Pattern Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none z-0" />

      {/* Main card */}
      <div className="flex-1 w-full bg-background/95 backdrop-blur-md rounded-[2rem] border shadow-2xl overflow-hidden flex flex-col lg:flex-row z-10">
        {/* Mobile overlay */}
        {sidebarOpen && (
          <div className="fixed inset-0 bg-black/40 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
        )}

        {/* Sidebar */}
        <div className={`fixed inset-y-0 left-0 z-50 transform transition-transform lg:relative lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          <StandardUserSidebar />
        </div>

        {/* Main */}
        <div className="flex-1 min-w-0 flex flex-col">
          <div className="lg:hidden sticky top-0 z-30 bg-card/80 backdrop-blur-xl border-b px-4 h-14 flex items-center">
            <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(true)}>
              <Menu className="w-5 h-5" />
            </Button>
            <span className="ml-3 font-heading font-semibold">StandardUser Portal</span>
          </div>
          <div className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
            <main className="w-full bg-card/90 backdrop-blur-xl border-2 border-primary/20 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.12)] p-6 sm:p-8 lg:p-10 min-h-full relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-primary via-accent to-primary" />
              <Outlet />
            </main>
          </div>
        </div>
      </div>
    </div>
  );
}
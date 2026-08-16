import React from 'react';
import { Outlet } from 'react-router-dom';
import BuyerNavbar from './BuyerNavbar';

export default function BuyerLayout() {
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
      <div className="flex-1 max-w-7xl mx-auto w-full bg-background/95 backdrop-blur-md rounded-[2rem] border shadow-2xl overflow-hidden flex flex-col z-10">
        <BuyerNavbar />
        <main className="flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
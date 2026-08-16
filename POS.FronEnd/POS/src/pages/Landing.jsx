import React, { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Store, LogIn, UserPlus, ArrowRight, ShieldCheck, FileCheck, Users, Activity, BarChart3, Settings, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/AuthContext';

const carouselItems = [
  {
    id: 'iso-9001',
    title: 'ISO 9001:2015',
    category: 'Quality Management',
    description: 'Ensure consistent quality in your products and services with the world\'s most recognized Quality Management System standard.',
    image_url: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1200&q=80',
    icon: ShieldCheck
  },
  {
    id: 'iso-14001',
    title: 'ISO 14001:2015',
    category: 'Environmental',
    description: 'Improve your environmental performance through more efficient use of resources and reduction of waste.',
    image_url: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=1200&q=80',
    icon: Activity
  },
  {
    id: 'iso-45001',
    title: 'ISO 45001:2018',
    category: 'Health & Safety',
    description: 'Reduce workplace risks and create safer working conditions for your employees.',
    image_url: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1200&q=80',
    icon: Users
  },
  {
    id: 'iso-27001',
    title: 'ISO 27001:2022',
    category: 'Information Security',
    description: 'Keep your information assets secure with a robust Information Security Management System.',
    image_url: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=1200&q=80',
    icon: FileCheck
  }
];

export default function Landing() {
  const { isAuthenticated, user } = useAuth();
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % carouselItems.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % carouselItems.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + carouselItems.length) % carouselItems.length);

  // If already logged in, redirect them to their respective dashboard/home
  if (isAuthenticated) {
    if (user?.role === 'standardUser' || user?.role === 'admin') {
      return <Navigate to="/standardUser/dashboard" replace />;
    }
    if (user?.role === 'delivery') {
      return <Navigate to="/standardUser/orders" replace />;
    }
    return <Navigate to="/home" replace />;
  }

  return (
    <div className="min-h-screen bg-black flex flex-col selection:bg-primary/30 relative">
      
      {/* Fixed Background Gradients */}
      <div
        className="fixed inset-0 bg-cover bg-center bg-no-repeat z-0"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=2000&q=80')`
        }}
      />
      <div className="fixed inset-0 bg-gradient-to-tr from-slate-900/95 via-slate-900/80 to-primary/30 z-0" />
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-accent/20 via-transparent to-transparent z-0" />
      
      {/* Content wrapper */}
      <div className="relative z-10 flex flex-col min-h-screen w-full max-w-[1600px] mx-auto overflow-hidden bg-black/10 backdrop-blur-sm border-x border-white/5 shadow-2xl">
        
        {/* Header */}
        <header className="w-full z-50 px-6 py-6 flex items-center justify-between sticky top-0 bg-black/20 backdrop-blur-xl border-b border-white/10">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
              <Store className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-heading font-black text-2xl tracking-tight text-white drop-shadow-sm">
              ISO<span className="text-accent">Standards III</span>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost" className="text-white hover:bg-white/10 hover:text-white font-semibold rounded-full px-6">
                Log in
              </Button>
            </Link>
            <Link to="/register">
              <Button className="font-semibold shadow-lg shadow-primary/30 rounded-full px-6 gap-2 border border-primary/50">
                <UserPlus className="w-4 h-4" /> Sign Up
              </Button>
            </Link>
          </div>
        </header>

        {/* Hero Section with Standalone Carousel and Centered Text Below */}
        <section className="relative flex flex-col items-center justify-center pt-12 pb-20 px-4 sm:px-6">
          <div className="w-full mx-auto flex flex-col items-center">
            
            {/* Standalone Carousel */}
            <div className="w-full flex flex-col justify-center mb-12">
              <div className="relative w-full h-[400px] md:h-[500px] lg:h-[600px] rounded-3xl overflow-hidden border border-white/20 shadow-2xl bg-black group ring-1 ring-white/10">
                <AnimatePresence mode="wait">
                  {carouselItems.map((item, idx) => {
                    if (idx !== currentSlide) return null;
                    const Icon = item.icon;
                    return (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.5 }}
                        className="absolute inset-0 w-full h-full flex flex-col"
                      >
                        <div className="relative flex-1 w-full h-full overflow-hidden">
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent z-10" />
                          <div className="absolute inset-0 bg-gradient-to-br from-primary/30 via-transparent to-accent/30 mix-blend-overlay z-10" />
                          <img
                            src={item.image_url}
                            alt={item.title}
                            className="w-full h-full object-cover transition-transform duration-[10000ms] ease-out group-hover:scale-110"
                          />
                          
                          <div className="absolute top-6 left-6 z-20">
                            <span className="bg-black/60 backdrop-blur-md border border-white/10 text-white font-heading text-xs font-semibold px-4 py-2 rounded-full shadow-lg flex items-center gap-2 uppercase tracking-wider">
                              <Sparkles className="w-4 h-4 text-accent" />
                              {item.category}
                            </span>
                          </div>

                          <div className="absolute bottom-8 left-8 right-8 z-20 bg-black/60 backdrop-blur-xl border border-white/10 p-6 rounded-3xl shadow-2xl transition-transform duration-500 group-hover:-translate-y-2">
                            <div className="flex items-center gap-4 mb-3">
                              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-accent p-0.5 shadow-lg shrink-0">
                                <div className="w-full h-full bg-black/50 rounded-[10px] flex items-center justify-center backdrop-blur-sm">
                                  <Icon className="w-6 h-6 text-white" />
                                </div>
                              </div>
                              <h3 className="font-heading font-bold text-white text-2xl drop-shadow-sm">
                                {item.title}
                              </h3>
                            </div>
                            <p className="text-white/80 text-sm leading-relaxed">
                              {item.description}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>

                {/* Navigation Arrows */}
                <button onClick={prevSlide} className="absolute left-4 top-1/2 -translate-y-1/2 z-30 w-12 h-12 rounded-full bg-black/50 backdrop-blur-xl border border-white/20 flex items-center justify-center shadow-xl hover:bg-white/20 hover:border-white/40 transition-all opacity-0 group-hover:opacity-100 duration-300">
                  <ChevronLeft className="w-6 h-6 text-white" />
                </button>
                <button onClick={nextSlide} className="absolute right-4 top-1/2 -translate-y-1/2 z-30 w-12 h-12 rounded-full bg-black/50 backdrop-blur-xl border border-white/20 flex items-center justify-center shadow-xl hover:bg-white/20 hover:border-white/40 transition-all opacity-0 group-hover:opacity-100 duration-300">
                  <ChevronRight className="w-6 h-6 text-white" />
                </button>

                {/* Navigation Dots */}
                <div className="absolute bottom-[140px] left-1/2 -translate-x-1/2 z-30 flex gap-2.5 bg-black/40 px-5 py-2.5 rounded-full backdrop-blur-md border border-white/10">
                  {carouselItems.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentSlide(idx)}
                      className={`h-2 rounded-full transition-all duration-500 ${
                        idx === currentSlide ? 'bg-primary w-8 shadow-[0_0_12px_rgba(var(--primary),0.8)]' : 'bg-white/40 hover:bg-white/80 w-2'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Centered Glassmorphic Text Card */}
            <div className="w-full z-20 mt-12">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-8 sm:p-12 shadow-2xl relative overflow-hidden text-center flex flex-col items-center"
              >
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-accent to-primary" />
                
                <h1 className="font-heading font-black text-2xl sm:text-3xl lg:text-4xl text-white tracking-tight leading-tight mb-4">
                  Master Compliance with <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent filter drop-shadow-sm inline-block mt-2">
                    ISO Standards III
                  </span>
                </h1>
                
                <p className="text-white/70 text-lg sm:text-xl mb-8 max-w-2xl mx-auto font-light leading-relaxed">
                  Streamline your certification journey. Our platform provides the comprehensive tools, documentation controls, and audit trails required to implement, maintain, and excel in ISO standards compliance globally.
                </p>
                
                <div className="flex flex-col sm:flex-row justify-center gap-4">
                  <Link to="/register" className="w-full sm:w-auto">
                    <Button size="lg" className="w-full sm:w-auto rounded-full px-8 h-14 text-base gap-2 font-heading font-bold shadow-[0_0_20px_rgba(var(--primary),0.4)] hover:shadow-[0_0_30px_rgba(var(--primary),0.6)] hover:-translate-y-1 transition-all">
                      Start Your Journey <ArrowRight className="w-5 h-5" />
                    </Button>
                  </Link>
                  <Link to="/login" className="w-full sm:w-auto">
                    <Button size="lg" variant="outline" className="w-full sm:w-auto rounded-full px-8 h-14 text-base gap-2 font-heading font-bold bg-white/5 text-white border-white/20 hover:bg-white/15 hover:border-white/40 hover:text-white hover:-translate-y-1 transition-all">
                      <LogIn className="w-5 h-5" /> Sign In
                    </Button>
                  </Link>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Features Showcase */}
        <section className="bg-slate-900/40 py-24 rounded-t-[3rem] border-t border-white/5 relative z-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <div>
                <h2 className="font-heading font-black text-2xl sm:text-3xl tracking-tight text-white mb-6">Comprehensive <span className="text-accent">QMS Tools</span></h2>
                <p className="text-white/60 text-lg mb-10 leading-relaxed font-light">
                  We've digitized the entire Quality Management lifecycle, eliminating paper trails and disconnected spreadsheets. Everything you need to pass your next external audit is right here.
                </p>
                
                <div className="space-y-6">
                  {[
                    { title: "Document Control", desc: "Version history, approval workflows, and centralized storage.", icon: FileCheck },
                    { title: "Non-Conformance Tracking", desc: "Log, investigate, and resolve NCRs with automated CAPA workflows.", icon: BarChart3 },
                    { title: "Management Reviews", desc: "Schedule, minute, and track action items from management reviews.", icon: Users },
                    { title: "Audit Management", desc: "Plan internal audits, build checklists, and generate instant reports.", icon: Settings }
                  ].map((feature, i) => (
                    <motion.div 
                      key={i} 
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.1 }}
                      className="flex gap-5 items-start p-4 rounded-2xl hover:bg-white/5 border border-transparent hover:border-white/10 transition-colors"
                    >
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center shrink-0 border border-primary/20">
                        <feature.icon className="w-7 h-7 text-primary" />
                      </div>
                      <div>
                        <h4 className="font-bold text-white text-xl mb-1">{feature.title}</h4>
                        <p className="text-white/60 leading-relaxed">{feature.desc}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
              
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-tr from-primary/30 to-accent/30 blur-[100px] rounded-full" />
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8 }}
                >
                  <img 
                    src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=80" 
                    alt="Dashboard Preview" 
                    className="relative z-10 rounded-[2.5rem] border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)]"
                  />
                </motion.div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

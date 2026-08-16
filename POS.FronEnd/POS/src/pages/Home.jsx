import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, FileCheck, Users, Activity, BarChart3, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';

const standards = [
  {
    id: 'iso-9001',
    title: 'ISO 9001',
    name: 'Quality Management',
    description: 'Ensure consistent quality in your products and services with the world\'s most recognized Quality Management System standard.',
    icon: ShieldCheck,
    color: 'from-blue-500 to-cyan-400'
  },
  {
    id: 'iso-14001',
    title: 'ISO 14001',
    name: 'Environmental Management',
    description: 'Improve your environmental performance through more efficient use of resources and reduction of waste.',
    icon: Activity,
    color: 'from-green-500 to-emerald-400'
  },
  {
    id: 'iso-45001',
    title: 'ISO 45001',
    name: 'Health & Safety',
    description: 'Reduce workplace risks and create safer working conditions for your employees.',
    icon: Users,
    color: 'from-orange-500 to-yellow-400'
  },
  {
    id: 'iso-27001',
    title: 'ISO 27001',
    name: 'Information Security',
    description: 'Keep your information assets secure with a robust Information Security Management System.',
    icon: FileCheck,
    color: 'from-purple-500 to-pink-400'
  }
];

export default function Home() {
  return (
    <div>
      {/* Premium Glassmorphic Hero */}
      <section className="relative min-h-[600px] flex items-center justify-center overflow-hidden rounded-b-3xl">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=2000&q=80')`
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-tr from-slate-900/95 via-slate-900/80 to-primary/40" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-accent/20 via-transparent to-transparent" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 relative z-10 w-full">
          <div className="max-w-3xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-8 sm:p-12 shadow-2xl relative overflow-hidden"
            > 
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-accent to-primary" />
              <h1 className="font-heading font-black text-xl sm:text-2xl lg:text-3xl text-white tracking-tight leading-tight mb-4">
                Master Compliance with <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent inline-block mt-1">ISO Standards III</span>
              </h1>                                 
              <p className="text-white/70 text-lg sm:text-xl mb-8 font-light leading-relaxed">
                Streamline your certification journey. Our platform provides the comprehensive tools, documentation controls, and audit trails required to implement, maintain, and excel in ISO standards compliance.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Link to="/standardUser/dashboard">
                  <Button size="lg" className="rounded-full px-8 h-14 text-base gap-2 font-heading font-bold shadow-[0_0_20px_rgba(var(--primary),0.4)] hover:shadow-[0_0_30px_rgba(var(--primary),0.6)] transition-all">
                    Access Dashboard <ArrowRight className="w-5 h-5" />
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ISO Standards Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
        <div className="text-center mb-16">
          <h2 className="font-heading font-bold text-3xl tracking-tight mb-4">Supported <span className="text-accent">Standards</span></h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Our platform is built from the ground up to support the complex requirements of the world's leading management system standards.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {standards.map((standard, index) => {
            const Icon = standard.icon;
            return (
              <motion.div
                key={standard.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-card border border-border/50 rounded-3xl p-8 hover:border-primary/50 hover:shadow-2xl transition-all duration-300 group relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br opacity-10 blur-3xl group-hover:opacity-20 transition-opacity duration-500 rounded-full -mr-16 -mt-16 pointer-events-none" />
                
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${standard.color} p-0.5 mb-6 shadow-lg`}>
                  <div className="w-full h-full bg-card rounded-[14px] flex items-center justify-center">
                    <Icon className="w-6 h-6 text-foreground" />
                  </div>
                </div>
                
                <h3 className="font-heading font-bold text-xl mb-1">{standard.title}</h3>
                <h4 className="text-sm font-semibold text-accent mb-4 tracking-wide uppercase">{standard.name}</h4>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {standard.description}
                </p>
              </motion.div>
            )
          })}
        </div>
      </section>
      
      {/* Features Showcase */}
      <section className="bg-slate-900/5 py-20 rounded-t-3xl border-t border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="font-heading font-bold text-2xl tracking-tight mb-6">Comprehensive <span className="text-accent">QMS Tools</span></h2>
              <p className="text-muted-foreground text-lg mb-8 leading-relaxed">
                We've digitized the entire Quality Management lifecycle, eliminating paper trails and disconnected spreadsheets. Everything you need to pass your next external audit is right here.
              </p>
              
              <div className="space-y-6">
                {[
                  { title: "Document Control", desc: "Version history, approval workflows, and centralized storage.", icon: FileCheck },
                  { title: "Non-Conformance Tracking", desc: "Log, investigate, and resolve NCRs with automated CAPA workflows.", icon: BarChart3 },
                  { title: "Management Reviews", desc: "Schedule, minute, and track action items from management reviews.", icon: Users },
                  { title: "Audit Management", desc: "Plan internal audits, build checklists, and generate instant reports.", icon: Settings }
                ].map((feature, i) => (
                  <div key={i} className="flex gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                      <feature.icon className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-bold text-lg">{feature.title}</h4>
                      <p className="text-muted-foreground">{feature.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-accent/20 blur-3xl rounded-[3rem]" />
              <img 
                src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80" 
                alt="Dashboard Preview" 
                className="relative z-10 rounded-[2rem] border border-white/10 shadow-2xl"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
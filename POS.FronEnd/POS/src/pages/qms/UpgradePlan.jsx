import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, Sparkles, Star, Zap } from 'lucide-react';

const plans = [
  {
    name: 'Standard QMS',
    price: 'R999',
    desc: 'For small business audits and basic documentation compliance.',
    features: ['5 User Accounts', '100 Active Documents', 'NCR Findings Log', 'Email Support', 'Basic Metrology Log'],
    icon: Zap,
    color: 'border-border',
    buttonVariant: 'outline',
    buttonColor: 'border-orange-500/25 text-orange-600 hover:bg-orange-500/5',
    tag: null
  },
  {
    name: 'Premium QMS',
    price: 'R1,799',
    desc: 'For expanding teams requiring supplier management and competence logs.',
    features: ['20 User Accounts', '500 Active Documents', 'NCR Findings Log', 'Supplier ASL Evaluations', 'HR Competence Matrix', 'Calibration Due Tracking', 'Priority Email Support'],
    icon: Sparkles,
    color: 'border-border',
    buttonVariant: 'outline',
    buttonColor: 'border-orange-500/25 text-orange-600 hover:bg-orange-500/5',
    tag: null
  },
  {
    name: 'Enterprise QMS',
    price: 'R2,499',
    desc: 'Complete QMS solution with unlimited records, audit logs, and premium compliance features.',
    features: ['Unlimited User Accounts', 'Unlimited Documents', 'Full Audit program scheduler', 'Management review meetings log', 'Customer NPS evaluations', 'SWOT & Context analysis', 'Supplier ASL Evaluations', 'HR Competence Matrix', 'Dedicated Account Manager'],
    icon: Star,
    color: 'border-orange-500 ring-2 ring-orange-500/20 relative scale-105 shadow-xl',
    buttonVariant: 'default',
    buttonColor: 'bg-orange-500 hover:bg-orange-600 text-white font-bold',
    tag: 'MOST POPULAR'
  }
];

export default function UpgradePlan() {
  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-2 mt-4">
        <Badge className="bg-orange-500/10 text-orange-600 hover:bg-orange-500/20 border-0 font-bold uppercase tracking-wider">UPGRADE SYSTEM PLAN</Badge>
        <h1 className="font-heading font-black text-3xl sm:text-4xl text-foreground leading-tight tracking-tight">Flexible plans built to grow with your compliance targets</h1>
        <p className="text-muted-foreground text-sm leading-relaxed">Choose the subscription level that fits your metrology calibration requirements and quality assurance audit scopes.</p>
      </div>

      {/* Grid: Pricing Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8 max-w-6xl mx-auto items-stretch">
        {plans.map((p, i) => (
          <Card key={i} className={`border bg-card flex flex-col justify-between p-6 ${p.color}`}>
            {p.tag && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-orange-500 text-white text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full shadow">
                {p.tag}
              </span>
            )}
            <div>
              <CardHeader className="p-0 pb-4">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-sm font-bold uppercase tracking-wider text-muted-foreground">{p.name}</span>
                  <div className="w-8 h-8 rounded-lg bg-orange-500/10 flex items-center justify-center text-orange-500 shrink-0">
                    <p.icon className="w-4 h-4" />
                  </div>
                </div>
                <div className="flex items-baseline gap-1 my-3">
                  <h2 className="font-heading font-black text-4xl text-foreground">{p.price}</h2>
                  <span className="text-xs text-muted-foreground font-semibold uppercase">/ month</span>
                </div>
                <CardDescription className="text-xs leading-relaxed">{p.desc}</CardDescription>
              </CardHeader>

              <CardContent className="p-0 border-t pt-4 space-y-3">
                <h4 className="font-heading font-bold text-[10px] text-foreground/80 uppercase tracking-wider">Features Included:</h4>
                <ul className="space-y-2">
                  {p.features.map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs text-muted-foreground leading-normal">
                      <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </div>
            <div className="pt-6">
              <Button variant={p.buttonVariant} className={`w-full rounded-full text-xs font-semibold h-10 ${p.buttonColor}`}>
                {p.tag ? 'Keep Current Plan' : 'Upgrade Plan'}
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CreditCard, Shield, Download, FileText, CheckCircle2 } from 'lucide-react';

const invoices = [
  { id: 1, invoiceNo: 'INV-2026-004', amount: 'R2,499.00', date: '2026-06-01', status: 'Paid' },
  { id: 2, invoiceNo: 'INV-2026-003', amount: 'R2,499.00', date: '2026-05-01', status: 'Paid' },
  { id: 3, invoiceNo: 'INV-2026-002', amount: 'R2,499.00', date: '2026-04-01', status: 'Paid' },
];

export default function BillingPlan() {
  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-heading font-black text-2xl sm:text-3xl text-foreground mb-1">Billing & Plan</h1>
        <p className="text-muted-foreground text-sm">Review your billing invoices, current subscription plans, and update your active payment card.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Active Plan Detail - Left */}
        <Card className="md:col-span-7 border bg-card shadow-sm flex flex-col justify-between overflow-hidden relative">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-orange-500" />
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <Badge className="bg-orange-500/10 text-orange-600 hover:bg-orange-500/20 border-0 mb-2 font-bold">CURRENT PLAN</Badge>
                <CardTitle className="font-heading font-black text-2xl">Enterprise QMS Plan</CardTitle>
                <CardDescription className="text-xs mt-1">Full access to document registers, audits, and NCR logs.</CardDescription>
              </div>
              <h3 className="font-heading font-black text-xl text-primary">R2,499<span className="text-xs text-muted-foreground font-semibold">/mo</span></h3>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="border-t pt-4 space-y-2">
              <h4 className="font-heading font-bold text-xs text-foreground/80 uppercase">Included in your plan:</h4>
              <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground font-medium">
                <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" /> Unlimited Documents</div>
                <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" /> Audit Scheduler</div>
                <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" /> Supplier Management</div>
                <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" /> Custom training registers</div>
              </div>
            </div>
            <div className="border-t pt-4 flex items-center justify-between">
              <div className="text-xs text-muted-foreground">
                Next billing date: <strong>July 1, 2026</strong>
              </div>
              <Button className="rounded-full bg-orange-500 hover:bg-orange-600 text-white font-semibold text-xs h-9">
                Manage Sub
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Credit Card Mockup - Right */}
        <Card className="md:col-span-5 border bg-card shadow-sm">
          <CardHeader>
            <CardTitle className="font-heading font-bold text-lg flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-orange-500" /> Payment Details
            </CardTitle>
            <CardDescription className="text-xs">Your active credit card for subscription renewals.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Glassmorphic card graphic */}
            <div className="bg-gradient-to-tr from-slate-900 via-slate-800 to-orange-950/80 border border-white/10 rounded-2xl p-5 text-white shadow-lg flex flex-col justify-between h-36">
              <div className="flex justify-between items-start">
                <Shield className="w-8 h-8 text-orange-500" />
                <span className="font-bold text-sm tracking-widest text-slate-400">VISA</span>
              </div>
              <div>
                <p className="font-mono text-sm tracking-widest">••••  ••••  ••••  8824</p>
                <div className="flex justify-between items-end mt-3">
                  <div>
                    <span className="text-[9px] uppercase tracking-wider text-slate-400">Card Holder</span>
                    <p className="text-xs font-semibold">OPTIMUM EVOLUTION</p>
                  </div>
                  <div className="text-right">
                    <span className="text-[9px] uppercase tracking-wider text-slate-400">Expiry</span>
                    <p className="text-xs font-semibold">12 / 29</p>
                  </div>
                </div>
              </div>
            </div>
            <Button variant="outline" className="w-full rounded-full text-xs font-semibold h-10 border-orange-500/25 hover:bg-orange-500/5 text-orange-600">
              Update Credit Card
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Invoice Statements */}
      <Card className="border bg-card shadow-sm">
        <CardHeader className="pb-3 border-b">
          <CardTitle className="font-heading font-bold text-lg flex items-center gap-2">
            <FileText className="w-5 h-5 text-orange-500" /> Billing History & Invoices
          </CardTitle>
          <CardDescription className="text-xs">Review and download past invoice statements generated for your QMS portal.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-muted/30 border-b text-muted-foreground font-semibold">
                <th className="p-4">Invoice Number</th>
                <th className="p-4">Date Generated</th>
                <th className="p-4">Total Amount</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map(inv => (
                <tr key={inv.id} className="border-b hover:bg-muted/10 transition-colors">
                  <td className="p-4 font-mono font-bold text-foreground">{inv.invoiceNo}</td>
                  <td className="p-4 text-muted-foreground">{inv.date}</td>
                  <td className="p-4 font-semibold text-foreground">{inv.amount}</td>
                  <td className="p-4">
                    <Badge className="bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 border-0">Paid</Badge>
                  </td>
                  <td className="p-4 text-right">
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-orange-500"><Download className="w-4 h-4" /></Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}

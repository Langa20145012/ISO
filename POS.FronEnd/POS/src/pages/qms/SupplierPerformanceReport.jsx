import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Trash2, FileText, Download, Mail, Copy, X } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip } from 'recharts';
import { apiClient } from '@/api/posApi';
import toast from 'react-hot-toast';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const TARGET = 70;

export default function SupplierPerformanceReport({ supplier, onBack }) {
  const [year, setYear] = useState(2026);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const reportRef = React.useRef(null);
  
  // Modal State for Email
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [emailTo, setEmailTo] = useState(supplier?.email || '');
  
  // State for 12 months
  const [monthlyData, setMonthlyData] = useState(() => 
    MONTHS.map(m => ({
      month: `${m} ${year}`,
      quality: '',
      delivery: '',
      communication: '',
      total: null,
      ncrs: 0
    }))
  );

  useEffect(() => {
    if (supplier?.id) {
      fetchScores();
    }
  }, [supplier?.id, year]);

  const fetchScores = async () => {
    setLoading(true);
    try {
      const res = await apiClient.qmsCore.getSupplierScores(supplier.id, year);
      
      if (res && res.length > 0) {
        // Map fetched data onto our 12 months
        setMonthlyData(prev => prev.map(mItem => {
          const fetched = res.find(r => r.month === mItem.month);
          if (fetched) {
            return {
              ...mItem,
              quality: fetched.qualityScore ?? '',
              delivery: fetched.deliveryScore ?? '',
              communication: fetched.communicationScore ?? '',
              ncrs: fetched.ncrs ?? 0,
              total: calculateTotal(fetched.qualityScore, fetched.deliveryScore, fetched.communicationScore)
            };
          }
          return mItem;
        }));
      }
    } catch (err) {
      toast.error('Failed to load supplier scores');
    } finally {
      setLoading(false);
    }
  };

  const calculateTotal = (q, d, c) => {
    const qVal = parseFloat(q);
    const dVal = parseFloat(d);
    const cVal = parseFloat(c);
    if (!isNaN(qVal) && !isNaN(dVal) && !isNaN(cVal)) {
      return Math.round((qVal * 0.4) + (dVal * 0.3) + (cVal * 0.3));
    }
    return null;
  };

  const handleInputChange = (index, field, value) => {
    setMonthlyData(prev => {
      const newData = [...prev];
      newData[index] = { ...newData[index], [field]: value };
      
      // Auto calc total
      newData[index].total = calculateTotal(newData[index].quality, newData[index].delivery, newData[index].communication);
      
      return newData;
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = monthlyData.map(m => ({
        supplierId: supplier.id,
        month: m.month,
        year: year,
        qualityScore: m.quality !== '' ? parseInt(m.quality) : null,
        deliveryScore: m.delivery !== '' ? parseInt(m.delivery) : null,
        communicationScore: m.communication !== '' ? parseInt(m.communication) : null,
        ncrs: m.ncrs !== '' ? parseInt(m.ncrs) : 0
      }));

      await apiClient.qmsCore.saveSupplierScores(supplier.id, payload);
      toast.success('Scores saved successfully');
    } catch (err) {
      toast.error('Failed to save scores');
    } finally {
      setSaving(false);
    }
  };

  const handleClear = () => {
    setMonthlyData(prev => prev.map(m => ({ ...m, quality: '', delivery: '', communication: '', total: null, ncrs: 0 })));
  };

  // Calculations for Grade
  const completedMonths = monthlyData.filter(m => m.total !== null);
  const avgYTD = completedMonths.length > 0 
    ? Math.round(completedMonths.reduce((acc, curr) => acc + curr.total, 0) / completedMonths.length)
    : 0;

  let grade = 'N/A';
  let gradeColor = 'bg-slate-200 text-slate-500';
  if (completedMonths.length > 0) {
    if (avgYTD >= 85) { grade = 'A'; gradeColor = 'bg-emerald-500 text-white'; }
    else if (avgYTD >= 70) { grade = 'B'; gradeColor = 'bg-amber-500 text-white'; }
    else { grade = 'C'; gradeColor = 'bg-rose-500 text-white'; }
  }

  // Chart Data format
  const chartData = monthlyData.map(m => ({
    name: m.month.split(' ')[0], // 'Jan'
    quality: m.quality !== '' ? parseFloat(m.quality) : 0,
    delivery: m.delivery !== '' ? parseFloat(m.delivery) : 0,
    communication: m.communication !== '' ? parseFloat(m.communication) : 0,
    ncrs: m.ncrs !== '' ? parseInt(m.ncrs) : 0
  }));

  const handleCopyLink = () => {
    const link = `${window.location.origin}/report/supplier/${supplier.id}`;
    navigator.clipboard.writeText(link);
    toast.success('Report link copied to clipboard');
  };

  const handleSendLink = (e) => {
    e.preventDefault();
    setIsEmailModalOpen(false);
    toast.success(`Report link sent to ${emailTo}`);
  };

  const handleDownloadPDF = async () => {
    if (!reportRef.current) return;
    try {
      const toastId = toast.loading('Generating PDF...');
      const canvas = await html2canvas(reportRef.current, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Supplier_Report_${supplier.supplierName.replace(/\s+/g, '_')}_${year}.pdf`);
      toast.dismiss(toastId);
      toast.success('PDF downloaded successfully');
    } catch (error) {
      toast.error('Failed to generate PDF');
    }
  };

  if (!supplier) return null;

  return (
    <div className="w-full animate-in fade-in duration-500 space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <Button onClick={onBack} variant="ghost" className="h-9 text-slate-500 hover:text-slate-900 bg-transparent hover:bg-slate-100 shrink-0 gap-2 font-medium">
          <ArrowLeft className="w-4 h-4" /> Back to Suppliers
        </Button>
        <div className="flex items-center gap-3">
          <Button onClick={handleCopyLink} variant="outline" className="h-9 px-4 text-slate-600 bg-white shadow-sm gap-2 text-sm font-semibold">
            <Copy className="w-4 h-4" /> Copy Report Link
          </Button>
          <Button onClick={() => setIsEmailModalOpen(true)} variant="outline" className="h-9 px-4 text-slate-600 bg-white shadow-sm gap-2 text-sm font-semibold">
            <Mail className="w-4 h-4" /> Send Report Link
          </Button>
          <Button onClick={handleDownloadPDF} variant="outline" className="h-9 px-4 text-slate-600 bg-white shadow-sm gap-2 text-sm font-semibold">
            <Download className="w-4 h-4" /> Download PDF
          </Button>
        </div>
      </div>

      <div ref={reportRef} className="space-y-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          {/* Banner */}
        <div className="bg-[#1e3250] text-white p-6 flex justify-between items-start">
          <div>
            <p className="text-[10px] font-bold text-blue-200 tracking-widest uppercase mb-1">Supplier Performance Report</p>
            <h2 className="text-2xl font-bold">{supplier.supplierName}</h2>
            <p className="text-blue-200 text-sm">{supplier.commodityService}</p>
          </div>
          <div className="text-right hidden sm:block">
            <p className="text-sm font-semibold">ISO Standards III</p>
          </div>
        </div>

        {/* Grade Section */}
        <div className="p-6 border-b border-slate-100 flex items-center gap-8 bg-slate-50">
          <div className={`w-28 h-28 rounded-2xl flex flex-col items-center justify-center shadow-lg ${gradeColor}`}>
            <span className="text-5xl font-black">{grade}</span>
            <span className="text-sm font-bold opacity-90">{avgYTD}% YTD</span>
          </div>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 rounded bg-emerald-500" />
              <span className="text-sm font-semibold text-slate-700">A — 85–100% Excellent</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 rounded bg-amber-500" />
              <span className="text-sm font-semibold text-slate-700">B — 70–84% Acceptable</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 rounded bg-rose-500" />
              <span className="text-sm font-semibold text-slate-700">C — 0–69% Action Required</span>
            </div>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50/50">
          <ChartCard title="Quality Score" dataKey="quality" data={chartData} color="#3b82f6" domain={[0, 100]} />
          <ChartCard title="Delivery Score" dataKey="delivery" data={chartData} color="#0ea5e9" domain={[0, 100]} />
          <ChartCard title="Communication Score" dataKey="communication" data={chartData} color="#8b5cf6" domain={[0, 100]} />
          <ChartCard title="NCRs Received" dataKey="ncrs" data={chartData} color="#f43f5e" domain={[0, 5]} />
        </div>
      </div>

      {/* Input Table Section */}
      <Card data-html2canvas-ignore="true" className="overflow-hidden shadow-sm border-slate-200">
        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-white">
          <div>
            <h3 className="font-bold text-slate-900">Monthly Score Input</h3>
            <p className="text-xs text-slate-500">Edit scores directly. Total is auto-calculated: Quality×0.4 + Delivery×0.3 + Communication×0.3. Target: 70%.</p>
          </div>
          <div className="flex items-center gap-3">
            <Button onClick={handleClear} variant="outline" className="h-8 px-3 text-rose-500 border-rose-200 hover:bg-rose-50 hover:text-rose-600 gap-2">
              <Trash2 className="w-3.5 h-3.5" /> Clear Scores
            </Button>
            <Button variant="outline" className="h-8 px-3 gap-2">
              <FileText className="w-3.5 h-3.5" /> AI Import Monthly Scores
            </Button>
            <Button onClick={handleSave} disabled={saving} className="h-8 px-5 bg-[#1a56db] text-white">
              {saving ? 'Saving...' : 'Save Scores'}
            </Button>
          </div>
        </div>
        <div className="overflow-x-auto bg-white">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-[#1e3250] text-white">
              <tr>
                <th className="px-6 py-3 font-semibold w-32">Month</th>
                <th className="px-6 py-3 font-semibold text-center w-24">Target</th>
                <th className="px-6 py-3 font-semibold text-center w-32">Quality (%)</th>
                <th className="px-6 py-3 font-semibold text-center w-32">Delivery (%)</th>
                <th className="px-6 py-3 font-semibold text-center w-32">Communication (%)</th>
                <th className="px-6 py-3 font-semibold text-center w-24">Total</th>
                <th className="px-6 py-3 font-semibold text-center w-24">NCRs</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={7} className="p-8 text-center text-slate-500">Loading scores...</td></tr>
              ) : (
                monthlyData.map((row, index) => (
                  <tr key={index} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-3 font-semibold text-slate-700">{row.month}</td>
                    <td className="px-6 py-3 text-center text-slate-500">{TARGET}</td>
                    <td className="px-6 py-3 text-center">
                      <Input type="number" min="0" max="100" value={row.quality} onChange={(e) => handleInputChange(index, 'quality', e.target.value)} className="w-20 mx-auto text-center h-8" placeholder="—" />
                    </td>
                    <td className="px-6 py-3 text-center">
                      <Input type="number" min="0" max="100" value={row.delivery} onChange={(e) => handleInputChange(index, 'delivery', e.target.value)} className="w-20 mx-auto text-center h-8" placeholder="—" />
                    </td>
                    <td className="px-6 py-3 text-center">
                      <Input type="number" min="0" max="100" value={row.communication} onChange={(e) => handleInputChange(index, 'communication', e.target.value)} className="w-20 mx-auto text-center h-8" placeholder="—" />
                    </td>
                    <td className="px-6 py-3 text-center font-bold text-slate-900">
                      {row.total !== null ? `${row.total}%` : '—'}
                    </td>
                    <td className="px-6 py-3 text-center">
                      <Input type="number" min="0" value={row.ncrs} onChange={(e) => handleInputChange(index, 'ncrs', e.target.value)} className="w-16 mx-auto text-center h-8" />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
      </div>

      {/* Send Email Modal */}
      {isEmailModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-md p-6 relative">
            <button onClick={() => setIsEmailModalOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-700"><X className="w-5 h-5"/></button>
            <h2 className="text-xl font-bold mb-4">Send Report Link</h2>
            <p className="text-sm text-slate-500 mb-6">Send a secure link to this performance report directly to the supplier.</p>
            <form onSubmit={handleSendLink} className="space-y-4">
              <div>
                <label className="text-sm font-semibold mb-2 block">Supplier Email</label>
                <Input type="email" value={emailTo} onChange={(e) => setEmailTo(e.target.value)} required placeholder="supplier@example.com" />
              </div>
              <div>
                <label className="text-sm font-semibold mb-2 block">Message (Optional)</label>
                <textarea className="w-full border border-slate-200 rounded-md p-3 text-sm h-24 outline-none focus:ring-2 focus:ring-blue-500" placeholder="Please review your latest performance report..." />
              </div>
              <Button type="submit" className="w-full bg-[#1a56db] text-white h-10 mt-2 gap-2">
                <Mail className="w-4 h-4" /> Send Link
              </Button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// Chart Helper Component
function ChartCard({ title, data, dataKey, color, domain }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
      <h3 className="font-bold text-slate-800 mb-4">{title}</h3>
      <div className="h-40 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} dy={5} />
            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} domain={domain} />
            <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
            <Bar dataKey={dataKey} fill={color} radius={[4, 4, 0, 0]} maxBarSize={30} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

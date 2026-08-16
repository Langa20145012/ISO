import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Search, FileText, Plus, Edit2, X, Download, Eye } from 'lucide-react';
import { apiClient } from '@/api/posApi';
import toast from 'react-hot-toast';
import SupplierPerformanceReport from './SupplierPerformanceReport';

export default function SupplierManagement() {
  const [suppliers, setSuppliers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Approved Suppliers List');
  const [viewingSupplier, setViewingSupplier] = useState(null);
  
  // Performance Summary State
  const [performanceData, setPerformanceData] = useState({});
  const [selectedYear, setSelectedYear] = useState('2026');
  const [loadingPerformance, setLoadingPerformance] = useState(false);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    supplierName: '',
    physicalAddress: '',
    division: '',
    contactName: '',
    telNo: '',
    email: '',
    commodityService: '',
    status: 'APPROVED'
  });

  const fetchPerformanceData = async () => {
    setLoadingPerformance(true);
    try {
      const summary = {};
      await Promise.all(suppliers.map(async (supplier) => {
        try {
          const scores = await apiClient.qmsCore.getSupplierScores(supplier.id, parseInt(selectedYear));
          const completedMonths = (scores || []).filter(s => s.qualityScore !== null && s.deliveryScore !== null && s.communicationScore !== null);
          
          if (completedMonths.length > 0) {
            const avgQuality = Math.round(completedMonths.reduce((acc, curr) => acc + curr.qualityScore, 0) / completedMonths.length);
            const avgDelivery = Math.round(completedMonths.reduce((acc, curr) => acc + curr.deliveryScore, 0) / completedMonths.length);
            const avgComm = Math.round(completedMonths.reduce((acc, curr) => acc + curr.communicationScore, 0) / completedMonths.length);
            const avgTotal = Math.round((avgQuality * 0.4) + (avgDelivery * 0.3) + (avgComm * 0.3));
            
            let rating = 'C';
            if (avgTotal >= 85) rating = 'A';
            else if (avgTotal >= 70) rating = 'B';

            const totalNcrs = (scores || []).reduce((acc, curr) => acc + (curr.ncrs || 0), 0);

            summary[supplier.id] = {
              quality: `${avgQuality}%`,
              delivery: `${avgDelivery}%`,
              communication: `${avgComm}%`,
              total: `${avgTotal}%`,
              rating,
              ncrs: totalNcrs
            };
          } else {
            const totalNcrs = (scores || []).reduce((acc, curr) => acc + (curr.ncrs || 0), 0);
            summary[supplier.id] = {
              quality: '—',
              delivery: '—',
              communication: '—',
              total: '—',
              rating: '—',
              ncrs: totalNcrs
            };
          }
        } catch (err) {
          console.error(`Failed to load scores for supplier ${supplier.id}:`, err);
          summary[supplier.id] = {
            quality: '—',
            delivery: '—',
            communication: '—',
            total: '—',
            rating: '—',
            ncrs: 0
          };
        }
      }));
      setPerformanceData(summary);
    } catch (err) {
      toast.error('Failed to load supplier performance scores');
    } finally {
      setLoadingPerformance(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  useEffect(() => {
    if (activeTab === 'Supplier Performance Summary' && suppliers.length > 0) {
      fetchPerformanceData();
    }
  }, [activeTab, selectedYear, suppliers]);

  const fetchSuppliers = async () => {
    setLoading(true);
    try {
      const res = await apiClient.qmsCore.getSuppliers();
      setSuppliers(res || []);
    } catch (err) {
      toast.error('Failed to load suppliers');
    } finally {
      setLoading(false);
    }
  };

  const filtered = suppliers.filter(s => 
    (s.supplierName || '').toLowerCase().includes(search.toLowerCase()) ||
    (s.contactName || '').toLowerCase().includes(search.toLowerCase()) ||
    (s.commodityService || '').toLowerCase().includes(search.toLowerCase())
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        const res = await apiClient.qmsCore.updateSupplier(editingId, { id: editingId, ...formData });
        setSuppliers(prev => prev.map(p => p.id === editingId ? res : p));
        toast.success('Supplier updated');
      } else {
        const res = await apiClient.qmsCore.createSupplier(formData);
        setSuppliers(prev => [...prev, res]);
        toast.success('Supplier added');
      }
      setIsModalOpen(false);
    } catch (err) {
      toast.error('Operation failed');
    }
  };

  const openModal = (supplier = null) => {
    setEditingId(supplier ? supplier.id : null);
    setFormData(supplier ? {
      supplierName: supplier.supplierName || '',
      physicalAddress: supplier.physicalAddress || '',
      division: supplier.division || '',
      contactName: supplier.contactName || '',
      telNo: supplier.telNo || '',
      email: supplier.email || '',
      commodityService: supplier.commodityService || '',
      status: supplier.status || 'APPROVED'
    } : {
      supplierName: '', physicalAddress: '', division: '', contactName: '', telNo: '', email: '', commodityService: '', status: 'APPROVED'
    });
    setIsModalOpen(true);
  };

  if (loading) return <div className="p-8 text-center text-slate-500">Loading data...</div>;

  if (viewingSupplier) {
    return <SupplierPerformanceReport supplier={viewingSupplier} onBack={() => setViewingSupplier(null)} />;
  }

  const TABS = ['Approved Suppliers List', 'Supplier Performance Summary'];

  return (
    <div className="w-full space-y-8 p-2 animate-in fade-in duration-500 relative">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 mb-1">Supplier Management</h1>
          <p className="text-sm text-slate-500">Manage approved suppliers and track performance.</p>
        </div>
        <Button onClick={() => openModal()} className="bg-[#1a56db] hover:bg-[#1a56db]/90 text-white font-medium shadow-sm h-10 px-5 rounded-lg gap-2">
          <Plus className="w-4 h-4" /> Add Supplier
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex gap-6 border-b border-slate-200 px-2 overflow-x-auto hide-scrollbar">
        {TABS.map(tab => (
          <button 
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`pb-3 text-[13px] font-semibold transition-colors relative whitespace-nowrap ${activeTab === tab ? 'text-slate-900' : 'text-slate-400 hover:text-slate-600'}`}
          >
            {tab}
            {activeTab === tab && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1a56db] rounded-t-full" />}
          </button>
        ))}
      </div>

      {/* Data Section */}
      <div className="space-y-4">
        {activeTab === 'Approved Suppliers List' ? (
          <>
            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 px-1">
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  placeholder={`Search approved suppliers...`}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 bg-white border-slate-200 h-9 text-[13px] rounded-lg shadow-sm w-full"
                />
              </div>
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <Button variant="outline" className="h-9 px-4 text-[13px] font-semibold text-slate-700 bg-white border-slate-200 shadow-sm shrink-0 gap-2">
                  <FileText className="w-3.5 h-3.5" /> AI Import
                </Button>
                <Button variant="outline" className="h-9 px-4 text-[13px] font-semibold text-slate-700 bg-white border-slate-200 shadow-sm shrink-0 gap-2">
                  <Download className="w-3.5 h-3.5" /> Export CSV
                </Button>
              </div>
            </div>

            {/* Table Wrapper */}
            <div className="bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[13px] whitespace-nowrap">
                  <thead className="bg-[#1e3250] text-white">
                    <tr>
                      <th className="px-6 py-4 font-semibold w-12">#</th>
                      <th className="px-6 py-4 font-semibold">Supplier Name</th>
                      <th className="px-6 py-4 font-semibold">Physical Address</th>
                      <th className="px-6 py-4 font-semibold">Contact Name</th>
                      <th className="px-6 py-4 font-semibold">Tel No.</th>
                      <th className="px-6 py-4 font-semibold">Commodity / Service</th>
                      <th className="px-6 py-4 font-semibold">Status</th>
                      <th className="px-6 py-4 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filtered.map((item, index) => (
                      <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4 text-slate-400 font-medium">{index + 1}</td>
                        <td className="px-6 py-4 font-bold text-slate-800">{item.supplierName}</td>
                        <td className="px-6 py-4 text-slate-500 max-w-[200px] truncate">{item.physicalAddress}</td>
                        <td className="px-6 py-4 text-slate-500">{item.contactName || '—'}</td>
                        <td className="px-6 py-4 text-slate-500">{item.telNo}</td>
                        <td className="px-6 py-4 text-slate-500">{item.commodityService}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-0.5 rounded text-[11px] font-bold tracking-wide border ${item.status === 'APPROVED' ? 'text-emerald-600 bg-emerald-50 border-emerald-100' : item.status === 'REJECTED' ? 'text-red-600 bg-red-50 border-red-100' : 'text-slate-600 bg-slate-50 border-slate-100'}`}>
                            {item.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <Button onClick={() => setViewingSupplier(item)} variant="ghost" size="sm" className="h-8 text-slate-500 hover:text-slate-800 text-[12px] gap-1 px-2 rounded-md"><Eye className="w-3.5 h-3.5" /> View Report</Button>
                            <Button onClick={() => openModal(item)} variant="ghost" size="sm" className="h-8 text-slate-500 hover:text-[#1a56db] text-[12px] gap-1 px-2 rounded-md"><Edit2 className="w-3.5 h-3.5" /> Edit</Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filtered.length === 0 && <tr><td colSpan={8} className="p-8 text-center text-slate-400 text-sm">No suppliers found.</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Performance Summary Toolbar */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 px-1">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
                <div className="relative w-full sm:w-60">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    placeholder="Search suppliers..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-9 bg-white border-slate-200 h-9 text-[13px] rounded-lg shadow-sm w-full"
                  />
                </div>
                <div className="flex items-center gap-2 bg-white px-3 py-1 border border-slate-200 rounded-lg h-9 shadow-sm shrink-0">
                  <label className="text-xs font-semibold text-slate-500">Year</label>
                  <select 
                    value={selectedYear} 
                    onChange={e => setSelectedYear(e.target.value)}
                    className="text-xs font-bold text-slate-700 bg-transparent border-0 outline-none cursor-pointer p-0 pr-4"
                  >
                    <option value="2025">2025</option>
                    <option value="2026">2026</option>
                    <option value="2027">2027</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
                <p className="text-[11px] font-medium text-slate-500 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
                  Performance summary — weighted scores: <span className="font-bold text-slate-700">Quality (40%)</span>, <span className="font-bold text-slate-700">Delivery (30%)</span>, <span className="font-bold text-slate-700">Communication (30%)</span>
                </p>
                <Button 
                  onClick={fetchPerformanceData} 
                  variant="outline" 
                  className="h-9 px-4 text-[13px] font-semibold text-slate-700 bg-white border-slate-200 shadow-sm shrink-0 gap-2 hover:bg-slate-50"
                >
                  Refresh Data
                </Button>
              </div>
            </div>

            {/* Performance Grade Guide */}
            <div className="flex flex-wrap gap-4 px-1 py-1">
              <div className="flex items-center gap-2 bg-white px-3 py-1.5 border border-slate-200/80 rounded-lg shadow-sm">
                <div className="w-5 h-5 rounded bg-emerald-500 flex items-center justify-center text-white text-[10px] font-black">A</div>
                <span className="text-[11px] font-bold text-slate-600">— 85–100% Excellent</span>
              </div>
              <div className="flex items-center gap-2 bg-white px-3 py-1.5 border border-slate-200/80 rounded-lg shadow-sm">
                <div className="w-5 h-5 rounded bg-amber-500 flex items-center justify-center text-white text-[10px] font-black">B</div>
                <span className="text-[11px] font-bold text-slate-600">— 70–84% Acceptable</span>
              </div>
              <div className="flex items-center gap-2 bg-white px-3 py-1.5 border border-slate-200/80 rounded-lg shadow-sm">
                <div className="w-5 h-5 rounded bg-rose-500 flex items-center justify-center text-white text-[10px] font-black">C</div>
                <span className="text-[11px] font-bold text-slate-600">— 0–69% Action Required</span>
              </div>
            </div>

            {/* Performance Summary Table */}
            <div className="bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[13px] whitespace-nowrap">
                  <thead className="bg-[#1e3250] text-white">
                    <tr>
                      <th className="px-6 py-4 font-semibold w-12">#</th>
                      <th className="px-6 py-4 font-semibold">Supplier Name</th>
                      <th className="px-6 py-4 font-semibold text-center">Quality (40%)</th>
                      <th className="px-6 py-4 font-semibold text-center">Delivery (30%)</th>
                      <th className="px-6 py-4 font-semibold text-center">Communication (30%)</th>
                      <th className="px-6 py-4 font-semibold text-center">Total</th>
                      <th className="px-6 py-4 font-semibold text-center">Rating</th>
                      <th className="px-6 py-4 font-semibold text-center">NCRs</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {loadingPerformance ? (
                      <tr>
                        <td colSpan={8} className="p-8 text-center text-slate-500">Loading performance data...</td>
                      </tr>
                    ) : (
                      filtered.map((item, index) => {
                        const data = performanceData[item.id] || {
                          quality: '—',
                          delivery: '—',
                          communication: '—',
                          total: '—',
                          rating: '—',
                          ncrs: 0
                        };

                        const getRatingBadgeClass = (rating) => {
                          if (rating === 'A') return 'bg-emerald-500 text-white';
                          if (rating === 'B') return 'bg-amber-500 text-white';
                          if (rating === 'C') return 'bg-rose-500 text-white';
                          return 'bg-slate-200 text-slate-500';
                        };

                        return (
                          <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-6 py-4 text-slate-400 font-medium">{index + 1}</td>
                            <td className="px-6 py-4">
                              <button 
                                onClick={() => setViewingSupplier(item)}
                                className="text-blue-600 hover:text-blue-800 hover:underline font-bold text-left"
                              >
                                {item.supplierName}
                              </button>
                            </td>
                            <td className="px-6 py-4 text-center text-slate-600 font-medium">{data.quality}</td>
                            <td className="px-6 py-4 text-center text-slate-600 font-medium">{data.delivery}</td>
                            <td className="px-6 py-4 text-center text-slate-600 font-medium">{data.communication}</td>
                            <td className="px-6 py-4 text-center font-bold text-slate-800">{data.total}</td>
                            <td className="px-6 py-4 text-center">
                              {data.rating !== '—' ? (
                                <span className={`inline-flex items-center justify-center w-6 h-6 rounded text-[11px] font-black uppercase ${getRatingBadgeClass(data.rating)}`}>
                                  {data.rating}
                                </span>
                              ) : (
                                <span className="text-slate-400">—</span>
                              )}
                            </td>
                            <td className="px-6 py-4 text-center text-slate-600 font-bold">{data.ncrs}</td>
                          </tr>
                        );
                      })
                    )}
                    {filtered.length === 0 && (
                      <tr>
                        <td colSpan={8} className="p-8 text-center text-slate-400 text-sm">No suppliers found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-2xl p-6 relative">
            <button onClick={() => setIsModalOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-700"><X className="w-5 h-5"/></button>
            <h2 className="text-xl font-bold mb-4">{editingId ? 'Edit Supplier' : 'Add Supplier'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <Label>Supplier Name</Label>
                  <Input name="supplierName" value={formData.supplierName} onChange={handleChange} required className="mt-1" />
                </div>
                <div className="col-span-2">
                  <Label>Physical Address</Label>
                  <Input name="physicalAddress" value={formData.physicalAddress} onChange={handleChange} required className="mt-1" />
                </div>
                <div>
                  <Label>Division</Label>
                  <Input name="division" value={formData.division} onChange={handleChange} className="mt-1" />
                </div>
                <div>
                  <Label>Contact Name</Label>
                  <Input name="contactName" value={formData.contactName} onChange={handleChange} className="mt-1" />
                </div>
                <div>
                  <Label>Tel No.</Label>
                  <Input name="telNo" value={formData.telNo} onChange={handleChange} required className="mt-1" />
                </div>
                <div>
                  <Label>E-mail</Label>
                  <Input type="email" name="email" value={formData.email} onChange={handleChange} required className="mt-1" />
                </div>
                <div>
                  <Label>Commodity / Service</Label>
                  <Input name="commodityService" value={formData.commodityService} onChange={handleChange} required className="mt-1" />
                </div>
                <div>
                  <Label>Status</Label>
                  <select name="status" value={formData.status} onChange={handleChange} className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                    <option value="APPROVED">APPROVED</option>
                    <option value="PENDING">PENDING</option>
                    <option value="REJECTED">REJECTED</option>
                  </select>
                </div>
              </div>
              <Button type="submit" className="w-full bg-[#1a56db] hover:bg-[#1a56db]/90 h-10 mt-6">Save Supplier</Button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

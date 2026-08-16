import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AlertTriangle, Clock, Plus, Search, Eye, Pencil, Trash2, X } from 'lucide-react';
import { apiClient } from '@/api/posApi';
import moment from 'moment';

export default function NcrManagement() {
  const navigate = useNavigate();
  const [ncrs, setNcrs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [suppliers, setSuppliers] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [formData, setFormData] = useState({
    type: 'External',
    issuedTo: '',
    supplierId: '',
    dateIssued: moment().format('YYYY-MM-DD'),
    dueDate: moment().add(14, 'days').format('YYYY-MM-DD'),
    problemSummary: '',
    detailedDescription: '',
    photos: '',
    annexures: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await apiClient.qmsNcr.getNcrs();
      setNcrs(data || []);
      const sups = await apiClient.qmsCore.getSuppliers();
      setSuppliers(sups || []);
      const emps = await apiClient.qmsHr.getEmployees();
      setEmployees(emps || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    try {
      const payload = { ...formData };
      if (payload.type === 'External') {
        const sup = suppliers.find(s => String(s.id || s.Id) === String(payload.supplierId));
        payload.issuedTo = sup ? (sup.supplierName || sup.SupplierName || sup.name) : payload.issuedTo;
        if(payload.supplierId) payload.supplierId = parseInt(payload.supplierId);
      } else {
        payload.supplierId = null;
      }
      
      await apiClient.qmsNcr.createNcr(payload);
      setIsModalOpen(false);
      setFormData({
        type: 'External',
        issuedTo: '',
        supplierId: '',
        dateIssued: moment().format('YYYY-MM-DD'),
        dueDate: moment().add(14, 'days').format('YYYY-MM-DD'),
        problemSummary: '',
        detailedDescription: '',
        photos: '',
        annexures: ''
      });
      fetchData();
    } catch (err) {
      alert("Failed to create NCR: " + err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this NCR?")) return;
    try {
      await apiClient.qmsNcr.deleteNcr(id);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const openNcrs = ncrs.filter(n => n.status === 'OPEN');
  const closestDueDate = openNcrs.length > 0 ? Math.min(...openNcrs.map(n => moment(n.dueDate).diff(moment(), 'days'))) : null;

  const filteredNcrs = ncrs.filter(n => 
    (n.ncrNumber?.toLowerCase() || '').includes(search.toLowerCase()) ||
    (n.issuedTo?.toLowerCase() || '').includes(search.toLowerCase()) ||
    (n.problemSummary?.toLowerCase() || '').includes(search.toLowerCase())
  );

  return (
    <div className="p-6 max-w-[1400px] mx-auto animate-in fade-in duration-500">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 mb-1">NCR Management</h1>
        <p className="text-sm font-medium text-slate-500">Non-Conformance Reports register and workflow.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <Card className="p-6 border-slate-200 shadow-sm flex items-center gap-4 rounded-xl">
          <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-6 h-6 text-amber-500" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-slate-900 leading-tight">{openNcrs.length}</h3>
            <p className="text-[13px] font-semibold text-slate-500">Open NCRs</p>
          </div>
        </Card>

        <Card className="p-6 border-slate-200 shadow-sm flex items-center gap-4 rounded-xl">
          <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
            <Clock className="w-6 h-6 text-blue-500" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-slate-900 leading-tight">
              {closestDueDate !== null ? `${closestDueDate} days` : '—'}
            </h3>
            <p className="text-[13px] font-semibold text-slate-500">Days to Closest Due Date</p>
          </div>
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 justify-between sm:items-center mb-6">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input 
            placeholder="Search NCRs..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-10 border-slate-200 bg-white shadow-sm" 
          />
        </div>
        <Button onClick={() => setIsModalOpen(true)} className="h-10 bg-[#1a56db] hover:bg-blue-700 text-white gap-2 font-semibold shadow-sm w-full sm:w-auto">
          <Plus className="w-4 h-4" /> Create New NCR
        </Button>
      </div>

      <Card className="border-slate-200 shadow-sm rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-[#1e3250] text-white">
              <tr>
                <th className="px-6 py-4 font-semibold">NCR Number</th>
                <th className="px-6 py-4 font-semibold">Issued To</th>
                <th className="px-6 py-4 font-semibold">Date Issued</th>
                <th className="px-6 py-4 font-semibold">Due Date</th>
                <th className="px-6 py-4 font-semibold">Days Left</th>
                <th className="px-6 py-4 font-semibold">Open Period</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">Type</th>
                <th className="px-6 py-4 font-semibold text-right"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filteredNcrs.map((ncr) => {
                const daysLeft = moment(ncr.dueDate).diff(moment(), 'days');
                const openPeriod = moment().diff(moment(ncr.dateIssued), 'days');
                
                return (
                  <tr key={ncr.id} className="hover:bg-slate-50 transition-colors group cursor-pointer" onDoubleClick={() => navigate(`/standardUser/ncr-management/${ncr.id}`)}>
                    <td className="px-6 py-4 font-bold text-[#1a56db]">{ncr.ncrNumber}</td>
                    <td className="px-6 py-4 font-semibold text-slate-800">
                      {ncr.issuedTo || (ncr.supplierId ? (() => {
                        const s = suppliers.find(sup => String(sup.id || sup.Id) === String(ncr.supplierId));
                        return s ? (s.supplierName || s.SupplierName || s.name) : '';
                      })() : '')}
                    </td>
                    <td className="px-6 py-4 text-slate-500">{moment(ncr.dateIssued).format('DD-MMM-YYYY')}</td>
                    <td className="px-6 py-4 text-slate-500">{moment(ncr.dueDate).format('DD-MMM-YYYY')}</td>
                    <td className="px-6 py-4 font-bold text-slate-700">{daysLeft > 0 ? daysLeft : 0}</td>
                    <td className="px-6 py-4 text-slate-500">{openPeriod > 0 ? openPeriod : 0}d</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold tracking-widest uppercase ${ncr.status === 'OPEN' ? 'bg-amber-100 text-amber-600' : 'bg-emerald-100 text-emerald-600'}`}>
                        {ncr.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold tracking-widest uppercase bg-purple-100 text-purple-600`}>
                        {ncr.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-3 text-slate-400">
                        <button onClick={(e) => { e.stopPropagation(); navigate(`/standardUser/ncr-management/${ncr.id}`); }} className="hover:text-blue-600 transition-colors"><Eye className="w-4 h-4" /></button>
                        <button onClick={(e) => { e.stopPropagation(); handleDelete(ncr.id); }} className="hover:text-rose-600 transition-colors"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredNcrs.length === 0 && !loading && (
                <tr><td colSpan={9} className="text-center py-8 text-slate-500">No NCRs found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Create Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <h2 className="text-xl font-bold text-slate-800">Create New NCR</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-700 transition-colors"><X className="w-5 h-5" /></button>
            </div>
            
            <div className="p-6 overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                <div>
                  <label className="text-sm font-semibold text-slate-700 mb-1.5 block">NCR Type</label>
                  <select value={formData.type} onChange={e=>setFormData({...formData, type: e.target.value, supplierId: '', issuedTo: ''})} className="w-full h-10 px-3 py-2 text-sm rounded-md border border-slate-200 bg-white shadow-sm outline-none focus:ring-2 focus:ring-blue-500 text-slate-700">
                    <option value="External">External</option>
                    <option value="Internal">Internal</option>
                  </select>
                </div>
                
                {formData.type === 'External' ? (
                  <div>
                    <label className="text-sm font-semibold text-slate-700 mb-1.5 block">Issued To</label>
                    <select value={formData.supplierId} onChange={e=>setFormData({...formData, supplierId: e.target.value})} className="w-full h-10 px-3 py-2 text-sm rounded-md border border-slate-200 bg-white shadow-sm outline-none focus:ring-2 focus:ring-blue-500 text-slate-700">
                      <option value="">Select supplier...</option>
                      {suppliers.map(s => <option key={s.id || s.Id} value={s.id || s.Id}>{s.supplierName || s.SupplierName || s.name}</option>)}
                    </select>
                  </div>
                ) : (
                  <div>
                    <label className="text-sm font-semibold text-slate-700 mb-1.5 block">Issued To</label>
                    <select value={formData.issuedTo} onChange={e=>setFormData({...formData, issuedTo: e.target.value})} className="w-full h-10 px-3 py-2 text-sm rounded-md border border-slate-200 bg-white shadow-sm outline-none focus:ring-2 focus:ring-blue-500 text-slate-700">
                      <option value="">Select employee...</option>
                      {employees.map(emp => <option key={emp.id} value={emp.fullName}>{emp.fullName}</option>)}
                    </select>
                  </div>
                )}

                <div>
                  <label className="text-sm font-semibold text-slate-700 mb-1.5 block">Date Issued</label>
                  <Input type="date" value={formData.dateIssued} onChange={e=> {
                    const newDueDate = moment(e.target.value).add(14, 'days').format('YYYY-MM-DD');
                    setFormData({...formData, dateIssued: e.target.value, dueDate: newDueDate});
                  }} className="h-10 text-slate-700" />
                </div>
                
                <div>
                  <label className="text-sm font-semibold text-slate-700 mb-1.5 block">Due Date <span className="text-slate-400 font-normal">(auto-calculated, editable)</span></label>
                  <Input type="date" value={formData.dueDate} onChange={e=>setFormData({...formData, dueDate: e.target.value})} className="h-10 text-slate-700" />
                </div>
              </div>

              <div className="space-y-5">
                <div>
                  <label className="text-sm font-semibold text-slate-700 mb-1.5 block">Problem Summary</label>
                  <Input value={formData.problemSummary} onChange={e=>setFormData({...formData, problemSummary: e.target.value})} className="h-10" />
                </div>
                <div>
                  <label className="text-sm font-semibold text-slate-700 mb-1.5 block">Detailed Description</label>
                  <textarea value={formData.detailedDescription} onChange={e=>setFormData({...formData, detailedDescription: e.target.value})} rows={4} className="w-full p-3 text-sm rounded-md border border-slate-200 bg-white shadow-sm outline-none focus:ring-2 focus:ring-blue-500 text-slate-700" />
                </div>
                <div>
                  <label className="text-sm font-semibold text-slate-700 mb-1.5 block">Photos <span className="text-slate-400 font-normal">(up to 4)</span></label>
                  <Input type="file" multiple accept="image/*" className="h-10 py-1.5 text-sm" />
                </div>
                <div>
                  <label className="text-sm font-semibold text-slate-700 mb-1.5 block">Additional Annexures</label>
                  <Input type="file" multiple className="h-10 py-1.5 text-sm" />
                </div>
              </div>
            </div>

            <div className="p-5 border-t border-slate-100 flex items-center justify-end gap-3 bg-slate-50/50 rounded-b-xl">
              <Button onClick={() => setIsModalOpen(false)} variant="outline" className="h-10 px-5 font-semibold text-slate-600 bg-white hover:bg-slate-50">Cancel</Button>
              <Button onClick={handleCreate} disabled={(!formData.supplierId && formData.type === 'External') || (!formData.issuedTo && formData.type === 'Internal')} className="h-10 px-6 font-semibold bg-[#1a56db] hover:bg-blue-700 text-white">
                Create NCR
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

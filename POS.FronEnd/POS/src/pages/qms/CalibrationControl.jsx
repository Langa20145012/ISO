import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Wrench, CheckCircle2, Clock, AlertTriangle, Plus, Search, Eye, Edit2, X, Download } from 'lucide-react';
import { apiClient } from '@/api/posApi';
import toast from 'react-hot-toast';

export default function CalibrationControl() {
  const [instruments, setInstruments] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [locationFilter, setLocationFilter] = useState('All Locations');
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Instruments Register');
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewMode, setIsViewMode] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    description: '',
    serialNumber: '',
    location: '',
    lastCalibrationDate: '',
    interval: '',
    nextDueDate: '',
    status: 'In Tolerance',
    responsible: ''
  });

  useEffect(() => {
    fetchInstruments();
  }, []);

  const fetchInstruments = async () => {
    setLoading(true);
    try {
      const res = await apiClient.qmsCore.getInstruments();
      setInstruments(res || []);
    } catch (err) {
      toast.error('Failed to load instruments');
    } finally {
      setLoading(false);
    }
  };

  const calculateDaysUntilDue = (nextDateStr) => {
    if (!nextDateStr) return 0;
    const nextDate = new Date(nextDateStr);
    const today = new Date();
    const diffTime = nextDate - today;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const uniqueLocations = ['All Locations', ...new Set(instruments.map(i => i.location).filter(Boolean))];

  const filtered = instruments.filter(i => {
    const matchesSearch = (i.description || '').toLowerCase().includes(search.toLowerCase()) ||
                          (i.serialNumber || '').toLowerCase().includes(search.toLowerCase()) ||
                          (i.location || '').toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All Statuses' || i.status === statusFilter;
    const matchesLocation = locationFilter === 'All Locations' || i.location === locationFilter;

    return matchesSearch && matchesStatus && matchesLocation;
  });

  const getStatusStyle = (status) => {
    if (status === 'In Tolerance') return 'text-emerald-600 bg-emerald-50 border-emerald-100';
    if (status === 'Overdue') return 'text-rose-600 bg-rose-50 border-rose-100';
    if (status === 'Due Soon') return 'text-amber-600 bg-amber-50 border-amber-100';
    return 'text-slate-600 bg-slate-50 border-slate-100';
  };

  const getDaysStyle = (days) => {
    if (days < 0) return 'text-rose-500';
    if (days <= 30) return 'text-amber-500';
    return 'text-emerald-500';
  };

  // Metrics calculation
  const total = instruments.length;
  const inTolerance = instruments.filter(i => i.status === 'In Tolerance').length;
  const dueSoon = instruments.filter(i => {
    const days = calculateDaysUntilDue(i.nextDueDate);
    return days >= 0 && days <= 30;
  }).length;
  const overdue = instruments.filter(i => calculateDaysUntilDue(i.nextDueDate) < 0).length;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        lastCalibrationDate: new Date(formData.lastCalibrationDate).toISOString(),
        nextDueDate: new Date(formData.nextDueDate).toISOString()
      };

      if (editingId) {
        const res = await apiClient.qmsCore.updateInstrument(editingId, { id: editingId, ...payload });
        setInstruments(prev => prev.map(p => p.id === editingId ? res : p));
        toast.success('Instrument updated');
      } else {
        const res = await apiClient.qmsCore.createInstrument(payload);
        setInstruments(prev => [...prev, res]);
        toast.success('Instrument added');
      }
      setIsModalOpen(false);
    } catch (err) {
      toast.error('Operation failed');
    }
  };

  const openModal = (inst = null, viewMode = false) => {
    setIsViewMode(viewMode);
    setEditingId(inst ? inst.id : null);
    setFormData(inst ? {
      description: inst.description || '',
      serialNumber: inst.serialNumber || '',
      location: inst.location || '',
      lastCalibrationDate: inst.lastCalibrationDate ? inst.lastCalibrationDate.substring(0, 10) : '',
      interval: inst.interval || '',
      nextDueDate: inst.nextDueDate ? inst.nextDueDate.substring(0, 10) : '',
      status: inst.status || 'In Tolerance',
      responsible: inst.responsible || ''
    } : {
      description: '', serialNumber: '', location: '', lastCalibrationDate: '', interval: '', nextDueDate: '', status: 'In Tolerance', responsible: ''
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this instrument?')) return;
    try {
      await apiClient.qmsCore.deleteInstrument(id);
      setInstruments(prev => prev.filter(p => p.id !== id));
      toast.success('Instrument deleted');
    } catch (err) {
      toast.error('Deletion failed');
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-500">Loading data...</div>;

  return (
    <div className="w-full space-y-8 p-2 animate-in fade-in duration-500 relative">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 mb-1">Calibration Control</h1>
          <p className="text-sm text-slate-500">Instrument register, calibration tracking and certificate management</p>
        </div>
        <Button onClick={() => openModal()} className="bg-[#1a56db] hover:bg-[#1a56db]/90 text-white font-medium shadow-sm h-10 px-5 rounded-lg gap-2">
          <Plus className="w-4 h-4" /> Add Instrument
        </Button>
      </div>

      {/* Stats Cards - Ultra Stylish */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Total Instruments */}
        <Card className="relative overflow-hidden bg-white border border-slate-200/80 shadow-[0_8px_30px_rgb(0,0,0,0.06)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] transition-all duration-500 rounded-[24px] group">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-gradient-to-br from-blue-400/20 to-indigo-500/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700 pointer-events-none"></div>
          <CardContent className="px-7 py-9">
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/30 group-hover:scale-110 transition-transform duration-500 shrink-0">
                <Wrench className="w-6 h-6 text-white" />
              </div>
              <div className="flex flex-col justify-center">
                <h3 className="font-bold text-xl text-slate-800 tracking-tight leading-none mb-1">{total}</h3>
                <p className="text-[12px] font-bold text-slate-400 uppercase tracking-widest">Total Instruments</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* In Tolerance */}
        <Card className="relative overflow-hidden bg-white border border-slate-200/80 shadow-[0_8px_30px_rgb(0,0,0,0.06)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] transition-all duration-500 rounded-[24px] group">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-gradient-to-br from-emerald-400/20 to-teal-500/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700 pointer-events-none"></div>
          <CardContent className="px-7 py-9">
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/30 group-hover:scale-110 transition-transform duration-500 shrink-0">
                <CheckCircle2 className="w-6 h-6 text-white" />
              </div>
              <div className="flex flex-col justify-center">
                <h3 className="font-bold text-xl text-slate-800 tracking-tight leading-none mb-1">{inTolerance}</h3>
                <p className="text-[12px] font-bold text-slate-400 uppercase tracking-widest">In Tolerance</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Due Soon */}
        <Card className="relative overflow-hidden bg-white border border-slate-200/80 shadow-[0_8px_30px_rgb(0,0,0,0.06)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] transition-all duration-500 rounded-[24px] group">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-gradient-to-br from-amber-400/20 to-orange-500/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700 pointer-events-none"></div>
          <CardContent className="px-7 py-9">
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/30 group-hover:scale-110 transition-transform duration-500 shrink-0">
                <Clock className="w-6 h-6 text-white" />
              </div>
              <div className="flex flex-col justify-center">
                <h3 className="font-bold text-xl text-slate-800 tracking-tight leading-none mb-1">{dueSoon}</h3>
                <p className="text-[12px] font-bold text-slate-400 uppercase tracking-widest">Due Soon (≤30d)</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Overdue */}
        <Card className="relative overflow-hidden bg-white border border-slate-200/80 shadow-[0_8px_30px_rgb(0,0,0,0.06)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] transition-all duration-500 rounded-[24px] group">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-gradient-to-br from-rose-400/20 to-pink-500/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700 pointer-events-none"></div>
          <CardContent className="px-7 py-9">
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-500 to-rose-600 flex items-center justify-center shadow-lg shadow-rose-500/30 group-hover:scale-110 transition-transform duration-500 shrink-0">
                <AlertTriangle className="w-6 h-6 text-white" />
              </div>
              <div className="flex flex-col justify-center">
                <h3 className="font-bold text-xl text-slate-800 tracking-tight leading-none mb-1">{overdue}</h3>
                <p className="text-[12px] font-bold text-slate-400 uppercase tracking-widest">Overdue</p>
              </div>
            </div>
          </CardContent>
        </Card>

      </div>

      {/* Tabs */}
      <div className="flex gap-6 border-b border-slate-200 px-2">
        {['Instruments Register', 'Calibration History', 'Due This Month'].map(tab => (
          <button 
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`pb-3 text-[13px] font-semibold transition-colors relative ${activeTab === tab ? 'text-slate-900' : 'text-slate-400 hover:text-slate-600'}`}
          >
            {tab}
            {activeTab === tab && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1a56db] rounded-t-full" />}
          </button>
        ))}
      </div>

      {/* Data Section */}
      <div className="space-y-4">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 px-1">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="Search instrument..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-white border-slate-200 h-9 text-[13px] rounded-lg shadow-sm w-full"
            />
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-white border border-slate-200 text-slate-600 text-[13px] font-medium h-9 px-3 rounded-lg shadow-sm outline-none w-full sm:w-auto cursor-pointer"
            >
              <option value="All Statuses">All Statuses</option>
              <option value="In Tolerance">In Tolerance</option>
              <option value="Due Soon">Due Soon</option>
              <option value="Overdue">Overdue</option>
            </select>
            <select 
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className="bg-white border border-slate-200 text-slate-600 text-[13px] font-medium h-9 px-3 rounded-lg shadow-sm outline-none w-full sm:w-auto cursor-pointer"
            >
              {uniqueLocations.map(loc => (
                <option key={loc} value={loc}>{loc}</option>
              ))}
            </select>
            <Button variant="outline" className="h-9 px-4 text-[13px] font-semibold text-slate-700 bg-white border-slate-200 shadow-sm shrink-0 gap-2">
              <Download className="w-3.5 h-3.5" /> Export CSV
            </Button>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px] whitespace-nowrap">
              <thead className="bg-[#1e3250] text-white">
                <tr>
                  <th className="px-6 py-4 font-semibold">Description</th>
                  <th className="px-6 py-4 font-semibold">Serial No.</th>
                  <th className="px-6 py-4 font-semibold">Location</th>
                  <th className="px-6 py-4 font-semibold">Last Cal.</th>
                  <th className="px-6 py-4 font-semibold">Interval</th>
                  <th className="px-6 py-4 font-semibold">Next Due</th>
                  <th className="px-6 py-4 font-semibold">Days Until Due</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold">Responsible</th>
                  <th className="px-6 py-4 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((item) => {
                  const days = calculateDaysUntilDue(item.nextDueDate);
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 font-bold text-slate-800">{item.description}</td>
                      <td className="px-6 py-4 text-slate-500">{item.serialNumber}</td>
                      <td className="px-6 py-4 text-slate-500 font-medium">{item.location}</td>
                      <td className="px-6 py-4 text-slate-500">{new Date(item.lastCalibrationDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                      <td className="px-6 py-4 text-slate-500">{item.interval}</td>
                      <td className="px-6 py-4 text-slate-500">{new Date(item.nextDueDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                      <td className={`px-6 py-4 font-bold ${getDaysStyle(days)}`}>{days}d</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-0.5 rounded text-[11px] font-bold tracking-wide border ${getStatusStyle(item.status)}`}>
                          {item.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-500">{item.responsible}</td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <Button onClick={() => openModal(item, true)} variant="ghost" size="sm" className="h-8 text-slate-500 hover:text-slate-800 text-[12px] gap-1 px-2 rounded-md"><Eye className="w-3.5 h-3.5" /> View</Button>
                          <Button onClick={() => openModal(item, false)} variant="ghost" size="sm" className="h-8 text-slate-500 hover:text-[#1a56db] text-[12px] gap-1 px-2 rounded-md"><Edit2 className="w-3.5 h-3.5" /> Edit</Button>
                          <Button onClick={() => handleDelete(item.id)} variant="ghost" size="sm" className="h-8 text-slate-500 hover:text-red-600 text-[12px] gap-1 px-2 rounded-md"><X className="w-3.5 h-3.5" /> Del</Button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="p-8 text-center text-slate-400 text-sm">No instruments found matching your search.</div>
            )}
          </div>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-lg p-6 relative">
            <button onClick={() => setIsModalOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-700"><X className="w-5 h-5"/></button>
            <h2 className="text-xl font-bold mb-4">{isViewMode ? 'View Instrument' : editingId ? 'Edit Instrument' : 'Add Instrument'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2"><Label>Description</Label><Input disabled={isViewMode} name="description" value={formData.description} onChange={handleChange} required /></div>
                <div><Label>Serial No.</Label><Input disabled={isViewMode} name="serialNumber" value={formData.serialNumber} onChange={handleChange} required /></div>
                <div><Label>Location</Label><Input disabled={isViewMode} name="location" value={formData.location} onChange={handleChange} /></div>
                <div><Label>Last Calibration</Label><Input disabled={isViewMode} type="date" name="lastCalibrationDate" value={formData.lastCalibrationDate} onChange={handleChange} required /></div>
                <div><Label>Next Due</Label><Input disabled={isViewMode} type="date" name="nextDueDate" value={formData.nextDueDate} onChange={handleChange} required /></div>
                <div><Label>Interval</Label><Input disabled={isViewMode} placeholder="e.g. 12 months" name="interval" value={formData.interval} onChange={handleChange} /></div>
                <div><Label>Status</Label>
                  <select disabled={isViewMode} name="status" value={formData.status} onChange={handleChange} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
                    <option>In Tolerance</option>
                    <option>Due Soon</option>
                    <option>Overdue</option>
                  </select>
                </div>
                <div className="col-span-2"><Label>Responsible Person</Label><Input disabled={isViewMode} name="responsible" value={formData.responsible} onChange={handleChange} /></div>
              </div>
              {!isViewMode && <Button type="submit" className="w-full bg-[#1a56db] h-10 mt-2">Save Instrument</Button>}
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

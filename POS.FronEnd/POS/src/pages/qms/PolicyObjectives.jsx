import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  ShieldCheck, Target, AlertTriangle, Lightbulb, 
  Plus, Search, Eye, Edit2, X, Download, Users, BookOpen 
} from 'lucide-react';
import { apiClient } from '@/api/posApi';
import toast from 'react-hot-toast';

export default function PolicyObjectives() {
  const [activeTab, setActiveTab] = useState('Policies');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Data states
  const [policies, setPolicies] = useState([]);
  const [objectives, setObjectives] = useState([]);
  const [parties, setParties] = useState([]);
  const [risks, setRisks] = useState([]);
  const [opportunities, setOpportunities] = useState([]);

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewMode, setIsViewMode] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [polRes, objRes, partRes, riskRes, oppRes] = await Promise.all([
        apiClient.qmsCore.getPolicies(),
        apiClient.qmsCore.getObjectives(),
        apiClient.qmsCore.getInterestedParties(),
        apiClient.qmsCore.getRisks(),
        apiClient.qmsCore.getOpportunities(),
      ]);
      setPolicies(polRes || []);
      setObjectives(objRes || []);
      setParties(partRes || []);
      setRisks(riskRes || []);
      setOpportunities(oppRes || []);
    } catch (err) {
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleDelete = async (type, id) => {
    if (!window.confirm('Are you sure you want to delete this record?')) return;
    try {
      if (type === 'policy') {
        await apiClient.qmsCore.deletePolicy(id);
        setPolicies(prev => prev.filter(p => p.id !== id));
      } else if (type === 'objective') {
        await apiClient.qmsCore.deleteObjective(id);
        setObjectives(prev => prev.filter(p => p.id !== id));
      } else if (type === 'party') {
        await apiClient.qmsCore.deleteInterestedParty(id);
        setParties(prev => prev.filter(p => p.id !== id));
      } else if (type === 'risk') {
        await apiClient.qmsCore.deleteRisk(id);
        setRisks(prev => prev.filter(p => p.id !== id));
      } else if (type === 'opportunity') {
        await apiClient.qmsCore.deleteOpportunity(id);
        setOpportunities(prev => prev.filter(p => p.id !== id));
      }
      toast.success('Deleted successfully');
    } catch (err) {
      toast.error('Deletion failed');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (activeTab === 'Policies') {
        if (editingId) {
          const res = await apiClient.qmsCore.updatePolicy(editingId, { id: editingId, ...formData });
          setPolicies(prev => prev.map(p => p.id === editingId ? res : p));
        } else {
          const res = await apiClient.qmsCore.createPolicy(formData);
          setPolicies(prev => [...prev, res]);
        }
      } else if (activeTab === 'Objectives & Targets') {
        const targetVal = parseFloat(formData.targetValue) || 0;
        const currentVal = parseFloat(formData.currentValue) || 0;
        const calculatedProgress = targetVal > 0 ? Math.round((currentVal / targetVal) * 100) : 0;
        const payload = { 
          ...formData, 
          progress: calculatedProgress,
          targetValue: targetVal,
          currentValue: currentVal
        };
        if (editingId) {
          const res = await apiClient.qmsCore.updateObjective(editingId, { id: editingId, ...payload });
          setObjectives(prev => prev.map(p => p.id === editingId ? res : p));
        } else {
          const res = await apiClient.qmsCore.createObjective(payload);
          setObjectives(prev => [...prev, res]);
        }
      } else if (activeTab === 'Interested Parties & Issues') {
        if (editingId) {
          const res = await apiClient.qmsCore.updateInterestedParty(editingId, { id: editingId, ...formData });
          setParties(prev => prev.map(p => p.id === editingId ? res : p));
        } else {
          const res = await apiClient.qmsCore.createInterestedParty(formData);
          setParties(prev => [...prev, res]);
        }
      } else if (activeTab === 'Risk Management') {
        if (editingId) {
          const res = await apiClient.qmsCore.updateRisk(editingId, { id: editingId, ...formData });
          setRisks(prev => prev.map(p => p.id === editingId ? res : p));
        } else {
          const res = await apiClient.qmsCore.createRisk(formData);
          setRisks(prev => [...prev, res]);
        }
      } else if (activeTab === 'Opportunity Management') {
        if (editingId) {
          const res = await apiClient.qmsCore.updateOpportunity(editingId, { id: editingId, ...formData });
          setOpportunities(prev => prev.map(p => p.id === editingId ? res : p));
        } else {
          const res = await apiClient.qmsCore.createOpportunity(formData);
          setOpportunities(prev => [...prev, res]);
        }
      }
      toast.success(`${activeTab} saved successfully`);
      setIsModalOpen(false);
    } catch (err) {
      toast.error('Operation failed');
    } finally {
      setSaving(false);
    }
  };

  const openModal = (item = null, viewMode = false) => {
    setIsViewMode(viewMode);
    setEditingId(item ? item.id : null);
    
    if (activeTab === 'Policies') {
      setFormData(item || { title: '', category: 'QUALITY', status: 'ACTIVE', effectiveDate: '', content: '' });
    } else if (activeTab === 'Objectives & Targets') {
      setFormData(item || { title: '', status: 'Not Started', description: '', progress: 0, targetDate: '', owner: '', category: 'Quality', targetValue: 0, currentValue: 0, unit: '', responsiblePerson: '' });
    } else if (activeTab === 'Interested Parties & Issues') {
      setFormData(item || { party: '', type: 'EXTERNAL', issue: '', process: '', treatments: '' });
    } else if (activeTab === 'Risk Management') {
      setFormData(item || { process: '', riskDescription: '', consequence: '1 - Insignificant', likelihood: '1 - Unlikely', rating: '', mitigation: '' });
    } else if (activeTab === 'Opportunity Management') {
      setFormData(item || { process: '', opportunityDescription: '', impact: '1 - Insignificant', likelihood: '1 - Unlikely', rating: '', plan: '' });
    }
    
    setIsModalOpen(true);
  };

  const getFilteredList = (list, searchFields) => {
    if (!search) return list;
    const lowerSearch = search.toLowerCase();
    return list.filter(item => 
      searchFields.some(field => (item[field] || '').toLowerCase().includes(lowerSearch))
    );
  };

  const TABS = ['Policies', 'Objectives & Targets', 'Interested Parties & Issues', 'Risk Management', 'Opportunity Management', 'Quality Manual'];

  if (loading) return <div className="p-8 text-center text-slate-500">Loading data...</div>;

  return (
    <div className="w-full space-y-8 p-2 animate-in fade-in duration-500 relative">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 mb-1">Policy, Objectives & COTO</h1>
          <p className="text-sm text-slate-500">Manage SHEQ policies, measurable objectives, risks, and opportunities.</p>
        </div>
        <Button onClick={() => openModal()} className="bg-[#1a56db] hover:bg-[#1a56db]/90 text-white font-medium shadow-sm h-10 px-5 rounded-lg gap-2">
          <Plus className="w-4 h-4" /> Add Record
        </Button>
      </div>



      {/* Tabs */}
      <div className="flex gap-6 border-b border-slate-200 px-2 overflow-x-auto hide-scrollbar">
        {TABS.map(tab => (
          <button 
            key={tab}
            onClick={() => { setActiveTab(tab); setSearch(''); }}
            className={`pb-3 text-[13px] font-semibold transition-colors relative whitespace-nowrap ${activeTab === tab ? 'text-slate-900' : 'text-slate-400 hover:text-slate-600'}`}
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
              placeholder={`Search ${activeTab}...`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-white border-slate-200 h-9 text-[13px] rounded-lg shadow-sm w-full"
            />
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <Button variant="outline" className="h-9 px-4 text-[13px] font-semibold text-slate-700 bg-white border-slate-200 shadow-sm shrink-0 gap-2">
              <Download className="w-3.5 h-3.5" /> Export CSV
            </Button>
          </div>
        </div>

        {activeTab === 'Policies' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {getFilteredList(policies, ['title', 'category', 'content']).map(item => (
              <div key={item.id} className="bg-white border border-slate-200 hover:border-slate-300 shadow-sm hover:shadow-md transition-all duration-300 rounded-xl flex flex-col justify-between p-5 min-h-[220px]">
                <div className="space-y-3">
                  <div className="flex justify-between items-start gap-4">
                    <h3 className="font-bold text-slate-900 text-base leading-snug line-clamp-1">{item.title}</h3>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-wide border shrink-0 ${item.status === 'ACTIVE' ? 'text-emerald-600 bg-emerald-50 border-emerald-100' : 'text-slate-600 bg-slate-50 border-slate-100'}`}>
                      {item.status}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2 text-[11px] text-slate-500">
                    <span className="bg-slate-100 px-2 py-0.5 rounded font-semibold text-slate-600 uppercase tracking-wider">{item.category}</span>
                    <span>•</span>
                    <span>Effective: {item.effectiveDate}</span>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-4 whitespace-pre-line bg-slate-50/50 p-3 rounded-lg border border-slate-100">
                    {item.content || "No content provided."}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex justify-end gap-1.5">
                  <Button onClick={() => openModal(item, true)} variant="ghost" size="sm" className="h-8 text-slate-500 hover:text-slate-800 text-[12px] gap-1 px-2.5 rounded-md">
                    <Eye className="w-3.5 h-3.5" /> View
                  </Button>
                  <Button onClick={() => openModal(item, false)} variant="ghost" size="sm" className="h-8 text-slate-500 hover:text-[#1a56db] text-[12px] gap-1 px-2.5 rounded-md">
                    <Edit2 className="w-3.5 h-3.5" /> Edit
                  </Button>
                  <Button onClick={() => handleDelete('policy', item.id)} variant="ghost" size="sm" className="h-8 text-slate-500 hover:text-red-600 text-[12px] gap-1 px-2.5 rounded-md">
                    <X className="w-3.5 h-3.5" /> Del
                  </Button>
                </div>
              </div>
            ))}
            {getFilteredList(policies, ['title', 'category', 'content']).length === 0 && (
              <div className="col-span-full bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-400 text-sm shadow-sm">
                No policies found.
              </div>
            )}
          </div>
        ) : (
          <div className="bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              {activeTab === 'Objectives & Targets' && (
                <table className="w-full text-left text-[13px] whitespace-nowrap">
                  <thead className="bg-[#1e3250] text-white">
                    <tr>
                      <th className="px-6 py-4 font-semibold">Objective Title</th>
                      <th className="px-6 py-4 font-semibold">Category</th>
                      <th className="px-6 py-4 font-semibold">Target</th>
                      <th className="px-6 py-4 font-semibold">Current</th>
                      <th className="px-6 py-4 font-semibold">Unit</th>
                      <th className="px-6 py-4 font-semibold">Progress</th>
                      <th className="px-6 py-4 font-semibold">Target Date</th>
                      <th className="px-6 py-4 font-semibold">Responsible Person</th>
                      <th className="px-6 py-4 font-semibold">Status</th>
                      <th className="px-6 py-4 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {getFilteredList(objectives, ['title', 'owner', 'responsiblePerson', 'category']).map(item => (
                      <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4 font-bold text-slate-800">{item.title}</td>
                        <td className="px-6 py-4 text-slate-500">{item.category || 'N/A'}</td>
                        <td className="px-6 py-4 text-slate-500">{item.targetValue}</td>
                        <td className="px-6 py-4 text-slate-500">{item.currentValue}</td>
                        <td className="px-6 py-4 text-slate-500">{item.unit || '-'}</td>
                        <td className="px-6 py-4 text-slate-500 font-medium">{item.progress}%</td>
                        <td className="px-6 py-4 text-slate-500">{item.targetDate}</td>
                        <td className="px-6 py-4 text-slate-500">{item.responsiblePerson || item.owner}</td>
                        <td className="px-6 py-4">
                          <span className="px-2 py-0.5 rounded text-[11px] font-bold tracking-wide border text-emerald-600 bg-emerald-50 border-emerald-100">
                            {item.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <Button onClick={() => openModal(item, true)} variant="ghost" size="sm" className="h-8 text-slate-500 hover:text-slate-800 text-[12px] gap-1 px-2 rounded-md"><Eye className="w-3.5 h-3.5" /> View</Button>
                            <Button onClick={() => openModal(item, false)} variant="ghost" size="sm" className="h-8 text-slate-500 hover:text-[#1a56db] text-[12px] gap-1 px-2 rounded-md"><Edit2 className="w-3.5 h-3.5" /> Edit</Button>
                            <Button onClick={() => handleDelete('objective', item.id)} variant="ghost" size="sm" className="h-8 text-slate-500 hover:text-red-600 text-[12px] gap-1 px-2 rounded-md"><X className="w-3.5 h-3.5" /> Del</Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {objectives.length === 0 && <tr><td colSpan={10} className="p-8 text-center text-slate-400 text-sm">No objectives found.</td></tr>}
                  </tbody>
                </table>
              )}

              {activeTab === 'Interested Parties & Issues' && (
                <table className="w-full text-left text-[13px] whitespace-normal">
                  <thead className="bg-[#1e3250] text-white">
                    <tr>
                      <th className="px-6 py-4 font-semibold">Party</th>
                      <th className="px-6 py-4 font-semibold">Type</th>
                      <th className="px-6 py-4 font-semibold">Process Affected</th>
                      <th className="px-6 py-4 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {getFilteredList(parties, ['party', 'process']).map(item => (
                      <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4 font-bold text-slate-800">{item.party}</td>
                        <td className="px-6 py-4">
                          <span className="px-2 py-0.5 rounded text-[11px] font-bold tracking-wide border text-purple-600 bg-purple-50 border-purple-100">
                            {item.type}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-500">{item.process}</td>
                        <td className="px-6 py-4 text-right whitespace-nowrap">
                          <div className="flex justify-end gap-2">
                            <Button onClick={() => openModal(item, true)} variant="ghost" size="sm" className="h-8 text-slate-500 hover:text-slate-800 text-[12px] gap-1 px-2 rounded-md"><Eye className="w-3.5 h-3.5" /> View</Button>
                            <Button onClick={() => openModal(item, false)} variant="ghost" size="sm" className="h-8 text-slate-500 hover:text-[#1a56db] text-[12px] gap-1 px-2 rounded-md"><Edit2 className="w-3.5 h-3.5" /> Edit</Button>
                            <Button onClick={() => handleDelete('party', item.id)} variant="ghost" size="sm" className="h-8 text-slate-500 hover:text-red-600 text-[12px] gap-1 px-2 rounded-md"><X className="w-3.5 h-3.5" /> Del</Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {parties.length === 0 && <tr><td colSpan={4} className="p-8 text-center text-slate-400 text-sm">No interested parties found.</td></tr>}
                  </tbody>
                </table>
              )}

              {activeTab === 'Risk Management' && (
                <table className="w-full text-left text-[13px] whitespace-normal">
                  <thead className="bg-[#1e3250] text-white">
                    <tr>
                      <th className="px-6 py-4 font-semibold">Process</th>
                      <th className="px-6 py-4 font-semibold">Risk Description</th>
                      <th className="px-6 py-4 font-semibold">Rating</th>
                      <th className="px-6 py-4 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {getFilteredList(risks, ['process', 'riskDescription']).map(item => (
                      <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4 font-bold text-slate-800">{item.process}</td>
                        <td className="px-6 py-4 text-slate-500 max-w-[300px] leading-relaxed"><span className="line-clamp-2">{item.riskDescription}</span></td>
                        <td className="px-6 py-4">
                          <span className="px-2 py-0.5 rounded text-[11px] font-bold tracking-wide border text-red-600 bg-red-50 border-red-100">
                            {item.rating}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right whitespace-nowrap">
                          <div className="flex justify-end gap-2">
                            <Button onClick={() => openModal(item, true)} variant="ghost" size="sm" className="h-8 text-slate-500 hover:text-slate-800 text-[12px] gap-1 px-2 rounded-md"><Eye className="w-3.5 h-3.5" /> View</Button>
                            <Button onClick={() => openModal(item, false)} variant="ghost" size="sm" className="h-8 text-slate-500 hover:text-[#1a56db] text-[12px] gap-1 px-2 rounded-md"><Edit2 className="w-3.5 h-3.5" /> Edit</Button>
                            <Button onClick={() => handleDelete('risk', item.id)} variant="ghost" size="sm" className="h-8 text-slate-500 hover:text-red-600 text-[12px] gap-1 px-2 rounded-md"><X className="w-3.5 h-3.5" /> Del</Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {risks.length === 0 && <tr><td colSpan={4} className="p-8 text-center text-slate-400 text-sm">No risks found.</td></tr>}
                  </tbody>
                </table>
              )}

              {activeTab === 'Opportunity Management' && (
                <table className="w-full text-left text-[13px] whitespace-normal">
                  <thead className="bg-[#1e3250] text-white">
                    <tr>
                      <th className="px-6 py-4 font-semibold">Process</th>
                      <th className="px-6 py-4 font-semibold">Opportunity Description</th>
                      <th className="px-6 py-4 font-semibold">Rating</th>
                      <th className="px-6 py-4 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {getFilteredList(opportunities, ['process', 'opportunityDescription']).map(item => (
                      <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4 font-bold text-slate-800">{item.process}</td>
                        <td className="px-6 py-4 text-slate-500 max-w-[300px] leading-relaxed"><span className="line-clamp-2">{item.opportunityDescription}</span></td>
                        <td className="px-6 py-4">
                          <span className="px-2 py-0.5 rounded text-[11px] font-bold tracking-wide border text-emerald-600 bg-emerald-50 border-emerald-100">
                            {item.rating}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right whitespace-nowrap">
                          <div className="flex justify-end gap-2">
                            <Button onClick={() => openModal(item, true)} variant="ghost" size="sm" className="h-8 text-slate-500 hover:text-slate-800 text-[12px] gap-1 px-2 rounded-md"><Eye className="w-3.5 h-3.5" /> View</Button>
                            <Button onClick={() => openModal(item, false)} variant="ghost" size="sm" className="h-8 text-slate-500 hover:text-[#1a56db] text-[12px] gap-1 px-2 rounded-md"><Edit2 className="w-3.5 h-3.5" /> Edit</Button>
                            <Button onClick={() => handleDelete('opportunity', item.id)} variant="ghost" size="sm" className="h-8 text-slate-500 hover:text-red-600 text-[12px] gap-1 px-2 rounded-md"><X className="w-3.5 h-3.5" /> Del</Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {opportunities.length === 0 && <tr><td colSpan={4} className="p-8 text-center text-slate-400 text-sm">No opportunities found.</td></tr>}
                  </tbody>
                </table>
              )}
              
              {activeTab === 'Quality Manual' && (
                <div className="p-8 text-center text-slate-400 text-sm">Quality Manual coming soon.</div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-lg p-6 relative">
            <button onClick={() => setIsModalOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-700"><X className="w-5 h-5"/></button>
            <h2 className="text-xl font-bold mb-4">
              {isViewMode ? `View ${activeTab.split(' ')[0]}` : editingId ? `Edit ${activeTab.split(' ')[0]}` : `Add ${activeTab.split(' ')[0]}`}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
              
              {activeTab === 'Policies' && (
                <>
                  <div><Label>Title</Label><Input disabled={isViewMode} name="title" value={formData.title} onChange={handleChange} required /></div>
                  <div><Label>Category</Label><Input disabled={isViewMode} name="category" value={formData.category} onChange={handleChange} required /></div>
                  <div><Label>Status</Label><Input disabled={isViewMode} name="status" value={formData.status} onChange={handleChange} required /></div>
                  <div><Label>Effective Date</Label><Input disabled={isViewMode} name="effectiveDate" type="date" value={formData.effectiveDate} onChange={handleChange} required /></div>
                  <div>
                    <Label>Content</Label>
                    <Textarea 
                      disabled={isViewMode} 
                      name="content" 
                      value={formData.content || ''} 
                      onChange={handleChange} 
                      placeholder="Enter policy content..." 
                      className="min-h-[150px] resize-y" 
                      required 
                    />
                  </div>
                </>
              )}

              {activeTab === 'Objectives & Targets' && (
                <>
                  <div><Label>Title</Label><Input disabled={isViewMode} name="title" value={formData.title} onChange={handleChange} required /></div>
                  <div><Label>Description</Label><Textarea disabled={isViewMode} name="description" value={formData.description} onChange={handleChange} /></div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Category</Label>
                      <select 
                        disabled={isViewMode} 
                        name="category" 
                        value={formData.category || 'Quality'} 
                        onChange={handleChange}
                        className="flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        required
                      >
                        <option value="Quality">Quality</option>
                        <option value="Environmental">Environmental</option>
                        <option value="Health & Safety">Health & Safety</option>
                        <option value="Energy">Energy</option>
                        <option value="Information Security">Information Security</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div>
                      <Label>Status</Label>
                      <select 
                        disabled={isViewMode} 
                        name="status" 
                        value={formData.status || 'Not Started'} 
                        onChange={handleChange}
                        className="flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        required
                      >
                        <option value="Not Started">Not Started</option>
                        <option value="On Track">On Track</option>
                        <option value="Behind">Behind</option>
                        <option value="Completed">Completed</option>
                        <option value="On Hold">On Hold</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Target Value</Label>
                      <Input 
                        disabled={isViewMode} 
                        type="number" 
                        name="targetValue" 
                        value={formData.targetValue} 
                        onChange={handleChange} 
                        required 
                      />
                    </div>
                    <div>
                      <Label>Current Value</Label>
                      <Input 
                        disabled={isViewMode} 
                        type="number" 
                        name="currentValue" 
                        value={formData.currentValue} 
                        onChange={handleChange} 
                        required 
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Unit</Label>
                      <Input 
                        disabled={isViewMode} 
                        name="unit" 
                        value={formData.unit} 
                        onChange={handleChange} 
                        placeholder="e.g. %" 
                        required 
                      />
                    </div>
                    <div>
                      <Label>Target Date</Label>
                      <Input 
                        disabled={isViewMode} 
                        name="targetDate" 
                        type="date" 
                        value={formData.targetDate} 
                        onChange={handleChange} 
                        required 
                      />
                    </div>
                  </div>

                  <div>
                    <Label>Responsible Person</Label>
                    <Input 
                      disabled={isViewMode} 
                      name="responsiblePerson" 
                      value={formData.responsiblePerson} 
                      onChange={handleChange} 
                      required 
                    />
                  </div>
                </>
              )}

              {activeTab === 'Interested Parties & Issues' && (
                <>
                  <div><Label>Party Name</Label><Input disabled={isViewMode} name="party" value={formData.party} onChange={handleChange} required /></div>
                  <div><Label>Type</Label><Input disabled={isViewMode} name="type" value={formData.type} onChange={handleChange} required /></div>
                  <div><Label>Issue of Concern</Label><Textarea disabled={isViewMode} name="issue" value={formData.issue} onChange={handleChange} /></div>
                  <div><Label>Process Affected</Label><Input disabled={isViewMode} name="process" value={formData.process} onChange={handleChange} /></div>
                  <div><Label>Treatments</Label><Textarea disabled={isViewMode} name="treatments" value={formData.treatments} onChange={handleChange} /></div>
                </>
              )}

              {activeTab === 'Risk Management' && (
                <>
                  <div><Label>Process</Label><Input disabled={isViewMode} name="process" value={formData.process} onChange={handleChange} required /></div>
                  <div><Label>Risk Description</Label><Textarea disabled={isViewMode} name="riskDescription" value={formData.riskDescription} onChange={handleChange} required /></div>
                  <div>
                    <Label>Consequence</Label>
                    <select
                      disabled={isViewMode}
                      name="consequence"
                      value={formData.consequence || '1 - Insignificant'}
                      onChange={handleChange}
                      className="flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      required
                    >
                      <option value="1 - Insignificant">1 - Insignificant</option>
                      <option value="2 - Minor">2 - Minor</option>
                      <option value="3 - Moderate">3 - Moderate</option>
                      <option value="4 - Major">4 - Major</option>
                      <option value="5 - Significant">5 - Significant</option>
                    </select>
                  </div>
                  <div>
                    <Label>Likelihood</Label>
                    <select
                      disabled={isViewMode}
                      name="likelihood"
                      value={formData.likelihood || '1 - Unlikely'}
                      onChange={handleChange}
                      className="flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      required
                    >
                      <option value="1 - Unlikely">1 - Unlikely</option>
                      <option value="2 - Rare">2 - Rare</option>
                      <option value="3 - Possible">3 - Possible</option>
                      <option value="4 - Likely">4 - Likely</option>
                      <option value="5 - Almost certain">5 - Almost certain</option>
                    </select>
                  </div>
                  <div><Label>Rating</Label><Input disabled={isViewMode} name="rating" value={formData.rating} onChange={handleChange} /></div>
                  <div><Label>Mitigation Plan</Label><Textarea disabled={isViewMode} name="mitigation" value={formData.mitigation} onChange={handleChange} /></div>
                </>
              )}

              {activeTab === 'Opportunity Management' && (
                <>
                  <div><Label>Process</Label><Input disabled={isViewMode} name="process" value={formData.process} onChange={handleChange} required /></div>
                  <div><Label>Opportunity Description</Label><Textarea disabled={isViewMode} name="opportunityDescription" value={formData.opportunityDescription} onChange={handleChange} required /></div>
                  <div>
                    <Label>Impact</Label>
                    <select
                      disabled={isViewMode}
                      name="impact"
                      value={formData.impact || '1 - Insignificant'}
                      onChange={handleChange}
                      className="flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      required
                    >
                      <option value="1 - Insignificant">1 - Insignificant</option>
                      <option value="2 - Minor">2 - Minor</option>
                      <option value="3 - Moderate">3 - Moderate</option>
                      <option value="4 - Major">4 - Major</option>
                      <option value="5 - Significant">5 - Significant</option>
                    </select>
                  </div>
                  <div>
                    <Label>Likelihood</Label>
                    <select
                      disabled={isViewMode}
                      name="likelihood"
                      value={formData.likelihood || '1 - Unlikely'}
                      onChange={handleChange}
                      className="flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      required
                    >
                      <option value="1 - Unlikely">1 - Unlikely</option>
                      <option value="2 - Rare">2 - Rare</option>
                      <option value="3 - Possible">3 - Possible</option>
                      <option value="4 - Likely">4 - Likely</option>
                      <option value="5 - Almost certain">5 - Almost certain</option>
                    </select>
                  </div>
                  <div><Label>Rating</Label><Input disabled={isViewMode} name="rating" value={formData.rating} onChange={handleChange} /></div>
                  <div><Label>Pursuit Plan</Label><Textarea disabled={isViewMode} name="plan" value={formData.plan} onChange={handleChange} /></div>
                </>
              )}

              {!isViewMode && <Button type="submit" className="w-full bg-[#1a56db] h-10 mt-2" disabled={saving}>{saving ? 'Saving...' : 'Save Record'}</Button>}
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  FileText, CheckCircle2, Clock, FileEdit, Plus, Search, Eye, Edit2, X, Download, BookOpen, Layers, User, ShieldCheck, CalendarDays, Hash, Tag, Upload, Loader2, Trash
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { apiClient } from '@/api/posApi';
import { useAuth } from '@/lib/AuthContext';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

const STATUS_STYLES = {
  approved: 'text-emerald-600 bg-emerald-50 border-emerald-100',
  review:   'text-amber-600 bg-amber-50 border-amber-100',
  draft:    'text-slate-600 bg-slate-50 border-slate-100',
};

const EMPTY_FORM = {
  clause: '', procedureNo: '', title: '', status: 'draft',
  revisionNo: '0', revisionDate: '', nextReviewDate: '',
  author: '', approver: '', documentUrl: '', originalFileName: '',
  content: '<h2>Procedure Title</h2><br/><h3>1. Purpose</h3><br/><h3>2. Scope</h3><br/><h3>3. Procedure</h3><p><br/></p>',
};

function formatDate(dateStr) {
  if (!dateStr) return '—';
  try { return new Date(dateStr).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }); } 
  catch { return '—'; }
}

function toInputDate(dateStr) {
  if (!dateStr) return '';
  try { return new Date(dateStr).toISOString().split('T')[0]; } 
  catch { return ''; }
}

const quillModules = {
  toolbar: [
    [{ 'header': [1, 2, 3, 4, 5, 6, false] }, { 'font': [] }],
    [{ 'size': [] }],
    ['bold', 'italic', 'underline', 'strike', 'blockquote'],
    [{ 'list': 'ordered' }, { 'list': 'bullet' }, { 'indent': '-1' }, { 'indent': '+1' }],
    [{ 'color': [] }, { 'background': [] }],
    ['link'],
    ['clean']
  ],
};

function ProcedureForm({ form, onChange }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-4 pr-2">
      <div className="space-y-1">
        <Label>ISO 9001 Clause</Label>
        <Select value={form.clause} onValueChange={v => onChange('clause', v)}>
          <SelectTrigger className="bg-white border-slate-200">
            <SelectValue placeholder="Select clause..." />
          </SelectTrigger>
          <SelectContent>
            {['4-1','4-2','5-1','6-1','6-3','7-1-5','7-2','7-3','7-4','7-5',
              '8-1','8-2','8-3','8-4','8-5','8-6','8-7','9-1','9-2','9-3','10-1','10-2','10-3'].map(c => (
              <SelectItem key={c} value={c}>Clause {c}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1">
        <Label>Procedure No. (auto if blank)</Label>
        <Input placeholder="e.g. PRO-001" className="bg-white border-slate-200"
          value={form.procedureNo} onChange={e => onChange('procedureNo', e.target.value)} />
      </div>
      <div className="col-span-2 space-y-1">
        <Label>Title *</Label>
        <Input placeholder="Procedure title..." className="bg-white border-slate-200"
          value={form.title} onChange={e => onChange('title', e.target.value)} required />
      </div>
      <div className="space-y-1">
        <Label>Status</Label>
        <Select value={form.status} onValueChange={v => onChange('status', v)}>
          <SelectTrigger className="bg-white border-slate-200">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="draft">Draft</SelectItem>
            <SelectItem value="review">In Review</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1">
        <Label>Revision No.</Label>
        <Input className="bg-white border-slate-200" value={form.revisionNo} onChange={e => onChange('revisionNo', e.target.value)} />
      </div>
      <div className="space-y-1">
        <Label>Revision Date</Label>
        <Input type="date" className="bg-white border-slate-200" value={form.revisionDate} onChange={e => onChange('revisionDate', e.target.value)} />
      </div>
      <div className="space-y-1">
        <Label>Next Review Date</Label>
        <Input type="date" className="bg-white border-slate-200" value={form.nextReviewDate} onChange={e => onChange('nextReviewDate', e.target.value)} />
      </div>
      <div className="space-y-1">
        <Label>Author</Label>
        <Input className="bg-white border-slate-200" value={form.author} onChange={e => onChange('author', e.target.value)} />
      </div>
      <div className="space-y-1">
        <Label>Approver</Label>
        <Input className="bg-white border-slate-200" value={form.approver} onChange={e => onChange('approver', e.target.value)} />
      </div>
      <div className="col-span-2 space-y-1 mt-2 mb-10">
        <Label>Content</Label>
        <div className="bg-white rounded-md border border-slate-200">
          <ReactQuill theme="snow" value={form.content} onChange={val => onChange('content', val)} modules={quillModules} className="h-48 mb-10" />
        </div>
      </div>
    </div>
  );
}

function ViewProcedureDialog({ procedure, onClose }) {
  if (!procedure) return null;
  const p = procedure;
  const statusStyle = STATUS_STYLES[p.status] || STATUS_STYLES.draft;

  return (
    <Dialog open={!!procedure} onOpenChange={open => !open && onClose()}>
      <DialogContent className="sm:max-w-[700px] p-0 overflow-hidden shadow-lg border-0 bg-white">
        <div className="p-6 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center justify-between mb-2">
            <span className={`px-2 py-0.5 rounded text-[11px] font-bold tracking-wide border uppercase ${statusStyle}`}>
              {p.status}
            </span>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-700"><X className="w-5 h-5"/></button>
          </div>
          <h2 className="text-xl font-bold text-slate-900 leading-tight">{p.title}</h2>
          <div className="flex gap-4 mt-2">
            <p className="text-sm text-slate-500 font-medium">{p.procedureNo}</p>
            {p.isoClause && <p className="text-sm text-[#1a56db] font-medium">{p.isoClause}</p>}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 p-6 bg-white border-b border-slate-100">
          {[
            { label: 'Revision No.', value: p.revisionNo || '0' },
            { label: 'Revision Date', value: formatDate(p.revisionDate) },
            { label: 'Next Review', value: formatDate(p.nextReviewDate) },
            { label: 'Author', value: p.author || '—' },
            { label: 'Approver', value: p.approver || '—' },
            { label: 'Created', value: formatDate(p.createdDate) },
          ].map(({ label, value }) => (
            <div key={label}>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">{label}</p>
              <p className="text-sm font-medium text-slate-800 mt-1">{value}</p>
            </div>
          ))}
        </div>
        {p.content && (
          <div className="p-6 max-h-[350px] overflow-y-auto bg-white">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-3">Procedure Content</p>
            <div className="text-sm text-slate-700 bg-slate-50 rounded-lg p-5 border border-slate-100 leading-relaxed prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: p.content }} />
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default function DocumentControl() {
  const { user } = useAuth();
  
  const [procedures, setProcedures] = useState([]);
  const [qmsDocs, setQmsDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState(false);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [activeTab, setActiveTab] = useState('Procedures');

  const [isNewOpen, setIsNewOpen] = useState(false);
  const [editProcedure, setEditProcedure] = useState(null);
  const [viewProcedure, setViewProcedure] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => { 
    if (user?.id) fetchAllData();
  }, [user?.id]);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [procRes, docRes] = await Promise.all([
        apiClient.entities.DocumentControl.list(user.id),
        apiClient.entities.QmsDocument.list(user.id)
      ]);
      setProcedures(procRes || []);
      setQmsDocs(docRes || []);
    } catch (err) {
      toast({ title: 'Error', description: 'Could not load data.', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const handleFormChange = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const openEdit = (p) => {
    setForm({
      clause: p.isoClause ? p.isoClause.replace('Clause ', '') : '',
      procedureNo: p.procedureNo || '',
      title: p.title || '',
      status: p.status || 'draft',
      revisionNo: p.revisionNo || '0',
      revisionDate: toInputDate(p.revisionDate),
      nextReviewDate: toInputDate(p.nextReviewDate),
      author: p.author || '',
      approver: p.approver || '',
      content: p.content || '',
    });
    setEditProcedure(p);
  };

  const handleSave = async (e) => {
    e?.preventDefault();
    if (!form.title.trim()) {
      toast({ title: 'Validation', description: 'Title is required.', variant: 'destructive' });
      return;
    }
    setSaving(true);
    try {
      const payload = {
        applicantId: user.id,
        procedureNo: form.procedureNo || undefined,
        title: form.title,
        isoClause: form.clause ? `Clause ${form.clause}` : '',
        revisionNo: form.revisionNo || '0',
        revisionDate: form.revisionDate ? new Date(form.revisionDate).toISOString() : null,
        nextReviewDate: form.nextReviewDate ? new Date(form.nextReviewDate).toISOString() : null,
        status: form.status || 'draft',
        author: form.author,
        approver: form.approver,
        content: form.content,
      };

      if (editProcedure) {
        await apiClient.entities.DocumentControl.update(editProcedure.id, payload);
        toast({ title: 'Success', description: 'Procedure updated.' });
      } else {
        await apiClient.entities.DocumentControl.create(payload);
        toast({ title: 'Success', description: 'Procedure created.' });
      }
      await fetchAllData();
      setIsNewOpen(false);
      setEditProcedure(null);
      setForm(EMPTY_FORM);
    } catch (err) {
      toast({ title: 'Error', description: err.message || 'Save failed.', variant: 'destructive' });
    } finally { setSaving(false); }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete ${title}?`)) return;
    try {
      await apiClient.entities.DocumentControl.delete(id);
      setProcedures(prev => prev.filter(p => p.id !== id));
      toast({ title: 'Deleted', description: `"${title}" removed.` });
    } catch (err) {
      toast({ title: 'Error', description: 'Failed to delete.', variant: 'destructive' });
    }
  };

  const handleDeleteDoc = async (id, fileName) => {
    if (!window.confirm(`Delete ${fileName}?`)) return;
    try {
      await apiClient.entities.QmsDocument.delete(id);
      setQmsDocs(prev => prev.filter(p => p.id !== id));
      toast({ title: 'Deleted', description: `"${fileName}" removed.` });
    } catch (err) {
      toast({ title: 'Error', description: 'Failed to delete.', variant: 'destructive' });
    }
  };

  const handleUploadDocuments = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadingDoc(true);
    let successCount = 0;
    for (let i = 0; i < files.length; i++) {
      try {
        const res = await apiClient.upload.document(files[i]);
        await apiClient.entities.QmsDocument.create({ applicantId: user.id, fileName: res.original_name, documentUrl: res.file_url });
        successCount++;
      } catch (err) {
        toast({ title: 'Error', description: `Failed to upload ${files[i].name}`, variant: 'destructive' });
      }
    }
    if (successCount > 0) {
      toast({ title: 'Success', description: `Uploaded ${successCount} document(s).` });
      fetchAllData();
    }
    setUploadingDoc(false);
    e.target.value = '';
  };

  const filteredProcedures = procedures.filter(p => {
    const matchSearch = (p.title || '').toLowerCase().includes(search.toLowerCase()) || (p.procedureNo || '').toLowerCase().includes(search.toLowerCase()) || (p.isoClause || '').toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'All Statuses' || p.status.toLowerCase() === statusFilter.toLowerCase();
    return matchSearch && matchStatus;
  });

  const filteredDocs = qmsDocs.filter(d => (d.fileName || '').toLowerCase().includes(search.toLowerCase()));

  const total = procedures.length;
  const approved = procedures.filter(p => p.status === 'approved').length;
  const inReview = procedures.filter(p => p.status === 'review').length;
  const drafts = procedures.filter(p => p.status === 'draft').length;

  if (loading) return <div className="p-8 text-center text-slate-500">Loading data...</div>;

  return (
    <div className="w-full space-y-8 p-2 animate-in fade-in duration-500 relative">
      <input type="file" id="qms-doc-upload" className="hidden" multiple accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.csv" onChange={handleUploadDocuments} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 mb-1">Document Registry</h1>
          <p className="text-sm text-slate-500">View and manage your active ISO procedures and general documents.</p>
        </div>
        <div className="flex gap-2">
          {activeTab === 'Procedures' ? (
            <Button onClick={() => { setForm(EMPTY_FORM); setIsNewOpen(true); }} className="bg-[#1a56db] hover:bg-[#1a56db]/90 text-white font-medium shadow-sm h-10 px-5 rounded-lg gap-2">
              <Plus className="w-4 h-4" /> New Procedure
            </Button>
          ) : (
            <Button onClick={() => document.getElementById('qms-doc-upload').click()} disabled={uploadingDoc} className="bg-[#1a56db] hover:bg-[#1a56db]/90 text-white font-medium shadow-sm h-10 px-5 rounded-lg gap-2">
              {uploadingDoc ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
              {uploadingDoc ? 'Uploading...' : 'Upload Documents'}
            </Button>
          )}
        </div>
      </div>



      {/* Tabs */}
      <div className="flex gap-6 border-b border-slate-200 px-2">
        {['Procedures', 'Documents'].map(tab => (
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
              placeholder={`Search ${activeTab.toLowerCase()}...`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-white border-slate-200 h-9 text-[13px] rounded-lg shadow-sm w-full"
            />
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            {activeTab === 'Procedures' && (
              <select 
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-white border border-slate-200 text-slate-600 text-[13px] font-medium h-9 px-3 rounded-lg shadow-sm outline-none w-full sm:w-auto cursor-pointer"
              >
                <option value="All Statuses">All Statuses</option>
                <option value="approved">Approved</option>
                <option value="review">In Review</option>
                <option value="draft">Draft</option>
              </select>
            )}
            <Button variant="outline" className="h-9 px-4 text-[13px] font-semibold text-slate-700 bg-white border-slate-200 shadow-sm shrink-0 gap-2">
              <Download className="w-3.5 h-3.5" /> Export CSV
            </Button>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            {activeTab === 'Procedures' ? (
              <table className="w-full text-left text-[13px] whitespace-nowrap">
                <thead className="bg-[#1e3250] text-white">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Procedure No.</th>
                    <th className="px-6 py-4 font-semibold">Title</th>
                    <th className="px-6 py-4 font-semibold">ISO Clause</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                    <th className="px-6 py-4 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredProcedures.map(p => (
                    <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 font-bold text-slate-800 font-mono">{p.procedureNo}</td>
                      <td className="px-6 py-4 font-medium text-slate-700 max-w-[220px] truncate">{p.title}</td>
                      <td className="px-6 py-4 text-[#1a56db] font-medium">{p.isoClause || '—'}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-0.5 rounded text-[11px] font-bold tracking-wide border uppercase ${STATUS_STYLES[p.status] || STATUS_STYLES.draft}`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <Button onClick={() => setViewProcedure(p)} variant="ghost" size="sm" className="h-8 text-slate-500 hover:text-slate-800 text-[12px] gap-1 px-2 rounded-md"><Eye className="w-3.5 h-3.5" /> View</Button>
                          <Button onClick={() => openEdit(p)} variant="ghost" size="sm" className="h-8 text-slate-500 hover:text-[#1a56db] text-[12px] gap-1 px-2 rounded-md"><Edit2 className="w-3.5 h-3.5" /> Edit</Button>
                          <Button onClick={() => handleDelete(p.id, p.title)} variant="ghost" size="sm" className="h-8 text-slate-500 hover:text-red-600 text-[12px] gap-1 px-2 rounded-md"><X className="w-3.5 h-3.5" /> Del</Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredProcedures.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-slate-400 text-sm">No procedures found.</td></tr>}
                </tbody>
              </table>
            ) : (
              <table className="w-full text-left text-[13px] whitespace-nowrap">
                <thead className="bg-[#1e3250] text-white">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Document Name</th>
                    <th className="px-6 py-4 font-semibold">Uploaded Date</th>
                    <th className="px-6 py-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredDocs.map(d => (
                    <tr key={d.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 font-medium text-slate-700 flex items-center gap-3">
                        <BookOpen className="w-4 h-4 text-slate-400" /> {d.fileName}
                      </td>
                      <td className="px-6 py-4 text-slate-500">{formatDate(d.uploadedDate)}</td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <a href={d.documentUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center h-8 text-slate-500 hover:text-[#1a56db] text-[12px] gap-1 px-2 rounded-md hover:bg-slate-100 transition-colors">
                            <Download className="w-3.5 h-3.5" /> Download
                          </a>
                          <Button onClick={() => handleDeleteDoc(d.id, d.fileName)} variant="ghost" size="sm" className="h-8 text-slate-500 hover:text-red-600 text-[12px] gap-1 px-2 rounded-md"><X className="w-3.5 h-3.5" /> Del</Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredDocs.length === 0 && <tr><td colSpan={3} className="p-8 text-center text-slate-400 text-sm">No documents found.</td></tr>}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* Edit/New Modal */}
      {(isNewOpen || editProcedure) && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-2xl p-6 relative">
            <button onClick={() => { setIsNewOpen(false); setEditProcedure(null); setForm(EMPTY_FORM); }} className="absolute top-4 right-4 text-slate-400 hover:text-slate-700"><X className="w-5 h-5"/></button>
            <h2 className="text-xl font-bold mb-4">{editProcedure ? `Edit Procedure` : `New Procedure`}</h2>
            <form onSubmit={handleSave} className="overflow-y-auto max-h-[70vh]">
              <ProcedureForm form={form} onChange={handleFormChange} />
              <Button type="submit" className="w-full bg-[#1a56db] hover:bg-[#1a56db]/90 h-10 mt-4" disabled={saving}>
                {saving ? 'Saving...' : 'Save Procedure'}
              </Button>
            </form>
          </div>
        </div>
      )}

      {/* View Procedure Dialog */}
      <ViewProcedureDialog procedure={viewProcedure} onClose={() => setViewProcedure(null)} />

    </div>
  );
}

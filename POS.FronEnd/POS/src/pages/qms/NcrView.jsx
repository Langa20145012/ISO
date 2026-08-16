import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ArrowLeft, Send, XCircle, Download, Copy, Check, ExternalLink } from 'lucide-react';
import { apiClient } from '@/api/posApi';
import moment from 'moment';

export default function NcrView() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [ncr, setNcr] = useState(null);
  const [loading, setLoading] = useState(true);
  const [company, setCompany] = useState(null);
  
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await apiClient.qmsNcr.getNcr(id);
      
      if (!data.issuedTo && data.supplierId) {
        try {
          const sups = await apiClient.qmsCore.getSuppliers();
          const sup = sups.find(s => String(s.id || s.Id) === String(data.supplierId));
          if (sup) data.issuedTo = sup.supplierName || sup.SupplierName || sup.name;
        } catch (e) { console.error("Failed to fetch supplier for fallback", e); }
      }
      
      setNcr(data);
      const comp = await apiClient.companies.getMyCompany();
      setCompany(comp);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCloseNcr = async () => {
    if(!confirm("Are you sure you want to close this NCR?")) return;
    try {
      await apiClient.qmsNcr.updateNcr(id, { ...ncr, status: 'CLOSED' });
      fetchData();
    } catch (err) {
      alert("Failed to close NCR: " + err.message);
    }
  };

  const handleCopyLink = () => {
    const link = `${window.location.origin}/ncr/${ncr.token}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) return <div className="p-10 text-center text-slate-500 font-medium">Loading NCR Details...</div>;
  if (!ncr) return <div className="p-10 text-center text-rose-500 font-medium">NCR Not Found</div>;

  const daysLeft = moment(ncr.dueDate).diff(moment(), 'days');
  const openPeriod = moment().diff(moment(ncr.dateIssued), 'days');
  const publicLink = `${window.location.origin}/ncr/${ncr.token}`;

  return (
    <div className="p-6 max-w-[1000px] mx-auto animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
        <Button onClick={() => navigate('/standardUser/ncr-management')} variant="ghost" className="text-slate-500 hover:text-slate-800 font-semibold gap-2">
          <ArrowLeft className="w-4 h-4" /> Back
        </Button>
        
        <div className="flex items-center gap-2 w-full sm:w-auto">
          {ncr.status === 'OPEN' && (
            <Button onClick={() => setShowLinkModal(true)} variant="outline" className="h-10 bg-white border-slate-200 text-slate-700 font-semibold shadow-sm hover:bg-slate-50 flex-1 sm:flex-none">
              <Send className="w-4 h-4 mr-2" /> Send to Recipient
            </Button>
          )}
          {ncr.status === 'OPEN' && (
            <Button onClick={handleCloseNcr} variant="outline" className="h-10 bg-white border-slate-200 text-slate-700 font-semibold shadow-sm hover:bg-slate-50 flex-1 sm:flex-none">
              Close NCR
            </Button>
          )}
          <Button onClick={() => window.print()} className="h-10 bg-[#1a56db] hover:bg-blue-700 text-white font-semibold shadow-sm flex-1 sm:flex-none">
            <Download className="w-4 h-4 mr-2" /> Download PDF
          </Button>
        </div>
      </div>

      <Card className="border-slate-200 shadow-sm rounded-xl overflow-hidden bg-white print:shadow-none print:border-none">
        <div className="bg-[#1e3250] text-white p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold tracking-widest text-blue-200 uppercase mb-1">Non-Conformance Report</p>
            <h1 className="text-3xl font-black">{ncr.ncrNumber}</h1>
          </div>
          <div className="text-right">
            <h2 className="text-sm font-bold text-white mb-2">{company?.name || 'Optimum Evolution (Pty) Ltd. t/a Stärk Stahl'}</h2>
            <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-bold tracking-widest uppercase ${ncr.status === 'OPEN' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
              {ncr.status}
            </span>
          </div>
        </div>

        <div className="p-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pb-8 border-b border-slate-100">
            <div>
              <p className="text-[10px] font-bold tracking-widest text-slate-400 uppercase mb-1">Type</p>
              <p className="text-sm font-semibold text-slate-800">{ncr.type}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold tracking-widest text-slate-400 uppercase mb-1">Issued To</p>
              <p className="text-sm font-semibold text-slate-800">{ncr.issuedTo}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold tracking-widest text-slate-400 uppercase mb-1">Date Issued</p>
              <p className="text-sm font-semibold text-slate-800">{moment(ncr.dateIssued).format('DD-MMM-YYYY')}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold tracking-widest text-slate-400 uppercase mb-1">Due Date</p>
              <p className="text-sm font-semibold text-slate-800">{moment(ncr.dueDate).format('DD-MMM-YYYY')}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold tracking-widest text-slate-400 uppercase mb-1">Days Left</p>
              <p className="text-sm font-semibold text-slate-800">{daysLeft > 0 ? daysLeft : 0} days</p>
            </div>
            <div>
              <p className="text-[10px] font-bold tracking-widest text-slate-400 uppercase mb-1">Open Period</p>
              <p className="text-sm font-semibold text-slate-800">{openPeriod > 0 ? openPeriod : 0} days</p>
            </div>
            <div className="col-span-2 md:col-span-2">
              <p className="text-[10px] font-bold tracking-widest text-slate-400 uppercase mb-1">Recipient Submitted</p>
              <p className="text-sm font-semibold text-slate-800">{ncr.recipientSubmitted ? 'Yes' : 'No'}</p>
            </div>
          </div>

          <div className="pt-8 space-y-8">
            <div>
              <p className="text-[10px] font-bold tracking-widest text-slate-400 uppercase mb-2">Problem Summary</p>
              <p className="text-base font-medium text-slate-900">{ncr.problemSummary}</p>
            </div>
            
            <div>
              <p className="text-[10px] font-bold tracking-widest text-slate-400 uppercase mb-2">Detailed Description</p>
              <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">{ncr.detailedDescription}</p>
            </div>
          </div>

          {ncr.recipientSubmitted && (
            <div className="mt-8 pt-8 border-t border-slate-100">
              <h3 className="text-sm font-bold tracking-widest text-slate-800 uppercase mb-6">Supplier / Recipient Response</h3>
              <div className="space-y-6">
                <div>
                   <p className="text-[10px] font-bold tracking-widest text-slate-400 uppercase mb-2">Root Cause Analysis</p>
                   <p className="text-sm text-slate-700 bg-slate-50 p-4 rounded-lg">{ncr.rootCause || 'Not provided'}</p>
                </div>
                <div>
                   <p className="text-[10px] font-bold tracking-widest text-slate-400 uppercase mb-2">Corrective Action</p>
                   <p className="text-sm text-slate-700 bg-slate-50 p-4 rounded-lg">{ncr.correctiveAction || 'Not provided'}</p>
                </div>
                <div>
                   <p className="text-[10px] font-bold tracking-widest text-slate-400 uppercase mb-2">Preventative Action</p>
                   <p className="text-sm text-slate-700 bg-slate-50 p-4 rounded-lg">{ncr.preventativeAction || 'Not provided'}</p>
                </div>
                {ncr.responseDate && (
                  <p className="text-xs font-semibold text-slate-400 text-right">Responded on {moment(ncr.responseDate).format('DD-MMM-YYYY HH:mm')}</p>
                )}
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Link Modal */}
      {showLinkModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg flex flex-col animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <h2 className="text-xl font-bold text-slate-800">Share Public NCR Link</h2>
              <button onClick={() => setShowLinkModal(false)} className="text-slate-400 hover:text-slate-700 transition-colors"><XCircle className="w-5 h-5" /></button>
            </div>
            
            <div className="p-6">
              <p className="text-sm text-slate-600 mb-4">
                Share this secure, temporary link with <strong>{ncr.issuedTo}</strong> so they can review the non-conformance and submit their corrective actions directly into the system. No login is required.
              </p>
              
              <div className="flex items-center gap-2">
                <Input readOnly value={publicLink} className="h-10 text-slate-500 bg-slate-50 font-mono text-xs" />
                <Button onClick={handleCopyLink} className="h-10 bg-slate-800 hover:bg-slate-900 text-white px-4 shrink-0 font-semibold gap-2">
                  {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  {copied ? 'Copied!' : 'Copy'}
                </Button>
              </div>
              
              <div className="mt-4 flex justify-end">
                <a href={publicLink} target="_blank" rel="noreferrer" className="text-xs font-semibold text-[#1a56db] hover:underline flex items-center gap-1">
                  Preview link <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

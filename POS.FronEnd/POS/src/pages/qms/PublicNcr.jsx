import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { apiClient } from '@/api/posApi';
import moment from 'moment';

export default function PublicNcr() {
  const { token } = useParams();
  
  const [ncr, setNcr] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [formData, setFormData] = useState({
    rootCause: '',
    correctiveAction: '',
    preventativeAction: ''
  });
  
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetchData();
  }, [token]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await apiClient.qmsNcr.getPublicNcr(token);
      setNcr(data);
      if(data.recipientSubmitted) {
        setSuccess(true);
      }
    } catch (err) {
      setError("This link is invalid, expired, or the NCR does not exist.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if(!formData.rootCause || !formData.correctiveAction || !formData.preventativeAction) {
      alert("Please fill out all fields before submitting.");
      return;
    }
    
    setSubmitting(true);
    try {
      await apiClient.qmsNcr.submitSupplierResponse(token, formData);
      setSuccess(true);
    } catch (err) {
      alert("Failed to submit response: " + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
       <div className="animate-pulse text-slate-500 font-semibold text-lg">Loading NCR Details...</div>
    </div>
  );
  
  if (error || !ncr) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <Card className="max-w-md p-8 text-center border-rose-200 shadow-sm rounded-xl">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-slate-800 mb-2">Access Denied</h2>
        <p className="text-slate-500 text-sm">{error}</p>
      </Card>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans">
      <div className="max-w-[800px] mx-auto animate-in slide-in-from-bottom-4 duration-500">
        
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-[#1e3250] text-white rounded-2xl flex items-center justify-center font-black text-2xl mx-auto mb-4 shadow-lg">
            ISO
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">Non-Conformance Report</h1>
          <p className="text-slate-500 font-medium mt-1">Please review the details and submit your response below.</p>
        </div>

        <Card className="border-slate-200 shadow-sm rounded-xl overflow-hidden bg-white mb-6">
          <div className="bg-[#1a56db] text-white p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
             <div>
                <p className="text-[10px] font-bold tracking-widest text-blue-200 uppercase mb-0.5">NCR Number</p>
                <h2 className="text-2xl font-black">{ncr.ncrNumber}</h2>
             </div>
             <div className="sm:text-right">
                <p className="text-[10px] font-bold tracking-widest text-blue-200 uppercase mb-0.5">Due Date</p>
                <p className="text-sm font-bold text-white">{moment(ncr.dueDate).format('DD MMMM YYYY')}</p>
             </div>
          </div>
          
          <div className="p-6 sm:p-8 space-y-8">
             <div>
                <h3 className="text-sm font-bold tracking-widest text-slate-400 uppercase mb-3">Problem Summary</h3>
                <p className="text-lg font-semibold text-slate-900 leading-snug">{ncr.problemSummary}</p>
             </div>
             <div>
                <h3 className="text-sm font-bold tracking-widest text-slate-400 uppercase mb-3">Detailed Description</h3>
                <div className="bg-slate-50 p-5 rounded-lg border border-slate-100">
                  <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">{ncr.detailedDescription}</p>
                </div>
             </div>
             
             {/* If we had actual photo arrays, we'd loop them here */}
             {ncr.photos && (
               <div>
                 <h3 className="text-sm font-bold tracking-widest text-slate-400 uppercase mb-3">Attached Photos</h3>
                 <p className="text-xs text-slate-500 italic">Attachments will appear here.</p>
               </div>
             )}
          </div>
        </Card>

        {success ? (
          <Card className="border-emerald-200 bg-emerald-50 shadow-sm rounded-xl p-8 text-center">
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8 text-emerald-500" />
            </div>
            <h2 className="text-xl font-bold text-emerald-800 mb-2">Response Submitted Successfully</h2>
            <p className="text-sm font-medium text-emerald-600">Thank you for submitting your corrective actions. The issuing company has been notified.</p>
          </Card>
        ) : ncr.status === 'CLOSED' ? (
          <Card className="border-slate-200 bg-slate-100 shadow-sm rounded-xl p-8 text-center">
             <h2 className="text-xl font-bold text-slate-800 mb-2">This NCR is Closed</h2>
             <p className="text-sm font-medium text-slate-500">No further action is required.</p>
          </Card>
        ) : (
          <Card className="border-slate-200 shadow-sm rounded-xl overflow-hidden bg-white">
            <div className="bg-slate-50 p-5 border-b border-slate-100">
               <h3 className="text-base font-bold text-slate-800">Your Response</h3>
               <p className="text-xs text-slate-500 font-medium mt-1">Please provide the details of your investigation and corrective measures.</p>
            </div>
            
            <div className="p-6 sm:p-8 space-y-6">
               <div>
                  <label className="text-sm font-bold text-slate-700 mb-2 block">1. Root Cause Analysis <span className="text-rose-500">*</span></label>
                  <p className="text-xs text-slate-500 mb-3">Why did this non-conformance occur?</p>
                  <textarea 
                    value={formData.rootCause} 
                    onChange={e=>setFormData({...formData, rootCause: e.target.value})}
                    rows={4} 
                    className="w-full p-4 text-sm rounded-xl border border-slate-200 shadow-sm outline-none focus:ring-2 focus:ring-[#1a56db] focus:border-transparent text-slate-700 transition-all"
                    placeholder="Enter root cause analysis..."
                  />
               </div>
               
               <div>
                  <label className="text-sm font-bold text-slate-700 mb-2 block">2. Corrective Action <span className="text-rose-500">*</span></label>
                  <p className="text-xs text-slate-500 mb-3">What immediate steps are taken to fix the current issue?</p>
                  <textarea 
                    value={formData.correctiveAction} 
                    onChange={e=>setFormData({...formData, correctiveAction: e.target.value})}
                    rows={4} 
                    className="w-full p-4 text-sm rounded-xl border border-slate-200 shadow-sm outline-none focus:ring-2 focus:ring-[#1a56db] focus:border-transparent text-slate-700 transition-all"
                    placeholder="Enter corrective action..."
                  />
               </div>
               
               <div>
                  <label className="text-sm font-bold text-slate-700 mb-2 block">3. Preventative Action <span className="text-rose-500">*</span></label>
                  <p className="text-xs text-slate-500 mb-3">What systemic changes will prevent this from happening again?</p>
                  <textarea 
                    value={formData.preventativeAction} 
                    onChange={e=>setFormData({...formData, preventativeAction: e.target.value})}
                    rows={4} 
                    className="w-full p-4 text-sm rounded-xl border border-slate-200 shadow-sm outline-none focus:ring-2 focus:ring-[#1a56db] focus:border-transparent text-slate-700 transition-all"
                    placeholder="Enter preventative action..."
                  />
               </div>
               
               <div className="pt-4 border-t border-slate-100 flex justify-end">
                  <Button 
                    onClick={handleSubmit} 
                    disabled={submitting} 
                    className="h-12 px-8 text-base font-bold bg-[#1a56db] hover:bg-blue-700 text-white rounded-xl shadow-md hover:shadow-lg transition-all"
                  >
                    {submitting ? 'Submitting...' : 'Submit Official Response'}
                  </Button>
               </div>
            </div>
          </Card>
        )}
        
      </div>
    </div>
  );
}

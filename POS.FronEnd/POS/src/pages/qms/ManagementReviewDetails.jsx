import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Save, Plus, Trash, Download } from 'lucide-react';
import { apiClient } from '@/api/posApi';
import { toast } from 'sonner';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

export default function ManagementReviewDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [review, setReview] = useState(null);
  const [loading, setLoading] = useState(true);
  const reportRef = useRef(null);

  const handleDownloadPDF = async () => {
    if (!reportRef.current || !review) return;
    const toastId = toast.loading('Generating PDF...');
    try {
      const canvas = await html2canvas(reportRef.current, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      
      const fileName = `Management_Review_${(review.title || 'Meeting').replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
      pdf.save(fileName);
      toast.success('PDF downloaded successfully');
    } catch (error) {
      console.error(error);
      toast.error('Failed to generate PDF');
    } finally {
      toast.dismiss(toastId);
    }
  };

  useEffect(() => {
    fetchReview();
  }, [id]);

  const fetchReview = async () => {
    try {
      const data = await apiClient.qmsManagementReview.getById(id);
      setReview(data);
    } catch (error) {
      toast.error('Failed to load review details');
      navigate('/standardUser/management-review');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      const payload = { ...review };
      if (!payload.date) payload.date = null;
      if (payload.minutes) {
        payload.minutes = payload.minutes.map(m => {
          const min = { ...m };
          if (!min.targetDate) min.targetDate = null;
          return min;
        });
      }
      await apiClient.qmsManagementReview.update(id, payload);
      toast.success('Review saved successfully');
    } catch (error) {
      toast.error('Failed to save review');
    }
  };

  const handleMinuteChange = (minuteId, field, value) => {
    setReview(prev => ({
      ...prev,
      minutes: prev.minutes.map(m => m.id === minuteId ? { ...m, [field]: value } : m)
    }));
  };

  const handleAddMinute = () => {
    setReview(prev => ({
      ...prev,
      minutes: [...prev.minutes, { id: 0, agendaItem: '', discussion: '', actionBy: '', targetDate: '', status: 'Open' }]
    }));
  };

  const handleDeleteMinute = (minuteId) => {
    setReview(prev => ({
      ...prev,
      minutes: prev.minutes.filter(m => m.id !== minuteId)
    }));
  };

  if (loading || !review) return <div className="p-8 text-center text-slate-500">Loading...</div>;

  return (
    <div className="p-6 space-y-6 bg-slate-50 min-h-screen">
      <div ref={reportRef} className="space-y-6 p-4 rounded-xl">
        <div className="flex items-center gap-4">
          <Button data-html2canvas-ignore="true" variant="ghost" size="icon" onClick={() => navigate('/standardUser/management-review')} className="text-slate-500 hover:bg-slate-200">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1">
            <h1 className="font-heading font-black text-2xl text-slate-900">{review.title}</h1>
            <p className="text-slate-500 text-sm">{review.date ? new Date(review.date).toLocaleDateString() : 'Date TBD'} · {review.status}</p>
          </div>
          <div className="flex gap-2" data-html2canvas-ignore="true">
            <Button onClick={handleDownloadPDF} variant="outline" className="h-9 px-4 text-slate-600 bg-white shadow-sm gap-2 text-sm font-semibold">
              <Download className="w-4 h-4" /> Download PDF
            </Button>
            <Button onClick={handleSave} className="bg-emerald-600 hover:bg-emerald-700 text-white">
              <Save className="w-4 h-4 mr-2" /> Save Review
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <Card className="border-0 shadow-sm">
            <CardHeader className="bg-slate-100 py-3 rounded-t-lg">
              <CardTitle className="text-sm font-bold text-slate-700 uppercase tracking-wider">Meeting Details</CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-4 text-sm">
              <div className="space-y-1">
                <label className="text-slate-500 text-xs font-bold uppercase">Objective</label>
                <textarea 
                  className="w-full text-slate-700 min-h-[60px] border-slate-200 rounded p-2 text-sm"
                  value={review.objective}
                  onChange={e => setReview({...review, objective: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-500 text-xs font-bold uppercase">Date</label>
                  <Input type="date" value={review.date?.split('T')[0] || ''} onChange={e => setReview({...review, date: e.target.value})} className="h-8" />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-500 text-xs font-bold uppercase">Time</label>
                  <Input value={review.time} onChange={e => setReview({...review, time: e.target.value})} className="h-8" />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-500 text-xs font-bold uppercase">Chaired By</label>
                  <Input value={review.chairedBy} onChange={e => setReview({...review, chairedBy: e.target.value})} className="h-8" />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-500 text-xs font-bold uppercase">Venue</label>
                  <Input value={review.venue} onChange={e => setReview({...review, venue: e.target.value})} className="h-8" />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-500 text-xs font-bold uppercase">Apologies</label>
                  <Input value={review.apologies} onChange={e => setReview({...review, apologies: e.target.value})} className="h-8" />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-500 text-xs font-bold uppercase">Status</label>
                  <Select value={review.status} onValueChange={v => setReview({...review, status: v})}>
                    <SelectTrigger className="h-8"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Planned">Planned</SelectItem>
                      <SelectItem value="Completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-slate-500 text-xs font-bold uppercase">Members in Attendance</label>
                <textarea 
                  className="w-full text-slate-700 min-h-[60px] border-slate-200 rounded p-2 text-sm"
                  value={review.attendance}
                  onChange={e => setReview({...review, attendance: e.target.value})}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Card className="border-0 shadow-sm">
            <CardHeader className="bg-slate-100 py-3 flex flex-row items-center justify-between rounded-t-lg">
              <CardTitle className="text-sm font-bold text-slate-700 uppercase tracking-wider">Meeting Minutes & Action Items</CardTitle>
              <Button size="sm" variant="ghost" onClick={handleAddMinute} className="h-8 text-blue-600 hover:bg-blue-50" data-html2canvas-ignore="true">
                <Plus className="w-4 h-4 mr-1" /> Add Row
              </Button>
            </CardHeader>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm text-left">
                <thead>
                  <tr className="bg-slate-50 border-b text-slate-500 text-xs uppercase tracking-wider">
                    <th className="p-3 font-semibold w-[25%] border-r">Agenda Item</th>
                    <th className="p-3 font-semibold w-[35%] border-r">Discussion & Decisions</th>
                    <th className="p-3 font-semibold w-[15%] border-r">Action By</th>
                    <th className="p-3 font-semibold w-[12%] border-r">Target Date</th>
                    <th className="p-3 font-semibold w-[10%] border-r">Status</th>
                    <th className="p-2 w-8" data-html2canvas-ignore="true"></th>
                  </tr>
                </thead>
                <tbody>
                  {review.minutes.map((minute, idx) => (
                    <tr key={minute.id || `new-${idx}`} className="border-b bg-white align-top">
                      <td className="p-2 border-r">
                        <textarea 
                          className="w-full min-h-[60px] text-xs resize-y border-0 focus:ring-1 bg-transparent p-1"
                          value={minute.agendaItem}
                          onChange={(e) => handleMinuteChange(minute.id, 'agendaItem', e.target.value)}
                          placeholder="Agenda topic..."
                        />
                      </td>
                      <td className="p-2 border-r">
                        <textarea 
                          className="w-full min-h-[60px] text-xs resize-y border-0 focus:ring-1 bg-transparent p-1"
                          value={minute.discussion}
                          onChange={(e) => handleMinuteChange(minute.id, 'discussion', e.target.value)}
                          placeholder="Record discussion..."
                        />
                      </td>
                      <td className="p-2 border-r">
                        <Input 
                          className="h-8 text-xs border-0 bg-transparent focus-visible:ring-1 px-1" 
                          value={minute.actionBy || ''} 
                          onChange={(e) => handleMinuteChange(minute.id, 'actionBy', e.target.value)} 
                          placeholder="Name..."
                        />
                      </td>
                      <td className="p-2 border-r">
                        <Input 
                          type="date" 
                          className="h-8 text-xs border-0 bg-transparent focus-visible:ring-1 px-1" 
                          value={minute.targetDate?.split('T')[0] || ''} 
                          onChange={(e) => handleMinuteChange(minute.id, 'targetDate', e.target.value)} 
                        />
                      </td>
                      <td className="p-2 border-r">
                        <Select value={minute.status} onValueChange={v => handleMinuteChange(minute.id, 'status', v)}>
                          <SelectTrigger className="h-8 border-0 shadow-none text-xs px-1 bg-transparent focus:ring-1">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Open">Open</SelectItem>
                            <SelectItem value="Closed">Closed</SelectItem>
                          </SelectContent>
                        </Select>
                      </td>
                      <td className="p-2 text-center align-middle" data-html2canvas-ignore="true">
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteMinute(minute.id)} className="h-6 w-6 text-slate-400 hover:text-red-500">
                          <Trash className="w-3.5 h-3.5" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                  {review.minutes.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-500 bg-white">No minutes recorded. Add a row to start.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>
      </div>
    </div>
  );
}

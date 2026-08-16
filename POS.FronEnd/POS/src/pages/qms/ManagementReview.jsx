import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { apiClient } from '@/api/posApi';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

export default function ManagementReview() {
  const [year, setYear] = useState(new Date().getFullYear().toString());
  const [reviews, setReviews] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const navigate = useNavigate();

  // Form State
  const [formData, setFormData] = useState({
    title: 'ISO 9001:2015 Management Review Meeting',
    chairedBy: '',
    apologies: 'None',
    attendance: '',
    date: '',
    time: '',
    venue: '',
    status: 'Planned',
    objective: "The organisation's management review of the quality management system to ensure suitability, adequacy and effectiveness. The review is to include the assessment of opportunities for improvement and any potential changes to the quality management system, including quality policy and quality objectives.",
    agenda: "1) Quality management system documents status.\n2) Quality policy & objectives\n3) External and internal issues\n4) Risks and opportunities\n5) Audit results:\n   a) Internal audits\n   b) External audits\n6) Customer feedback (complaints & satisfaction ratings).\n7) Process performance and product/service conformity.\n8) Non-conformance reports (status of actions required/taken).\n9) Approved suppliers' performance\n10) Adequacy of resources\n11) Recommendations for improvement",
    year: new Date().getFullYear()
  });

  useEffect(() => {
    fetchReviews();
  }, [year]);

  const fetchReviews = async () => {
    try {
      const data = await apiClient.qmsManagementReview.getByYear(year);
      setReviews(data || []);
    } catch (error) {
      toast.error('Failed to load management reviews');
    }
  };

  const handleCreate = async () => {
    if (!formData.title) return toast.error('Meeting title is required');
    try {
      const payload = { ...formData, year: parseInt(year) };
      if (!payload.date) payload.date = null;
      
      const newReviewId = await apiClient.qmsManagementReview.create(payload);
      toast.success('Management review created successfully');
      setIsModalOpen(false);
      navigate(`/standardUser/management-review/${newReviewId}`);
    } catch (error) {
      toast.error('Failed to create review');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this management review?')) return;
    try {
      await apiClient.qmsManagementReview.delete(id);
      fetchReviews();
      toast.success('Review deleted');
    } catch (error) {
      toast.error('Failed to delete review');
    }
  };

  return (
    <div className="p-6 space-y-6 bg-slate-50 min-h-screen">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 mb-1">Management Review</h1>
          <p className="text-slate-500 text-sm">Schedule reviews, record minutes, and track action items.</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} className="bg-blue-600 hover:bg-blue-700 text-white w-full sm:w-auto">
          <Plus className="w-4 h-4 mr-2" /> New Review
        </Button>
      </div>

      <div className="flex items-center gap-2 mb-6">
        <label className="text-sm font-semibold text-slate-700">Year</label>
        <Select value={year} onValueChange={setYear}>
          <SelectTrigger className="w-[120px] bg-white">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {[(parseInt(year) - 1).toString(), year, (parseInt(year) + 1).toString()].map(y => (
              <SelectItem key={y} value={y}>{y}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-3">
        {reviews.map(review => (
          <Card key={review.id} className="border border-slate-200 shadow-sm hover:border-slate-300 transition-colors">
            <CardContent className="p-5 flex justify-between items-center">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-bold text-slate-800 text-lg">{review.title}</span>
                  <span className={`ml-2 text-[10px] font-bold px-2 py-0.5 rounded tracking-wider uppercase ${review.status === 'Completed' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
                    {review.status || 'Planned'}
                  </span>
                </div>
                <div className="text-sm text-slate-500">
                  {review.date ? new Date(review.date).toLocaleDateString() : 'Date TBD'} {review.time && `at ${review.time}`} 
                  {review.chairedBy && ` · Chaired by: ${review.chairedBy}`}
                  {review.venue && ` · Venue: ${review.venue}`}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => navigate(`/standardUser/management-review/${review.id}`)} className="text-blue-600 border-blue-200 hover:bg-blue-50">
                  Open Review
                </Button>
                <Button variant="ghost" size="icon" onClick={() => handleDelete(review.id)} className="text-slate-400 hover:text-red-600">
                  <Trash className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {reviews.length === 0 && (
          <div className="p-8 text-center text-slate-500 bg-white rounded-lg border border-slate-200">
            No management reviews scheduled for this year.
          </div>
        )}
      </div>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">New Management Review</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Meeting Title</label>
              <Input value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Chaired By</label>
                <Input value={formData.chairedBy} onChange={e => setFormData({ ...formData, chairedBy: e.target.value })} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Apologies</label>
                <Input value={formData.apologies} onChange={e => setFormData({ ...formData, apologies: e.target.value })} />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Members in Attendance</label>
              <textarea 
                className="flex min-h-[60px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                placeholder="Name Surname (Role); Name Surname (Role)..."
                value={formData.attendance}
                onChange={e => setFormData({ ...formData, attendance: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Date</label>
                <Input type="date" value={formData.date?.split('T')[0] || ''} onChange={e => setFormData({ ...formData, date: e.target.value })} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Time</label>
                <Input placeholder="e.g. 9:30 AM" value={formData.time} onChange={e => setFormData({ ...formData, time: e.target.value })} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Venue</label>
                <Input value={formData.venue} onChange={e => setFormData({ ...formData, venue: e.target.value })} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Status</label>
                <Select value={formData.status} onValueChange={v => setFormData({ ...formData, status: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Planned">Planned</SelectItem>
                    <SelectItem value="Completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Meeting Objective</label>
              <textarea 
                className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring text-slate-600"
                value={formData.objective}
                onChange={e => setFormData({ ...formData, objective: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Meeting Agenda (one item per line — auto-populates minutes table)</label>
              <textarea 
                className="flex min-h-[200px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring text-slate-600 font-mono"
                value={formData.agenda}
                onChange={e => setFormData({ ...formData, agenda: e.target.value })}
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} className="bg-blue-600 hover:bg-blue-700 text-white">Create Review</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

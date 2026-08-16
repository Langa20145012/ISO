import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { apiClient } from '@/api/posApi';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { CheckCircle2, MessageSquare, HeartHandshake } from 'lucide-react';

export default function PublicSurvey() {
  const { token } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [data, setData] = useState(null);
  
  // Answers state: { questionId: score }
  const [answers, setAnswers] = useState({});
  const [comments, setComments] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchSurvey = async () => {
      try {
        const res = await apiClient.qmsCustomerSatisfaction.getPublicSurvey(token);
        setData(res);
      } catch (err) {
        setError(err.message || 'Survey link is invalid or already submitted.');
      } finally {
        setLoading(false);
      }
    };
    fetchSurvey();
  }, [token]);

  const handleScoreChange = (questionId, score) => {
    setAnswers(prev => ({ ...prev, [questionId]: score }));
  };

  const handleSubmit = async () => {
    const unanswered = data.questions.filter(q => answers[q.id] === undefined);
    if (unanswered.length > 0) {
      toast.error('Please answer all questions before submitting.');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        additionalComments: comments,
        answers: Object.keys(answers).map(qId => ({
          questionId: parseInt(qId),
          score: answers[qId]
        }))
      };
      
      await apiClient.qmsCustomerSatisfaction.submitPublicSurvey(token, payload);
      setSuccess(true);
    } catch (err) {
      toast.error(err.message || 'Failed to submit survey');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0f172a] via-[#1e1b4b] to-[#0f172a] flex items-center justify-center p-4">
        <div className="w-8 h-8 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0f172a] via-[#1e1b4b] to-[#0f172a] flex items-center justify-center p-4">
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-8 rounded-[24px] shadow-2xl max-w-sm w-full text-center">
          <div className="w-16 h-16 bg-rose-500/20 text-rose-400 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </div>
          <h2 className="text-xl font-black text-white mb-2 tracking-tight">Unavailable</h2>
          <p className="text-sm text-indigo-200">{error}</p>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0f172a] via-[#1e1b4b] to-[#0f172a] flex items-center justify-center p-4">
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-10 rounded-[24px] shadow-2xl max-w-sm w-full text-center relative overflow-hidden">
          <div className="absolute -top-16 -left-16 w-48 h-48 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute -bottom-16 -right-16 w-48 h-48 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none"></div>
          
          <div className="relative">
            <div className="w-20 h-20 bg-gradient-to-br from-emerald-400 to-emerald-600 text-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl shadow-emerald-500/30">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h2 className="text-2xl font-black text-white mb-3 tracking-tight">Thank You!</h2>
            <p className="text-sm text-indigo-200 leading-relaxed">Your feedback has been submitted successfully. We deeply appreciate your time!</p>
          </div>
        </div>
      </div>
    );
  }

  const scores = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f172a] via-[#1e1b4b] to-[#0f172a] py-12 px-4 sm:px-6 lg:px-8 font-sans selection:bg-indigo-500/30">
      
      {/* Background decorations */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-500/20 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-fuchsia-500/20 rounded-full blur-[120px]"></div>
      </div>

      <div className="max-w-3xl mx-auto space-y-8 relative">
        
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-indigo-500 to-fuchsia-600 text-white rounded-[16px] shadow-2xl shadow-indigo-500/30 mb-1 transform rotate-3 hover:rotate-0 transition-transform duration-500">
            <HeartHandshake className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-indigo-100 to-indigo-300 tracking-tight mb-2">
              {data.companyName}
            </h1>
            <h2 className="text-sm sm:text-base font-bold text-indigo-300/80 tracking-wide uppercase">
              Customer Satisfaction Survey
            </h2>
          </div>
          <div className="inline-block bg-white/5 backdrop-blur-sm border border-white/10 px-5 py-2 rounded-full mt-2 shadow-lg shadow-black/20">
            <p className="text-sm text-indigo-100">
              Dear <strong className="text-white font-bold">{data.survey.customerName}</strong>, please rate your experience with us.
            </p>
          </div>
        </div>

        {/* Form Container */}
        <div className="bg-white/[0.03] backdrop-blur-2xl border border-white/10 rounded-[24px] shadow-2xl overflow-hidden p-6 sm:p-8 relative">
          
          <div className="flex justify-between items-center text-[11px] font-bold text-indigo-300/50 uppercase tracking-widest mb-8 pb-4 border-b border-white/10">
            <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-rose-500"></div> Poor</span>
            <span className="flex items-center gap-1.5">Excellent <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div></span>
          </div>

          <div className="space-y-10">
            {data.questions.map((q, idx) => (
              <div key={q.id} className="space-y-4 group">
                <p className="font-bold text-white text-sm sm:text-base leading-relaxed flex gap-3">
                  <span className="text-indigo-400 font-black">{idx + 1}.</span> 
                  {q.text}
                </p>
                <div className="flex flex-wrap gap-2">
                  {scores.map(s => {
                    const isSelected = answers[q.id] === s;
                    let colorClass = 'hover:border-indigo-400 hover:bg-indigo-400/10 hover:text-indigo-300';
                    let selectedClass = 'bg-gradient-to-br from-indigo-500 to-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-500/25';
                    
                    if (s >= 80) {
                      selectedClass = 'bg-gradient-to-br from-emerald-400 to-emerald-600 border-emerald-500 text-white shadow-lg shadow-emerald-500/25';
                      colorClass = 'hover:border-emerald-400 hover:bg-emerald-400/10 hover:text-emerald-300';
                    } else if (s <= 40) {
                      selectedClass = 'bg-gradient-to-br from-rose-400 to-rose-600 border-rose-500 text-white shadow-lg shadow-rose-500/25';
                      colorClass = 'hover:border-rose-400 hover:bg-rose-400/10 hover:text-rose-300';
                    }

                    return (
                      <button
                        key={s}
                        onClick={() => handleScoreChange(q.id, s)}
                        className={`h-10 flex-1 min-w-[2.5rem] rounded-xl text-sm font-black transition-all duration-300 border-2
                          ${isSelected 
                            ? `${selectedClass} scale-110 z-10` 
                            : `bg-white/5 border-white/10 text-indigo-200/70 ${colorClass}`
                          }`}
                      >
                        {s}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            <div className="space-y-4 pt-6 border-t border-white/10">
              <p className="font-bold text-white text-base flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-indigo-400" />
                Additional Comments <span className="text-indigo-400/50 font-medium text-[11px] tracking-wide uppercase">(optional)</span>
              </p>
              <Textarea 
                placeholder="Share any specific feedback, suggestions, or concerns..."
                className="min-h-[100px] rounded-xl text-sm p-4 bg-white/5 border-white/10 text-white placeholder:text-indigo-200/30 focus-visible:ring-indigo-500 focus-visible:border-indigo-500 transition-all resize-none shadow-inner"
                value={comments}
                onChange={e => setComments(e.target.value)}
              />
            </div>

            <Button 
              onClick={handleSubmit} 
              disabled={isSubmitting}
              className="w-full h-12 text-base font-black tracking-wide rounded-xl bg-gradient-to-r from-indigo-500 via-purple-500 to-fuchsia-500 hover:from-indigo-600 hover:via-purple-600 hover:to-fuchsia-600 text-white shadow-xl shadow-indigo-500/25 transition-all border-0 hover:scale-[1.02]"
            >
              {isSubmitting ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Submitting Feedback...
                </div>
              ) : (
                'Submit Feedback'
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

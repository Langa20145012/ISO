import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Smile, MessageSquare, Plus, Search, Star, Frown, Copy, Trash, Send, Check, ChevronDown, ChevronUp } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog"
import { apiClient } from '@/api/posApi';
import { toast } from 'sonner';

export default function CustomerSatisfaction() {
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Dashboard state
  const [surveys, setSurveys] = useState([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [expandedSurveyId, setExpandedSurveyId] = useState(null);
  
  // Setup state
  const [questions, setQuestions] = useState([]);
  const [isSavingQuestions, setIsSavingQuestions] = useState(false);

  // Send Modal state
  const [isSendModalOpen, setIsSendModalOpen] = useState(false);
  const [newSurvey, setNewSurvey] = useState({ customerName: '', customerEmail: '' });
  const [isSending, setIsSending] = useState(false);
  const [generatedLink, setGeneratedLink] = useState('');

  useEffect(() => {
    fetchSurveys();
    fetchQuestions();
  }, []);

  const fetchSurveys = async () => {
    setIsLoading(true);
    try {
      const res = await apiClient.qmsCustomerSatisfaction.getSurveys();
      setSurveys(res || []);
    } catch (error) {
      toast.error('Failed to load surveys');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchQuestions = async () => {
    try {
      const res = await apiClient.qmsCustomerSatisfaction.getQuestions();
      setQuestions(res || []);
    } catch (error) {
      toast.error('Failed to load survey questions');
    }
  };

  const handleSendSurvey = async () => {
    if (!newSurvey.customerName || !newSurvey.customerEmail) {
      toast.error('Please enter name and email');
      return;
    }
    
    setIsSending(true);
    try {
      const res = await apiClient.qmsCustomerSatisfaction.createSurvey(newSurvey);
      const link = `${window.location.origin}/survey/${res.token}`;
      setGeneratedLink(link);
      navigator.clipboard.writeText(link);
      toast.success('Survey created! An email has been sent to the customer automatically.');
      fetchSurveys();
      // Optional: keep modal open to show the link, or close it after a delay
    } catch (error) {
      toast.error(error.message || 'Failed to send survey');
    } finally {
      setIsSending(false);
    }
  };

  const handleDeleteSurvey = async (id) => {
    if (!confirm('Are you sure you want to delete this survey?')) return;
    try {
      await apiClient.qmsCustomerSatisfaction.deleteSurvey(id);
      toast.success('Survey deleted');
      fetchSurveys();
    } catch (error) {
      toast.error('Failed to delete survey');
    }
  };

  const handleAddQuestion = () => {
    setQuestions([...questions, { text: '', order: questions.length + 1, isActive: true }]);
  };

  const handleUpdateQuestion = (index, text) => {
    const updated = [...questions];
    updated[index].text = text;
    setQuestions(updated);
  };

  const handleRemoveQuestion = (index) => {
    const updated = [...questions];
    updated.splice(index, 1);
    setQuestions(updated);
  };

  const handleSaveQuestions = async () => {
    setIsSavingQuestions(true);
    try {
      await apiClient.qmsCustomerSatisfaction.updateQuestions(questions);
      toast.success('Survey questions updated successfully');
      fetchQuestions();
    } catch (error) {
      toast.error('Failed to save questions');
    } finally {
      setIsSavingQuestions(false);
    }
  };

  const copyToClipboard = (token) => {
    navigator.clipboard.writeText(`${window.location.origin}/survey/${token}`);
    toast.success('Survey link copied to clipboard');
  };

  const filteredSurveys = surveys.filter(s => 
    s.customerName.toLowerCase().includes(search.toLowerCase()) ||
    s.customerEmail.toLowerCase().includes(search.toLowerCase())
  );

  // Calculate overall rating
  const completedSurveys = surveys.filter(s => s.status === 'Completed');
  const overallAverage = completedSurveys.length > 0 
    ? Math.round(completedSurveys.reduce((acc, curr) => acc + (curr.overallScore || 0), 0) / completedSurveys.length)
    : 0;

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 mb-1">Customer Satisfaction</h1>
          <p className="text-muted-foreground text-sm">Track customer feedback and setup your surveys.</p>
        </div>
        
        <Dialog open={isSendModalOpen} onOpenChange={(open) => {
          setIsSendModalOpen(open);
          if (!open) {
            setGeneratedLink('');
            setNewSurvey({ customerName: '', customerEmail: '' });
          }
        }}>
          <DialogTrigger asChild>
            <Button className="gap-2 bg-blue-600 hover:bg-blue-700 text-white">
              <Send className="w-4 h-4" /> Send Survey
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Send Survey to Customer</DialogTitle>
              <DialogDescription>
                An email will be automatically sent to the customer with their unique survey link.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Customer Name</label>
                <Input 
                  value={newSurvey.customerName} 
                  onChange={e => setNewSurvey({...newSurvey, customerName: e.target.value})} 
                  placeholder="Acme Ltd" 
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Customer Email</label>
                <Input 
                  value={newSurvey.customerEmail} 
                  onChange={e => setNewSurvey({...newSurvey, customerEmail: e.target.value})} 
                  placeholder="contact@acme.com" 
                />
              </div>
            </div>
            <DialogFooter className="flex-col sm:flex-row gap-2 sm:gap-0">
              {generatedLink ? (
                <div className="flex w-full items-start gap-2 text-sm text-emerald-600 bg-emerald-50 p-3 rounded border border-emerald-200 break-all">
                  <Check className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>Sent! Link: {generatedLink}</span>
                </div>
              ) : (
                <Button 
                  onClick={handleSendSurvey} 
                  disabled={isSending || !newSurvey.customerName || !newSurvey.customerEmail}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  <Copy className="w-4 h-4 mr-2" />
                  Create & Automate Email
                </Button>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-[400px]">
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="setup">Setup Survey</TabsTrigger>
        </TabsList>
        
        {/* DASHBOARD TAB */}
        <TabsContent value="dashboard" className="space-y-6 pt-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="md:col-span-1 border shadow-sm">
              <CardHeader>
                <CardTitle className="text-sm font-semibold">Overall Rating</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col items-center justify-center py-6">
                <div className="text-6xl font-black text-emerald-600 mb-4">{overallAverage}%</div>
                <div className="w-full h-3 bg-muted rounded-full overflow-hidden mb-2">
                  <div className="h-full bg-blue-600" style={{ width: `${overallAverage}%` }}></div>
                </div>
                <p className="text-xs text-muted-foreground">{completedSurveys.length} responses</p>
              </CardContent>
            </Card>

            <Card className="md:col-span-2 border shadow-sm flex flex-col">
              <CardHeader>
                <CardTitle className="text-sm font-semibold">By Category</CardTitle>
              </CardHeader>
              <CardContent className="flex-1 flex items-end justify-around gap-2 pt-0 pb-6 px-6">
                {questions.map((q, i) => {
                  // Calculate average for this question
                  let qTotal = 0;
                  let qCount = 0;
                  surveys.forEach(s => {
                    if (s.status === 'Completed' && s.answers) {
                      const ans = s.answers.find(a => a.questionId === q.id);
                      if (ans) {
                        qTotal += ans.score;
                        qCount++;
                      }
                    }
                  });
                  const qAvg = qCount > 0 ? Math.round(qTotal / qCount) : 0;
                  
                  return (
                    <div key={q.id} className="flex flex-col items-center gap-2 w-full max-w-[60px] h-full justify-end">
                      <div className="w-full bg-emerald-600 rounded-t-sm relative group flex items-end" style={{ height: `${Math.max(qAvg, 5)}%`, minHeight: '4px' }}>
                        <div className="opacity-0 group-hover:opacity-100 absolute -top-8 left-1/2 -translate-x-1/2 bg-black text-white text-xs py-1 px-2 rounded whitespace-nowrap transition-opacity pointer-events-none">
                          {qAvg}%
                        </div>
                      </div>
                      <span className="text-xs font-medium text-muted-foreground">Q{i + 1}</span>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </div>

          <Card className="border shadow-sm">
            <CardHeader className="pb-3 border-b flex flex-row justify-between items-center">
              <CardTitle className="font-heading font-bold text-lg">Sent Surveys</CardTitle>
              <div className="relative w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 h-9"
                />
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {filteredSurveys.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground">No surveys found.</div>
              ) : (
                <div className="divide-y">
                  {filteredSurveys.map(survey => (
                    <div key={survey.id} className="flex flex-col hover:bg-muted/10 transition-colors">
                      <div 
                        className={`flex items-center justify-between p-4 ${survey.status === 'Completed' ? 'cursor-pointer' : ''}`}
                        onClick={() => {
                          if (survey.status === 'Completed') {
                            setExpandedSurveyId(expandedSurveyId === survey.id ? null : survey.id);
                          }
                        }}
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                            {survey.status === 'Completed' ? <Smile className="w-5 h-5" /> : <MessageSquare className="w-5 h-5" />}
                          </div>
                          <div>
                            <p className="font-semibold text-sm">{survey.customerName}</p>
                            <p className="text-xs text-muted-foreground">{survey.customerEmail} &middot; Sent {new Date(survey.sentDate).toISOString().split('T')[0]}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          {survey.status === 'Pending' ? (
                            <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider mr-6">Pending</span>
                          ) : (
                            <div className="flex items-center gap-3">
                              <span className="text-sm font-bold text-emerald-600">{survey.overallScore}%</span>
                              {expandedSurveyId === survey.id ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                            </div>
                          )}
                          <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); copyToClipboard(survey.token); }} title="Copy Link">
                            <Copy className="w-4 h-4 text-muted-foreground" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); handleDeleteSurvey(survey.id); }} className="text-red-500 hover:text-red-600 hover:bg-red-50">
                            <Trash className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                      
                      {/* Expanded Content */}
                      {expandedSurveyId === survey.id && survey.status === 'Completed' && (
                        <div className="px-16 pb-6 pt-2 text-sm">
                          <div className="bg-slate-50 border rounded-xl p-6 space-y-4 shadow-inner">
                            <div className="space-y-3">
                              {questions.map((q, idx) => {
                                const answer = survey.answers?.find(a => a.questionId === q.id);
                                return (
                                  <div key={q.id} className="flex justify-between items-center py-2 border-b last:border-0 border-slate-200">
                                    <span className="text-slate-600 font-medium">{idx + 1}. {q.text}</span>
                                    <span className={`font-bold ${answer?.score >= 80 ? 'text-emerald-600' : answer?.score >= 50 ? 'text-amber-500' : 'text-red-500'}`}>
                                      {answer ? `${answer.score}%` : 'N/A'}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                            
                            {survey.additionalComments && (
                              <div className="pt-6 border-t border-slate-200 mt-4">
                                <h4 className="font-semibold text-slate-700 text-xs uppercase tracking-wider mb-2 flex items-center gap-2">
                                  <MessageSquare className="w-3.5 h-3.5" />
                                  Additional Comments
                                </h4>
                                <p className="text-slate-600 italic bg-white p-4 rounded-lg border border-slate-200">"{survey.additionalComments}"</p>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* SETUP TAB */}
        <TabsContent value="setup" className="space-y-6 pt-4">
          <Card className="border shadow-sm max-w-3xl">
            <CardHeader>
              <CardTitle>Survey Questionnaire</CardTitle>
              <CardDescription>Configure the questions that will be sent to your customers. Customers will rate each question from 0 to 100.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {questions.map((q, index) => (
                <div key={index} className="flex gap-2 items-start">
                  <div className="mt-2.5 text-xs font-bold text-muted-foreground w-6 shrink-0">Q{index + 1}</div>
                  <Input 
                    value={q.text}
                    onChange={(e) => handleUpdateQuestion(index, e.target.value)}
                    placeholder="Enter question text..."
                    className="flex-1"
                  />
                  <Button variant="ghost" size="icon" onClick={() => handleRemoveQuestion(index)} className="text-red-500 hover:bg-red-50 shrink-0">
                    <Trash className="w-4 h-4" />
                  </Button>
                </div>
              ))}
              <Button variant="outline" onClick={handleAddQuestion} className="w-full mt-4 border-dashed">
                <Plus className="w-4 h-4 mr-2" /> Add Question
              </Button>
              <div className="flex justify-end pt-4 mt-6 border-t">
                <Button onClick={handleSaveQuestions} disabled={isSavingQuestions} className="bg-blue-600 hover:bg-blue-700 text-white">
                  {isSavingQuestions ? 'Saving...' : 'Save Questionnaire'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

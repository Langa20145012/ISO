import React from 'react';
import { 
  AlertTriangle, 
  CheckCircle2, 
  Wrench, 
  Users, 
  ShieldCheck, 
  Settings, 
  Target, 
  Smile, 
  ChevronRight,
  ClipboardList,
  Database,
  FileCheck
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { apiClient } from '@/api/posApi';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '@/lib/AuthContext';
import IsoManualTemplate from '@/components/qms/IsoManualTemplate';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import moment from 'moment';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';

export default function StandardUserDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isGeneratingPdf, setIsGeneratingPdf] = React.useState(false);

  // Queries
  const { data: ncrs = [] } = useQuery({ queryKey: ['qms-ncrs'], queryFn: () => apiClient.qmsNcr.getNcrs() });
  const { data: profile } = useQuery({ queryKey: ['store-profile'], queryFn: () => apiClient.auth.getStoreProfile(user?.id), enabled: !!user?.id });
  const { data: employees = [] } = useQuery({ queryKey: ['qms-employees'], queryFn: () => apiClient.qmsHr.getEmployees() });
  const { data: policies = [] } = useQuery({ queryKey: ['qms-policies'], queryFn: () => apiClient.qmsCore.getPolicies() });
  const { data: instruments = [] } = useQuery({ queryKey: ['qms-instruments'], queryFn: () => apiClient.qmsCore.getInstruments() });
  const { data: suppliers = [] } = useQuery({ queryKey: ['qms-suppliers'], queryFn: () => apiClient.qmsCore.getSuppliers() });
  const { data: trainingRecords = [] } = useQuery({ queryKey: ['qms-training'], queryFn: () => apiClient.qmsHr.getTrainingRecords() });
  const { data: audits = [] } = useQuery({ queryKey: ['qms-audits'], queryFn: () => apiClient.qmsAudit.getReports() });
  const { data: reviews = [] } = useQuery({ queryKey: ['qms-reviews'], queryFn: () => apiClient.qmsManagementReview.getReviews() });
  const { data: objectives = [] } = useQuery({ queryKey: ['qms-objectives'], queryFn: () => apiClient.qmsCore.getObjectives() });
  const { data: surveys = [] } = useQuery({ queryKey: ['qms-surveys'], queryFn: () => apiClient.qmsCustomerSatisfaction.getSurveys() });
  const { data: risks = [] } = useQuery({ queryKey: ['qms-risks'], queryFn: () => apiClient.qmsCore.getRisks() });
  const { data: opportunities = [] } = useQuery({ queryKey: ['qms-opportunities'], queryFn: () => apiClient.qmsCore.getOpportunities() });
  const { data: parties = [] } = useQuery({ queryKey: ['qms-parties'], queryFn: () => apiClient.qmsCore.getInterestedParties() });
  const { data: documentProcedures = [] } = useQuery({ queryKey: ['qms-document-procedures'], queryFn: () => apiClient.entities?.DocumentControl?.list(user?.id) || [] });
  const { data: qmsDocuments = [] } = useQuery({ queryKey: ['qms-documents'], queryFn: () => apiClient.entities?.QmsDocument?.list(user?.id) || [] });

  // NCR Calculations
  const openNcrs = ncrs.filter(n => n.status?.toLowerCase() !== 'closed');
  const closestNcr = [...openNcrs].sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))[0];
  const ncrDaysLeft = closestNcr ? moment(closestNcr.dueDate).diff(moment(), 'days') : null;

  // Calibration Calculations
  const dueInstruments = instruments.filter(i => {
    if (!i.nextCalibrationDate) return false;
    return moment(i.nextCalibrationDate).diff(moment(), 'days') <= 30;
  });
  const closestInstrument = [...dueInstruments].sort((a, b) => new Date(a.nextCalibrationDate) - new Date(b.nextCalibrationDate))[0];
  const instDaysLeft = closestInstrument ? moment(closestInstrument.nextCalibrationDate).diff(moment(), 'days') : null;

  // HR Calculations
  const expiringCerts = trainingRecords.filter(t => {
    if (!t.expiryDate) return false;
    const days = moment(t.expiryDate).diff(moment(), 'days');
    return days >= 0 && days <= 90;
  });

  // Audit Calculations
  const thisYear = new Date().getFullYear();
  const auditsThisYear = audits.filter(a => new Date(a.date).getFullYear() === thisYear);
  const completedAudits = auditsThisYear.filter(a => a.status?.toLowerCase() === 'completed' || a.status?.toLowerCase() === 'closed');
  const upcomingAuditsThisMonth = audits.filter(a => {
    const d = moment(a.date);
    return d.isSame(moment(), 'month') && a.status?.toLowerCase() !== 'completed' && a.status?.toLowerCase() !== 'closed';
  });

  // Review Calculations
  const upcomingReviews = reviews.filter(r => moment(r.scheduledDate).isAfter(moment()));

  // Objectives Calculations
  const onTrackObjectives = objectives.filter(o => o.status === 'On Track' || o.status === 'Achieved');

  // Survey Calculations
  const surveyScore = surveys.length > 0 
    ? Math.round(surveys.reduce((sum, s) => sum + (s.score || 0), 0) / surveys.length) 
    : 0;

  // To-Do List aggregation
  const todos = [
    ...openNcrs.map(n => ({ id: `ncr-${n.id}`, type: 'NCR', text: `NCR ${n.ncrNumber} due in ${moment(n.dueDate).diff(moment(), 'days')} days`, link: `/standardUser/ncr-management/${n.id}` })),
    ...dueInstruments.map(i => ({ id: `inst-${i.id}`, type: 'Calibration', text: `${i.instrumentName} due for calibration`, link: '/standardUser/calibration' })),
    ...expiringCerts.map(t => ({ id: `hr-${t.id}`, type: 'HR', text: `${t.employeeName}'s certificate expiring soon`, link: '/standardUser/hr-management' }))
  ].slice(0, 5); // top 5

  const registryData = [
    { name: 'Documents', count: documentProcedures.length + qmsDocuments.length, color: '#ec4899' },
    { name: 'Policies', count: policies.length, color: '#3b82f6' },
    { name: 'Objectives', count: objectives.length, color: '#0ea5e9' },
    { name: 'Parties', count: parties.length, color: '#06b6d4' },
    { name: 'Risks & Opps', count: risks.length + opportunities.length, color: '#14b8a6' },
    { name: 'Instruments', count: instruments.length, color: '#f97316' },
    { name: 'Suppliers', count: suppliers.length, color: '#10b981' },
    { name: 'Employees & Training', count: employees.length + trainingRecords.length, color: '#a855f7' },
    { name: 'Audits', count: audits.length, color: '#6366f1' },
    { name: 'Reviews', count: reviews.length, color: '#f59e0b' },
    { name: 'Surveys', count: surveys.length, color: '#22c55e' },
    { name: 'NCRs', count: ncrs.length, color: '#ef4444' }
  ];

  const generatePDF = async () => {
    setIsGeneratingPdf(true);
    try {
      if (document.fonts) {
        await document.fonts.ready;
      }
      await new Promise(resolve => setTimeout(resolve, 600));
      
      const elements = document.querySelectorAll('.pdf-page');
      if (elements.length === 0) {
        alert('Could not find PDF template pages. Please try again.');
        return;
      }
      
      const pdf = new jsPDF('p', 'pt', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      for (let i = 0; i < elements.length; i++) {
        const pageEl = elements[i];
        
        const canvas = await html2canvas(pageEl, {
          scale: 2,
          useCORS: true,
          allowTaint: false,
          backgroundColor: '#ffffff',
          logging: false
        });
        
        const imgData = canvas.toDataURL('image/png');
        
        if (i > 0) {
          pdf.addPage();
        }
        
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      }
      
      pdf.save(`${profile?.shopName || 'Company'}-ISO-9001-Quality-Manual.pdf`);
    } catch (err) {
      console.error('PDF Generation Error:', err);
      alert('Failed to generate PDF manual. Please try again.');
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto pb-12 relative overflow-hidden">
        {/* Hidden template for PDF generator */}
        <div style={{ position: 'absolute', left: '-9999px', top: 0 }}>
          <IsoManualTemplate profile={profile} employees={employees} policies={policies} objectives={objectives} />
        </div>

        {/* Header */}
        <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 mb-1">Dashboard</h1>
          <button 
            onClick={generatePDF} 
            disabled={isGeneratingPdf}
            className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-5 py-2.5 rounded-xl font-bold shadow-md hover:shadow-lg transition-all disabled:opacity-50"
          >
            {isGeneratingPdf ? (
              <span className="flex items-center gap-2"><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/> Generating...</span>
            ) : (
              <span className="flex items-center gap-2"><ShieldCheck className="w-5 h-5"/> Generate ISO Document</span>
            )}
          </button>
        </div>

      {/* Captured QMS Registry & Analytics Card */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ duration: 0.5 }}
        className="mb-8"
      >
        <Card className="border-slate-200 shadow-sm overflow-hidden bg-white relative">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600" />
          <CardContent className="p-6">
            <div className="flex flex-col lg:flex-row gap-8 items-stretch">
              
              {/* Left Column: Summary and Stats */}
              <div className="flex-1 flex flex-col justify-between space-y-6">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <div className="p-1.5 bg-blue-50 rounded-lg text-blue-600">
                      <Database className="w-5 h-5" />
                    </div>
                    <h2 className="font-semibold text-slate-800 text-lg">Captured QMS Registry Summary</h2>
                  </div>
                  <p className="text-slate-500 text-xs sm:text-sm">
                    Live overview of the document control system and compliance records currently stored and maintained under your company profile.
                  </p>
                </div>

                {/* KPI Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50/50 border border-blue-100/50 flex flex-col justify-between">
                    <span className="text-slate-500 text-xs font-semibold">Total Captured</span>
                    <span className="text-3xl font-extrabold text-slate-800 mt-2">
                      {documentProcedures.length + qmsDocuments.length + policies.length + objectives.length + parties.length + risks.length + opportunities.length + instruments.length + suppliers.length + employees.length + trainingRecords.length + audits.length + reviews.length + surveys.length + ncrs.length}
                    </span>
                  </div>
                  <div className="p-4 rounded-2xl bg-gradient-to-br from-teal-50 to-emerald-50/50 border border-teal-100/50 flex flex-col justify-between">
                    <span className="text-slate-500 text-xs font-semibold">Operational Assets</span>
                    <span className="text-3xl font-extrabold text-slate-800 mt-2">
                      {instruments.length + suppliers.length + employees.length}
                    </span>
                  </div>
                  <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-50 to-purple-50/50 border border-indigo-100/50 flex flex-col justify-between col-span-2 sm:col-span-1">
                    <span className="text-slate-500 text-xs font-semibold">Audits & NCRs</span>
                    <span className="text-3xl font-extrabold text-slate-800 mt-2">
                      {audits.length + ncrs.length}
                    </span>
                  </div>
                </div>

                {/* Progress bar visual distribution */}
                <div className="space-y-3 pt-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-600 font-semibold flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block" />
                      Compliance Coverage
                    </span>
                    <span className="text-slate-800 font-bold">
                      {Math.min(100, Math.round(((policies.length > 0 ? 15 : 0) + (objectives.length > 0 ? 15 : 0) + (employees.length > 0 ? 15 : 0) + (audits.length > 0 ? 20 : 0) + (ncrs.length === 0 ? 15 : 15) + (reviews.length > 0 ? 20 : 0))))}%
                    </span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 transition-all duration-1000"
                      style={{ 
                        width: `${Math.min(100, Math.round(((policies.length > 0 ? 15 : 0) + (objectives.length > 0 ? 15 : 0) + (employees.length > 0 ? 15 : 0) + (audits.length > 0 ? 20 : 0) + (ncrs.length === 0 ? 15 : 15) + (reviews.length > 0 ? 20 : 0))))}%` 
                      }} 
                    />
                  </div>
                </div>
              </div>

              {/* Middle/Right Column: Bar Chart */}
              <div className="flex-1 min-h-[260px] flex flex-col justify-between">
                <div className="mb-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Captured Register Entries</h3>
                </div>
                <div className="flex-1 w-full min-h-[220px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={registryData}
                      layout="vertical"
                      margin={{ top: 5, right: 15, left: 10, bottom: 5 }}
                    >
                      <XAxis type="number" hide />
                      <YAxis 
                        dataKey="name" 
                        type="category" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: '#64748b', fontSize: 11, fontWeight: 500 }}
                        width={120}
                      />
                      <Tooltip
                        cursor={{ fill: '#f8fafc' }}
                        contentStyle={{ 
                          backgroundColor: '#1e293b', 
                          border: 'none', 
                          borderRadius: '8px',
                          color: '#f8fafc',
                          fontSize: '12px',
                          boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                        }}
                      />
                      <Bar 
                        dataKey="count" 
                        radius={[0, 4, 4, 0]}
                        barSize={12}
                      >
                        {registryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* To-Do List */}
      <Card className="mb-8 border-slate-200 shadow-sm">
        <CardContent className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <ClipboardList className="w-5 h-5 text-blue-600" />
            <h2 className="font-semibold text-slate-800 text-lg">Your To-Do List</h2>
            <span className="ml-auto text-sm text-slate-500">{todos.length} pending items</span>
          </div>
          {todos.length === 0 ? (
            <p className="text-sm text-slate-500">You're all caught up!</p>
          ) : (
            <div className="space-y-3">
              {todos.map(todo => (
                <div key={todo.id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 border border-transparent hover:border-slate-100 transition-colors cursor-pointer" onClick={() => navigate(todo.link)}>
                  <div className="w-4 h-4 rounded-sm border border-slate-300" />
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">{todo.type}</span>
                  <p className="text-sm text-slate-700">{todo.text}</p>
                  <ChevronRight className="w-4 h-4 text-slate-400 ml-auto" />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <h3 className="text-xs font-bold tracking-widest text-slate-400 uppercase mb-4">Live Module Summaries</h3>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

        {/* Document Control */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <Card className="h-full border-slate-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer relative overflow-hidden group" onClick={() => navigate('/standardUser/document-control')}>
            <div className="absolute top-0 left-0 w-1 h-full bg-pink-500 opacity-80" />
            <CardContent className="p-6 h-full flex flex-col justify-between">
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-2">
                  <FileCheck className="w-5 h-5 text-pink-500" />
                  <span className="font-semibold text-slate-800">Document Control</span>
                </div>
                <span className="text-sm font-medium text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity flex items-center">View <ChevronRight className="w-4 h-4" /></span>
              </div>
              <div className="flex items-center justify-between mt-auto">
                <div>
                  <p className="text-sm text-slate-700 mb-1"><span className="font-bold text-slate-900">{documentProcedures.length}</span> Procedures</p>
                  <p className="text-sm text-slate-700"><span className="font-bold text-slate-900">{qmsDocuments.length}</span> Uploaded Docs</p>
                </div>
                <div className="w-16 h-16">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={[
                        { value: documentProcedures.length || 1 },
                        { value: qmsDocuments.length || 1 }
                      ]} innerRadius={20} outerRadius={30} dataKey="value" stroke="none">
                        <Cell fill="#ec4899" />
                        <Cell fill="#fbcfe8" />
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
        
        {/* NCR Management */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="h-full border-slate-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer relative overflow-hidden group" onClick={() => navigate('/standardUser/ncr-management')}>
            <div className="absolute top-0 left-0 w-1 h-full bg-red-500 opacity-80" />
            <CardContent className="p-6 h-full flex flex-col justify-between">
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-red-500" />
                  <span className="font-semibold text-slate-800">NCR Management</span>
                </div>
                <span className="text-sm font-medium text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity flex items-center">View <ChevronRight className="w-4 h-4" /></span>
              </div>
              <div className="flex items-center justify-between mt-auto">
                <div>
                  <div className="flex items-baseline gap-2 mb-2">
                    <span className="text-4xl font-bold text-slate-800">{openNcrs.length}</span>
                    <span className="text-sm font-medium text-slate-500">Open NCRs</span>
                  </div>
                  {closestNcr ? (
                    <p className="text-sm text-slate-600 flex items-center gap-1.5">
                      Next: <span className={ncrDaysLeft < 0 ? 'text-red-500 font-semibold' : 'font-semibold'}>{Math.abs(ncrDaysLeft)}d {ncrDaysLeft < 0 ? 'overdue' : ''}</span>
                    </p>
                  ) : (
                    <p className="text-sm text-slate-500">No open NCRs.</p>
                  )}
                </div>
                <div className="w-16 h-16">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={[
                        { value: ncrs.filter(n => n.status?.toLowerCase() === 'closed').length },
                        { value: openNcrs.length }
                      ]} innerRadius={20} outerRadius={30} dataKey="value" stroke="none">
                        <Cell fill="#10b981" />
                        <Cell fill="#ef4444" />
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Calibration Control */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <Card className="h-full border-slate-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer relative overflow-hidden group" onClick={() => navigate('/standardUser/calibration')}>
            <div className="absolute top-0 left-0 w-1 h-full bg-orange-500 opacity-80" />
            <CardContent className="p-6 h-full flex flex-col justify-between">
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-2">
                  <Wrench className="w-5 h-5 text-orange-500" />
                  <span className="font-semibold text-slate-800">Calibration Control</span>
                </div>
                <span className="text-sm font-medium text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity flex items-center">View <ChevronRight className="w-4 h-4" /></span>
              </div>
              <div className="flex items-center justify-between mt-auto">
                <div>
                  {dueInstruments.length > 0 ? (
                    <>
                      <p className="text-sm font-semibold text-orange-600 mb-1">{dueInstruments.length} instrument{dueInstruments.length > 1 ? 's' : ''} due</p>
                      <div className="text-sm text-slate-700">
                        <span>Next: {closestInstrument?.instrumentName}</span>
                      </div>
                    </>
                  ) : (
                    <div className="flex items-center gap-2 text-emerald-600">
                      <CheckCircle2 className="w-5 h-5" />
                      <span className="text-sm font-medium">All calibrated</span>
                    </div>
                  )}
                </div>
                <div className="w-16 h-16">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={[
                        { value: Math.max(instruments.length - dueInstruments.length, 0) },
                        { value: dueInstruments.length }
                      ]} innerRadius={20} outerRadius={30} dataKey="value" stroke="none">
                        <Cell fill="#10b981" />
                        <Cell fill="#f97316" />
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Supplier Management */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="h-full border-slate-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer relative overflow-hidden group" onClick={() => navigate('/standardUser/supplier-management')}>
             <div className="absolute top-0 left-0 w-1 h-full bg-teal-500 opacity-80" />
             <CardContent className="p-6 h-full flex flex-col justify-between">
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-teal-500" />
                  <span className="font-semibold text-slate-800">Supplier Management</span>
                </div>
                <span className="text-sm font-medium text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity flex items-center">View <ChevronRight className="w-4 h-4" /></span>
              </div>
              <div className="flex items-center justify-between mt-auto">
                <div>
                  <p className="text-4xl font-bold text-slate-800 mb-1">{suppliers.length}</p>
                  <p className="text-sm font-medium text-slate-500">Approved Suppliers</p>
                </div>
                <div className="w-16 h-16">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={[{name: 'A', val: 40}, {name: 'B', val: 30}, {name: 'C', val: 20}]}>
                      <Bar dataKey="val" fill="#14b8a6" radius={[2, 2, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
             </CardContent>
          </Card>
        </motion.div>

        {/* HR Management */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
          <Card className="h-full border-slate-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer relative overflow-hidden group" onClick={() => navigate('/standardUser/hr-management')}>
             <div className="absolute top-0 left-0 w-1 h-full bg-purple-500 opacity-80" />
             <CardContent className="p-6 h-full flex flex-col justify-between">
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-purple-500" />
                  <span className="font-semibold text-slate-800">HR Management</span>
                </div>
                <span className="text-sm font-medium text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity flex items-center">View <ChevronRight className="w-4 h-4" /></span>
              </div>
              <div className="flex items-center justify-between mt-auto">
                <div>
                  {expiringCerts.length > 0 ? (
                    <p className="text-sm font-semibold text-purple-600 mb-1">{expiringCerts.length} certs expiring</p>
                  ) : (
                    <div className="flex items-center gap-2 text-emerald-600 mb-1">
                      <CheckCircle2 className="w-5 h-5" />
                      <span className="text-sm font-medium">All certs valid</span>
                    </div>
                  )}
                  <p className="text-xs text-slate-500">{employees.length} Active Employees</p>
                </div>
                <div className="w-16 h-16">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={[
                        { value: Math.max(trainingRecords.length - expiringCerts.length, 0) },
                        { value: expiringCerts.length }
                      ]} innerRadius={20} outerRadius={30} dataKey="value" stroke="none">
                        <Cell fill="#a855f7" />
                        <Cell fill="#e9d5ff" />
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
             </CardContent>
          </Card>
        </motion.div>

        {/* Audit Management */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="h-full border-slate-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer relative overflow-hidden group" onClick={() => navigate('/standardUser/audit-management')}>
             <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500 opacity-80" />
             <CardContent className="p-6 h-full flex flex-col justify-between">
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-2">
                  <ClipboardList className="w-5 h-5 text-indigo-500" />
                  <span className="font-semibold text-slate-800">Audit Management</span>
                </div>
                <span className="text-sm font-medium text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity flex items-center">View <ChevronRight className="w-4 h-4" /></span>
              </div>
              <div className="flex items-center justify-between mt-auto">
                <div>
                  <p className="text-sm text-slate-700 mb-3"><span className="font-bold">{completedAudits.length}</span> of {auditsThisYear.length || 1} audits completed this year</p>
                  <p className="text-[10px] font-bold tracking-widest text-indigo-500 uppercase mb-1">Scheduled this month</p>
                  {upcomingAuditsThisMonth.length > 0 ? (
                    <ul className="text-sm text-slate-600 list-disc list-inside">
                      {upcomingAuditsThisMonth.slice(0, 2).map(a => <li key={a.id}>{a.processName || 'Audit'}</li>)}
                      {upcomingAuditsThisMonth.length > 2 && <li>+{upcomingAuditsThisMonth.length - 2} more</li>}
                    </ul>
                  ) : (
                    <p className="text-sm text-slate-500">None scheduled</p>
                  )}
                </div>
                
                {/* Mini chart */}
                <div className="w-16 h-16">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={[{ value: completedAudits.length || 0 }, { value: Math.max((auditsThisYear.length || 1) - completedAudits.length, 0) }]} innerRadius={20} outerRadius={30} dataKey="value" stroke="none">
                        <Cell fill="#6366f1" />
                        <Cell fill="#e2e8f0" />
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
             </CardContent>
          </Card>
        </motion.div>

        {/* Management Review */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
          <Card className="h-full border-slate-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer relative overflow-hidden group" onClick={() => navigate('/standardUser/management-review')}>
             <div className="absolute top-0 left-0 w-1 h-full bg-yellow-500 opacity-80" />
             <CardContent className="p-6 h-full flex flex-col justify-between">
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-2">
                  <Settings className="w-5 h-5 text-yellow-500" />
                  <span className="font-semibold text-slate-800">Management Review</span>
                </div>
                <span className="text-sm font-medium text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity flex items-center">View <ChevronRight className="w-4 h-4" /></span>
              </div>
              <div className="mt-auto">
                {upcomingReviews.length > 0 ? (
                  <>
                    <p className="text-sm text-slate-600">Upcoming review planned for:</p>
                    <p className="text-sm font-semibold text-slate-800 mt-1">{moment(upcomingReviews[0].scheduledDate).format('DD MMM YYYY')}</p>
                  </>
                ) : (
                  <p className="text-sm text-slate-500">No upcoming management reviews planned.</p>
                )}
              </div>
             </CardContent>
          </Card>
        </motion.div>

        {/* Objectives & Targets */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card className="h-full border-slate-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer relative overflow-hidden group" onClick={() => navigate('/standardUser/policy-objectives')}>
             <div className="absolute top-0 left-0 w-1 h-full bg-blue-500 opacity-80" />
             <CardContent className="p-6 h-full flex flex-col justify-between">
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-2">
                  <Target className="w-5 h-5 text-blue-500" />
                  <span className="font-semibold text-slate-800">Objectives & Targets</span>
                </div>
                <span className="text-sm font-medium text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity flex items-center">View <ChevronRight className="w-4 h-4" /></span>
              </div>
              <div className="space-y-2 mt-auto">
                {objectives.slice(0, 4).map(obj => (
                  <div key={obj.id} className="flex justify-between items-center">
                    <p className="text-sm text-slate-700 truncate pr-4">{obj.objectiveName || obj.description}</p>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap ${obj.status === 'On Track' ? 'bg-blue-50 text-blue-600' : 'bg-slate-100 text-slate-600'}`}>
                      {obj.status || 'Draft'}
                    </span>
                  </div>
                ))}
                {objectives.length > 4 && <p className="text-xs text-slate-400 mt-2">+{objectives.length - 4} more</p>}
                {objectives.length === 0 && <p className="text-sm text-slate-500">No objectives defined yet.</p>}
              </div>
             </CardContent>
          </Card>
        </motion.div>

        {/* Customer Satisfaction */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
          <Card className="h-full border-slate-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer relative overflow-hidden group" onClick={() => navigate('/standardUser/customer-satisfaction')}>
             <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500 opacity-80" />
             <CardContent className="p-6 h-full flex flex-col justify-between">
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-2">
                  <Smile className="w-5 h-5 text-emerald-500" />
                  <span className="font-semibold text-slate-800">Customer Satisfaction</span>
                </div>
                <span className="text-sm font-medium text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity flex items-center">View <ChevronRight className="w-4 h-4" /></span>
              </div>
              <div className="flex items-center justify-between mt-auto">
                <div>
                  <p className="text-sm font-medium text-slate-700">Overall Score</p>
                  <p className="text-xs text-slate-500 mt-0.5">{surveys.length} survey responses</p>
                </div>
                <div className="relative w-20 h-20 flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie 
                        data={[{value: surveyScore}, {value: 100 - surveyScore}]} 
                        startAngle={180} 
                        endAngle={0} 
                        innerRadius={25} 
                        outerRadius={35} 
                        dataKey="value" 
                        stroke="none"
                      >
                        <Cell fill="#10b981" />
                        <Cell fill="#e2e8f0" />
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <span className="absolute bottom-4 font-bold text-emerald-600 text-lg">{surveyScore}%</span>
                </div>
              </div>
             </CardContent>
          </Card>
        </motion.div>

      </div>
    </div>
  );
}
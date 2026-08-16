import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Trash, ExternalLink, Search, Edit2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiClient } from '@/api/posApi';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

export default function AuditManagement() {
  const [year, setYear] = useState(new Date().getFullYear());
  const [processes, setProcesses] = useState([]);
  const [newProcessName, setNewProcessName] = useState('');
  const [activeTab, setActiveTab] = useState('matrix');
  const [reports, setReports] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [reportsYear, setReportsYear] = useState(new Date().getFullYear().toString());
  const navigate = useNavigate();

  // Dialog State
  const [isCellModalOpen, setIsCellModalOpen] = useState(false);
  const [selectedCell, setSelectedCell] = useState(null); // { processId, month, status, auditor, reportId, processName }

  useEffect(() => {
    fetchMatrix();
  }, [year]);

  const fetchMatrix = async () => {
    try {
      const data = await apiClient.qmsAudit.getMatrix(year);
      setProcesses(data || []);
    } catch (error) {
      toast.error('Failed to load matrix');
    }
  };

  useEffect(() => {
    if (activeTab === 'reports') {
      fetchReports();
    }
  }, [activeTab]);

  const fetchReports = async () => {
    try {
      const data = await apiClient.qmsAudit.getReports();
      setReports(data || []);
    } catch (error) {
      toast.error('Failed to load reports');
    }
  };

  const handleAddProcess = async () => {
    if (!newProcessName) return;
    try {
      await apiClient.qmsAudit.addProcess({ processName: newProcessName, year });
      setNewProcessName('');
      fetchMatrix();
      toast.success('Process added');
    } catch (error) {
      toast.error('Failed to add process');
    }
  };

  const handleDeleteProcess = async (id) => {
    if (!confirm('Are you sure you want to remove this process from the matrix?')) return;
    try {
      await apiClient.qmsAudit.deleteProcess(id);
      fetchMatrix();
      toast.success('Process removed');
    } catch (error) {
      toast.error('Failed to remove process');
    }
  };

  const openCellModal = (process, monthIndex) => {
    const monthNumber = monthIndex + 1;
    const schedule = process.schedules?.find(s => s.month === monthNumber) || {};
    setSelectedCell({
      processId: process.id,
      month: monthNumber,
      status: schedule.status || 'Clear',
      auditor: schedule.auditor || '',
      reportId: schedule.reportId,
      processName: process.processName,
      scheduleId: schedule.id
    });
    setIsCellModalOpen(true);
  };

  const handleSaveCell = async () => {
    try {
      await apiClient.qmsAudit.updateSchedule({
        processId: selectedCell.processId,
        month: selectedCell.month,
        status: selectedCell.status,
        auditor: selectedCell.auditor,
        reportId: selectedCell.reportId
      });
      fetchMatrix();
      setIsCellModalOpen(false);
      toast.success('Cell updated');
    } catch (error) {
      toast.error('Failed to save cell');
    }
  };

  const handleOpenReport = async () => {
    try {
      if (selectedCell.reportId) {
        navigate(`/standardUser/audit-reports/${selectedCell.reportId}`);
        return;
      }
      // Need to create report from schedule first
      // But schedule must exist. So we ensure we save the schedule first.
      const savedSchedule = await apiClient.qmsAudit.updateSchedule({
        processId: selectedCell.processId,
        month: selectedCell.month,
        status: selectedCell.status === 'Clear' ? 'Planned' : selectedCell.status, // Ensure it's not clear if creating a report
        auditor: selectedCell.auditor
      });
      
      const newReport = await apiClient.qmsAudit.createReportFromSchedule(savedSchedule.id);
      navigate(`/standardUser/audit-reports/${newReport.id}`);
    } catch (error) {
      toast.error(error.message || 'Failed to open report');
    }
  };

  const getCellStatusRender = (schedule) => {
    if (!schedule || !schedule.status || schedule.status === 'Clear') return null;
    
    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();
    
    let display = schedule.status.charAt(0).toUpperCase(); // P, C, R
    let bgColor = 'bg-slate-200 text-slate-700'; // Default Planned

    if (schedule.status === 'Completed') {
      display = 'C';
      bgColor = 'bg-emerald-500 text-white';
    } else if (schedule.status === 'Rescheduled') {
      display = 'R';
      bgColor = 'bg-blue-500 text-white';
    } else if (schedule.status === 'Planned') {
      display = 'X';
      if (year < currentYear || (year === currentYear && schedule.month < currentMonth)) {
        bgColor = 'bg-red-500 text-white'; // Overdue
      } else if (year === currentYear && schedule.month === currentMonth) {
        bgColor = 'bg-amber-400 text-white'; // Due This Month
      } else {
        bgColor = 'bg-slate-300 text-slate-700'; // Planned future
      }
    }

    return (
      <div className="flex flex-col items-center justify-center">
        <div className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold ${bgColor}`}>
          {display}
        </div>
        {schedule.auditor && <span className="text-[9px] text-muted-foreground mt-1 truncate w-12 text-center" title={schedule.auditor}>{schedule.auditor}</span>}
      </div>
    );
  };

  const calculateRowScore = (process) => {
    const hasCompleted = process.schedules?.some(s => s.status === 'Completed');
    if (!hasCompleted) return null;
    
    const findings = [];
    process.schedules?.forEach(s => {
      if (s.status === 'Completed' && s.findings) {
        findings.push(...s.findings);
      }
    });
    
    const ncrs = findings.filter(f => f.type === 'Non-conformance').length;
    const ofis = findings.filter(f => f.type === 'OFI').length;
    
    return Math.max(0, 100 - (ncrs * 10) - (ofis * 5));
  };

  const calculateOverallScore = () => {
    const completedProcesses = processes.filter(p => p.schedules?.some(s => s.status === 'Completed'));
    if (completedProcesses.length === 0) return '—';
    
    let totalScoreSum = 0;
    completedProcesses.forEach(p => {
      totalScoreSum += calculateRowScore(p);
    });
    
    return `${Math.round(totalScoreSum / completedProcesses.length)}%`;
  };
  const overallScoreVal = calculateOverallScore();
  const overallScoreNumeric = parseInt(overallScoreVal);
  const overallScoreColor = isNaN(overallScoreNumeric) 
    ? 'text-slate-700 bg-slate-100' 
    : (overallScoreNumeric >= 80 ? 'text-emerald-700 bg-emerald-100' : 'text-red-700 bg-red-100');

  return (
    <div className="p-6 space-y-6 bg-slate-50 min-h-screen">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 mb-1">Audit Management</h1>
          <p className="text-slate-500 text-sm">Audit matrix, report repository, and fillable templates.</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="bg-transparent border-b w-full justify-start rounded-none p-0 h-auto">
          <TabsTrigger value="matrix" className="data-[state=active]:border-b-2 data-[state=active]:border-blue-600 rounded-none px-4 py-2 font-medium">Audit Matrix</TabsTrigger>
          <TabsTrigger value="reports" className="data-[state=active]:border-b-2 data-[state=active]:border-blue-600 rounded-none px-4 py-2 font-medium">Audit Reports</TabsTrigger>
        </TabsList>
        
        {/* MATRIX TAB */}
        <TabsContent value="matrix" className="pt-6 space-y-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <label className="text-sm font-semibold text-slate-700">Year</label>
                <Select value={year.toString()} onValueChange={v => setYear(parseInt(v))}>
                  <SelectTrigger className="w-[100px] bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[year - 1, year, year + 1].map(y => (
                      <SelectItem key={y} value={y.toString()}>{y}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <span className="text-slate-500">Overall Score:</span>
                <span className={`font-bold px-2 py-1 rounded ${overallScoreColor}`}>{overallScoreVal}</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Input 
                placeholder="Add process..." 
                value={newProcessName} 
                onChange={e => setNewProcessName(e.target.value)}
                className="bg-white w-[200px]"
              />
              <Button onClick={handleAddProcess} className="bg-blue-600 hover:bg-blue-700 text-white">
                <Plus className="w-4 h-4 mr-1" /> Add
              </Button>
            </div>
          </div>

          <Card className="border-0 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm text-left">
                <thead>
                  <tr className="bg-slate-100 border-b text-slate-600 text-xs uppercase tracking-wider">
                    <th className="p-4 font-semibold w-64 border-r">Processes / Activities</th>
                    {MONTHS.map(m => <th key={m} className="p-4 font-semibold text-center w-14 border-r">{m}</th>)}
                    <th className="p-4 font-semibold text-center w-16 border-r">NCRs<br/><span className="text-[10px] text-slate-400 font-normal">-10%</span></th>
                    <th className="p-4 font-semibold text-center w-16 border-r">OFIs<br/><span className="text-[10px] text-slate-400 font-normal">-5%</span></th>
                    <th className="p-4 font-semibold text-center w-24 border-r">Total Score<br/><span className="text-[10px] text-slate-400 font-normal">(%)</span></th>
                    <th className="p-4 w-12"></th>
                  </tr>
                </thead>
                <tbody>
                  {processes.length === 0 ? (
                    <tr>
                      <td colSpan={17} className="p-8 text-center text-slate-500 bg-white">No processes found for this year. Add one above.</td>
                    </tr>
                  ) : processes.map(process => {
                    const rowScore = calculateRowScore(process);
                    const hasCompleted = process.schedules?.some(s => s.status === 'Completed');
                    
                    const findings = [];
                    process.schedules?.forEach(s => {
                      if (s.status === 'Completed' && s.findings) {
                        findings.push(...s.findings);
                      }
                    });
                    
                    const ncrsCount = findings.filter(f => f.type === 'Non-conformance').length;
                    const ncrsCaptured = findings.filter(f => f.type === 'Non-conformance' && f.ncrNumber).length;
                    const ofisCount = findings.filter(f => f.type === 'OFI').length;
                    const scoreColor = rowScore >= 80 ? 'text-emerald-600' : 'text-red-600';

                    return (
                      <tr key={process.id} className="border-b bg-white hover:bg-slate-50">
                        <td className="p-4 font-medium text-slate-800 border-r">{process.processName}</td>
                        {MONTHS.map((m, idx) => {
                          const schedule = process.schedules?.find(s => s.month === idx + 1);
                          return (
                            <td 
                              key={m} 
                              className="p-1 border-r text-center cursor-pointer hover:bg-slate-100 transition-colors h-14"
                              onClick={() => openCellModal(process, idx)}
                            >
                              {getCellStatusRender(schedule)}
                            </td>
                          );
                        })}
                        <td className="p-4 text-center border-r font-medium text-slate-700">
                          {hasCompleted ? (ncrsCount > 0 ? (
                            <div className="flex flex-col items-center">
                              <span>{ncrsCount} (-{ncrsCount * 10}%)</span>
                              <span className="text-[10px] bg-indigo-50 text-indigo-700 border border-indigo-100 px-1.5 py-0.5 rounded mt-1 font-bold tracking-tight">
                                {Math.round((ncrsCaptured / ncrsCount) * 100)}% Captured
                              </span>
                            </div>
                          ) : '0') : '—'}
                        </td>
                        <td className="p-4 text-center border-r font-medium text-slate-700">
                          {hasCompleted ? (ofisCount > 0 ? `${ofisCount} (-${ofisCount * 5}%)` : '0') : '—'}
                        </td>
                        <td className={`p-4 text-center font-bold border-r ${scoreColor}`}>
                          {rowScore !== null ? `${rowScore}%` : '—'}
                        </td>
                        <td className="p-4 text-center">
                          <Button variant="ghost" size="icon" onClick={() => handleDeleteProcess(process.id)} className="text-slate-400 hover:text-red-500 hover:bg-red-50 h-8 w-8">
                            <Trash className="w-4 h-4" />
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="bg-white p-4 border-t flex justify-between items-center text-xs">
              <div className="flex gap-4">
                <span className="flex items-center gap-1"><span className="w-4 h-4 rounded bg-slate-300 text-slate-700 flex items-center justify-center font-bold text-[10px]">X</span> Planned</span>
                <span className="flex items-center gap-1"><span className="w-4 h-4 rounded bg-amber-400 text-white flex items-center justify-center font-bold text-[10px]">X</span> Due This Month</span>
                <span className="flex items-center gap-1"><span className="w-4 h-4 rounded bg-red-500 text-white flex items-center justify-center font-bold text-[10px]">X</span> Overdue</span>
                <span className="flex items-center gap-1"><span className="w-4 h-4 rounded bg-emerald-500 text-white flex items-center justify-center font-bold text-[10px]">C</span> Completed</span>
                <span className="flex items-center gap-1"><span className="w-4 h-4 rounded bg-blue-500 text-white flex items-center justify-center font-bold text-[10px]">R</span> Rescheduled</span>
              </div>
              <div className="bg-yellow-100 text-yellow-800 font-bold px-3 py-1 border border-yellow-200">
                TARGET = 80%
              </div>
            </div>
          </Card>
        </TabsContent>

        {/* REPORTS TAB */}
        <TabsContent value="reports" className="pt-6 space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <label className="text-sm font-semibold text-slate-700">Year</label>
              <Select value={reportsYear} onValueChange={setReportsYear}>
                <SelectTrigger className="w-[100px] bg-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[(parseInt(reportsYear) - 1).toString(), reportsYear, (parseInt(reportsYear) + 1).toString()].map(y => (
                    <SelectItem key={y} value={y}>{y}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="relative w-full sm:w-[300px]">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  type="search"
                  placeholder="Search reports..."
                  className="pl-9 bg-white"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
            <Button onClick={() => toast.info('To create a new report, please use the Audit Matrix tab.')} className="bg-blue-600 hover:bg-blue-700 text-white w-full sm:w-auto">
              <Plus className="w-4 h-4 mr-2" /> New Audit Report
            </Button>
          </div>

          <div className="space-y-3">
            {reports
              .filter(r => new Date(r.auditDate).getFullYear().toString() === reportsYear)
              .filter(r => !searchQuery || (r.processAudited?.toLowerCase() + r.code?.toLowerCase()).includes(searchQuery.toLowerCase()))
              .map(report => (
              <Card key={report.id} className="border border-slate-200 shadow-sm hover:border-slate-300 transition-colors">
                <CardContent className="p-4 flex justify-between items-center">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-slate-800">{report.processAudited || report.auditType} Audit</span>
                      <span className="text-slate-400 text-sm">#{report.code}</span>
                      <span className={`ml-2 text-[10px] font-bold px-2 py-0.5 rounded tracking-wider uppercase ${report.status === 'Completed' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
                        {report.status || 'Draft'}
                      </span>
                    </div>
                    <div className="text-sm text-slate-500">
                      {report.processAudited} · Auditor: {report.auditor || 'Unassigned'} · {new Date(report.auditDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).replace(/ /g, '-')}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" onClick={() => navigate(`/standardUser/audit-reports/${report.id}`)} className="text-slate-500 hover:text-blue-600">
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => toast.info('Delete functionality not implemented yet')} className="text-slate-400 hover:text-red-600">
                      <Trash className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
            {reports.filter(r => new Date(r.auditDate).getFullYear().toString() === reportsYear).length === 0 && (
              <div className="p-8 text-center text-slate-500 bg-white rounded-lg border border-slate-200">
                No audit reports found for this year.
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Cell Editor Modal */}
      <Dialog open={isCellModalOpen} onOpenChange={setIsCellModalOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              {selectedCell?.processName} — {MONTHS[(selectedCell?.month || 1) - 1]} {year}
            </DialogTitle>
          </DialogHeader>
          
          <div className="py-4 space-y-6">
            <div className="space-y-3">
              <label className="text-sm font-semibold text-slate-700">Status</label>
              <div className="flex gap-4">
                {[
                  { value: 'Planned', label: 'Planned', display: 'X', color: 'bg-slate-300 text-slate-700' },
                  { value: 'Completed', label: 'Completed', display: 'C', color: 'bg-emerald-500 text-white' },
                  { value: 'Rescheduled', label: 'Rescheduled', display: 'R', color: 'bg-blue-500 text-white' },
                  { value: 'Clear', label: 'Clear', display: '—', color: 'bg-white border text-slate-400' }
                ].map(s => (
                  <div 
                    key={s.value}
                    className={`flex flex-col items-center gap-1 cursor-pointer p-2 rounded-lg border-2 transition-all ${selectedCell?.status === s.value ? 'border-blue-500 bg-blue-50/50' : 'border-transparent hover:bg-slate-50'}`}
                    onClick={() => setSelectedCell({ ...selectedCell, status: s.value })}
                  >
                    <div className={`w-10 h-10 rounded flex items-center justify-center font-bold text-lg ${s.color}`}>
                      {s.display}
                    </div>
                    <span className="text-xs text-slate-600 font-medium">{s.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Auditor</label>
              <Input 
                placeholder="Auditor Name" 
                value={selectedCell?.auditor || ''} 
                onChange={(e) => setSelectedCell({ ...selectedCell, auditor: e.target.value })}
                className="bg-white"
              />
            </div>
          </div>

          <div className="flex justify-between items-center pt-2">
            <Button variant="ghost" onClick={handleSaveCell} className="font-semibold text-slate-600">
              Save Cell
            </Button>
            <Button onClick={handleOpenReport} className="bg-blue-600 hover:bg-blue-700 text-white font-semibold">
              Open Audit Report
            </Button>
          </div>
        </DialogContent>
      </Dialog>

    </div>
  );
}

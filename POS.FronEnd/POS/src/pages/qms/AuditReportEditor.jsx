import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Download, Save, Plus, Trash } from 'lucide-react';
import { apiClient } from '@/api/posApi';
import { toast } from 'sonner';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

export default function AuditReportEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [companyName, setCompanyName] = useState('ISO Standards III');
  const reportRef = useRef(null);
  const [suppliers, setSuppliers] = useState([]);
  const [employees, setEmployees] = useState([]);

  const handleDownloadPDF = async () => {
    if (!reportRef.current || !report) return;
    const toastId = toast.loading('Generating PDF...');
    try {
      const canvas = await html2canvas(reportRef.current, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      
      const fileName = `Audit_Report_${(report.code || 'Report').replace(/\s+/g, '_')}.pdf`;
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
    fetchReport();
    fetchCompany();
    fetchSuppliersAndEmployees();
  }, [id]);

  const fetchSuppliersAndEmployees = async () => {
    try {
      const sups = await apiClient.qmsCore.getSuppliers();
      setSuppliers(sups || []);
      const emps = await apiClient.qmsHr.getEmployees();
      setEmployees(emps || []);
    } catch (e) {
      console.error('Failed to fetch suppliers/employees for NCR', e);
    }
  };

  const fetchCompany = async () => {
    try {
      const c = await apiClient.company.getCompany();
      if (c && c.name) setCompanyName(c.name);
    } catch (e) {
      // ignore
    }
  };

  const fetchReport = async () => {
    try {
      const data = await apiClient.qmsAudit.getReport(id);
      // Format date string for input type="date"
      if (data.auditDate) {
        data.auditDate = new Date(data.auditDate).toISOString().split('T')[0];
      }
      setReport(data);
    } catch (error) {
      toast.error('Failed to load audit report');
      navigate('/standardUser/audit-management');
    }
  };

  const handleChange = (field, value) => {
    setReport({ ...report, [field]: value });
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await apiClient.qmsAudit.updateReport(id, report);
      toast.success('Audit report saved');
    } catch (error) {
      toast.error('Failed to save audit report');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddFinding = () => {
    const newFindings = [...(report.findings || []), { id: 0, reference: '', description: '', type: 'Non-conformance', correctiveAction: '', ncrNumber: '' }];
    setReport({ ...report, findings: newFindings });
  };

  const handleRemoveFinding = (index) => {
    const newFindings = [...(report.findings || [])];
    newFindings.splice(index, 1);
    setReport({ ...report, findings: newFindings });
  };

  const handleChangeFinding = (index, field, value) => {
    const newFindings = [...(report.findings || [])];
    newFindings[index] = { ...newFindings[index], [field]: value };
    setReport({ ...report, findings: newFindings });
  };

  const handleInitiateNcr = async (index) => {
    const finding = report.findings[index];
    if (!finding.description) {
      toast.error('Please enter a description for the finding before initiating an NCR');
      return;
    }

    const ncrType = (report.auditType === 'Supplier Audit' || report.auditType === 'External Audit') ? 'External' : 'Internal';
    let supplierId = null;
    let issuedTo = report.auditee || '';

    if (ncrType === 'External') {
      const matchedSupplier = suppliers.find(s => 
        (s.supplierName || s.SupplierName || s.name || '').toLowerCase() === (report.auditee || '').toLowerCase()
      );
      if (matchedSupplier) {
        supplierId = matchedSupplier.id || matchedSupplier.Id;
        issuedTo = matchedSupplier.supplierName || matchedSupplier.SupplierName || matchedSupplier.name;
      }
    }

    const payload = {
      type: ncrType,
      issuedTo: issuedTo || 'Auditee',
      supplierId: supplierId ? parseInt(supplierId) : null,
      dateIssued: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      problemSummary: finding.description,
      detailedDescription: `Audit Report: ${report.code}\nProcess Audited: ${report.processAudited || ''}\nAuditor: ${report.auditor || ''}\nStandard/Reference: ${finding.reference || ''}`,
      photos: '',
      annexures: '',
      ncrNumber: '',
      status: 'OPEN',
      rootCause: '',
      correctiveAction: '',
      preventativeAction: ''
    };

    const toastId = toast.loading('Initiating NCR...');
    try {
      const res = await apiClient.qmsNcr.createNcr(payload);
      const ncrResult = res.result || res;
      if (ncrResult && ncrResult.ncrNumber) {
        const updatedFindings = [...(report.findings || [])];
        updatedFindings[index] = { ...updatedFindings[index], ncrNumber: ncrResult.ncrNumber };
        
        const updatedReport = {
          ...report,
          findings: updatedFindings
        };
        setReport(updatedReport);
        
        await apiClient.qmsAudit.updateReport(id, updatedReport);
        toast.success(`NCR ${ncrResult.ncrNumber} initiated and linked successfully`);
      } else {
        toast.error('NCR created but returned invalid format');
      }
    } catch (err) {
      toast.error('Failed to initiate NCR: ' + err.message);
    } finally {
      toast.dismiss(toastId);
    }
  };

  if (!report) return <div className="p-8 text-center text-slate-500">Loading...</div>;

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <Button variant="ghost" onClick={() => navigate('/standardUser/audit-management')} className="text-slate-600 hover:text-slate-900">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back
        </Button>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleSave} disabled={isSaving} className="font-semibold text-slate-700">
            {isSaving ? 'Saving...' : 'Save Changes'}
          </Button>
          <Button onClick={handleDownloadPDF} className="bg-blue-600 hover:bg-blue-700 text-white font-semibold gap-2">
            <Download className="w-4 h-4" /> Download PDF
          </Button>
        </div>
      </div>

      <div ref={reportRef} className="space-y-6 bg-slate-50 p-4 rounded-xl">
        <div className="bg-[#1f2937] text-white rounded-t-xl p-6 relative overflow-hidden shadow-sm">
        <div className="relative z-10 flex justify-between items-start">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">AUDIT REPORT</p>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-black">{report.code}</h1>
              <Badge className="bg-slate-700/50 text-blue-200 border border-blue-500/30 hover:bg-slate-700/50 uppercase tracking-wider text-[10px]">
                {report.auditType?.toUpperCase() || 'INTERNAL AUDIT'}
              </Badge>
            </div>
          </div>
          <div className="text-right">
            <p className="font-semibold text-sm">{companyName}</p>
          </div>
        </div>
      </div>

      <div className="bg-white border-x border-b rounded-b-xl p-8 shadow-sm space-y-8 -mt-6">
        
        <div className="flex justify-between items-end border-b pb-4">
          <h2 className="text-xl font-bold text-slate-800">{report.processAudited} Audit</h2>
          <span className="text-xs font-medium text-slate-400">Done</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
          <div className="space-y-1">
            <label className="font-bold text-slate-600 text-xs">Audit Type</label>
            <select 
              value={report.auditType || ''} 
              onChange={e => handleChange('auditType', e.target.value)}
              className="flex h-10 w-full items-center justify-between rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-950 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option value="Internal Audit">Internal Audit</option>
              <option value="External Audit">External Audit</option>
              <option value="Supplier Audit">Supplier Audit</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="font-bold text-slate-600 text-xs">Process Audited</label>
            <Input value={report.processAudited || ''} readOnly className="bg-slate-50" />
          </div>

          <div className="space-y-1">
            <label className="font-bold text-slate-600 text-xs">Audit Date</label>
            <Input type="date" value={report.auditDate || ''} onChange={e => handleChange('auditDate', e.target.value)} />
          </div>
          <div className="space-y-1">
            <label className="font-bold text-slate-600 text-xs">Auditor</label>
            <Input value={report.auditor || ''} onChange={e => handleChange('auditor', e.target.value)} />
          </div>

          <div className="space-y-1">
            <label className="font-bold text-slate-600 text-xs">Auditee</label>
            <Input value={report.auditee || ''} onChange={e => handleChange('auditee', e.target.value)} />
          </div>
          <div className="space-y-1">
            <label className="font-bold text-slate-600 text-xs">Status</label>
            <select 
              value={report.status || ''} 
              onChange={e => handleChange('status', e.target.value)}
              className="flex h-10 w-full items-center justify-between rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-950 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option value="Draft">Draft</option>
              <option value="Final">Final</option>
            </select>
          </div>

          <div className="space-y-1 md:col-span-2">
            <label className="font-bold text-slate-600 text-xs">Audit standard(s)</label>
            <textarea 
              rows={2}
              value={report.auditStandard || ''}
              onChange={e => handleChange('auditStandard', e.target.value)}
              className="w-full min-h-[60px] rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-950 resize-y"
            />
          </div>

          <div className="space-y-1">
            <label className="font-bold text-slate-600 text-xs">Number of Non-Conformities</label>
            <Input type="number" value={report.numberOfNonConformities ?? ''} onChange={e => handleChange('numberOfNonConformities', e.target.value ? parseInt(e.target.value) : null)} />
          </div>
          <div className="space-y-1">
            <label className="font-bold text-slate-600 text-xs">Number of Observations / OFIs</label>
            <Input type="number" value={report.numberOfObservations ?? ''} onChange={e => handleChange('numberOfObservations', e.target.value ? parseInt(e.target.value) : null)} />
          </div>

          <div className="space-y-1 md:col-span-2">
            <label className="font-bold text-slate-600 text-xs">Overall Impressions</label>
            <textarea 
              rows={3}
              value={report.overallImpressions || ''}
              onChange={e => handleChange('overallImpressions', e.target.value)}
              className="w-full min-h-[80px] rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-950 resize-y"
            />
          </div>
        </div>

        <div className="pt-8">
          <h3 className="font-black text-slate-800 text-lg mb-4 uppercase tracking-wider">Turtle Format Process Analysis</h3>
          <div className="border rounded-lg overflow-hidden border-slate-300">
            <div className="bg-[#24416a] text-white p-2 text-center font-bold text-xs uppercase tracking-wider border-b border-slate-300">
              Turtle Format Process Analysis
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-300 border-b border-slate-300">
              <div className="bg-[#eef3f8] p-4 flex flex-col h-full">
                <p className="font-bold text-blue-700 text-xs underline mb-1">With what resources / Machines or Equipment?</p>
                <p className="text-[10px] text-slate-500 mb-2">Enter details of the resources used in the process, such as machines, materials, equipment.</p>
                <textarea 
                  value={report.turtleResources || ''}
                  onChange={e => handleChange('turtleResources', e.target.value)}
                  placeholder="Enter details..."
                  className="w-full flex-1 min-h-[100px] text-sm bg-transparent border-0 p-0 focus:ring-0 resize-y"
                />
              </div>
              <div className="bg-[#eef3f8] p-4 flex flex-col h-full">
                <p className="font-bold text-blue-700 text-xs underline mb-1">With Whom / People, Sections or Departments?</p>
                <p className="text-[10px] text-slate-500 mb-2">Enter details of the personnel involved, required skills, competence criteria, training requirements, etc.</p>
                <textarea 
                  value={report.turtleWhom || ''}
                  onChange={e => handleChange('turtleWhom', e.target.value)}
                  placeholder="Enter details..."
                  className="w-full flex-1 min-h-[100px] text-sm bg-transparent border-0 p-0 focus:ring-0 resize-y"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-300 border-b border-slate-300">
              <div className="bg-[#eef3f8] p-4 flex flex-col h-full">
                <p className="font-bold text-blue-700 text-xs underline mb-1">Inputs</p>
                <p className="text-[10px] text-slate-500 mb-2">Enter the inputs for this process — This may be materials, tooling, documents, schedule, etc.</p>
                <textarea 
                  value={report.turtleInputs || ''}
                  onChange={e => handleChange('turtleInputs', e.target.value)}
                  placeholder="Enter details..."
                  className="w-full flex-1 min-h-[100px] text-sm bg-transparent border-0 p-0 focus:ring-0 resize-y"
                />
              </div>
              <div className="bg-[#eef3f8] p-4 flex flex-col h-full">
                <p className="font-bold text-blue-700 text-xs underline mb-1">Outputs</p>
                <p className="text-[10px] text-slate-500 mb-2">Enter details of the actual output(s) — This may be product, document, and should be linked to the actual measure of effectiveness.</p>
                <textarea 
                  value={report.turtleOutputs || ''}
                  onChange={e => handleChange('turtleOutputs', e.target.value)}
                  placeholder="Enter details..."
                  className="w-full flex-1 min-h-[100px] text-sm bg-transparent border-0 p-0 focus:ring-0 resize-y"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-300">
              <div className="bg-[#eef3f8] p-4 flex flex-col h-full">
                <p className="font-bold text-blue-700 text-xs underline mb-1">How / Methods / Procedures / Techniques?</p>
                <p className="text-[10px] text-slate-500 mb-2">Documented info, instructions, control methods.</p>
                <textarea 
                  value={report.turtleHow || ''}
                  onChange={e => handleChange('turtleHow', e.target.value)}
                  placeholder="Enter details..."
                  className="w-full flex-1 min-h-[100px] text-sm bg-transparent border-0 p-0 focus:ring-0 resize-y"
                />
              </div>
              <div className="bg-[#eef3f8] p-4 flex flex-col h-full">
                <p className="font-bold text-blue-700 text-xs underline mb-1">Measures / Performance Indicators</p>
                <p className="text-[10px] text-slate-500 mb-2">How effectiveness is measured, KPIs.</p>
                <textarea 
                  value={report.turtleMeasures || ''}
                  onChange={e => handleChange('turtleMeasures', e.target.value)}
                  placeholder="Enter details..."
                  className="w-full flex-1 min-h-[100px] text-sm bg-transparent border-0 p-0 focus:ring-0 resize-y"
                />
              </div>
            </div>

          </div>
        </div>

        <div className="pt-8">
          <div className="flex justify-between items-end mb-4">
            <h3 className="font-black text-slate-800 text-lg uppercase tracking-wider">Summary of Findings</h3>
            <Button data-html2canvas-ignore="true" variant="outline" size="sm" onClick={handleAddFinding} className="text-slate-700 font-semibold flex items-center gap-2">
              <Plus className="w-4 h-4" /> Add Finding
            </Button>
          </div>
          <div className="border rounded-lg overflow-hidden border-slate-300">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="bg-[#1f2937] text-white">
                    <th className="p-3 font-semibold text-center w-12 border-r border-slate-600">#</th>
                    <th className="p-3 font-semibold w-48 border-r border-slate-600">Reference / Requirement</th>
                    <th className="p-3 font-semibold border-r border-slate-600">Description of Finding</th>
                    <th className="p-3 font-semibold w-56 border-r border-slate-600">Non-conformance or OFI</th>
                    <th className="p-3 font-semibold w-56 border-r border-slate-600">Corrective Action</th>
                    <th className="p-3 font-semibold w-40 border-r border-slate-600">NCR Number</th>
                    <th className="p-3 w-12" data-html2canvas-ignore="true"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {(!report.findings || report.findings.length === 0) ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-slate-500 bg-slate-50">No findings added yet.</td>
                    </tr>
                  ) : report.findings.map((finding, idx) => (
                    <tr key={idx} className="bg-white hover:bg-slate-50">
                      <td className="p-2 text-center text-slate-500 border-r">{idx + 1}</td>
                      <td className="p-2 border-r">
                        <Input value={finding.reference || ''} onChange={e => handleChangeFinding(idx, 'reference', e.target.value)} placeholder="Clause / ref..." className="bg-white h-9" />
                      </td>
                      <td className="p-2 border-r">
                        <Input value={finding.description || ''} onChange={e => handleChangeFinding(idx, 'description', e.target.value)} placeholder="Describe the finding..." className="bg-white h-9" />
                      </td>
                      <td className="p-2 border-r">
                        <select 
                          value={finding.type || 'Non-conformance'} 
                          onChange={e => handleChangeFinding(idx, 'type', e.target.value)}
                          className="flex h-9 w-full items-center justify-between rounded-md border border-slate-200 bg-white px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-slate-950"
                        >
                          <option value="Non-conformance">Non-conformance</option>
                          <option value="OFI">OFI</option>
                        </select>
                      </td>
                      <td className="p-2 border-r">
                        <Input value={finding.correctiveAction || ''} onChange={e => handleChangeFinding(idx, 'correctiveAction', e.target.value)} placeholder="Auto-filled from NCR..." className="bg-white h-9" readOnly={finding.ncrNumber ? true : false} />
                      </td>
                      <td className="p-2 border-r text-center">
                        {finding.ncrNumber ? (
                          <span className="font-bold text-slate-700 text-xs px-2">{finding.ncrNumber}</span>
                        ) : (
                          <Button variant="outline" size="sm" className="h-8 text-xs font-semibold w-full flex items-center justify-center gap-1" onClick={() => handleInitiateNcr(idx)}>
                            <Plus className="w-3 h-3" /> Initiate NCR
                          </Button>
                        )}
                      </td>
                      <td className="p-2 text-center" data-html2canvas-ignore="true">
                        <Button variant="ghost" size="icon" onClick={() => handleRemoveFinding(idx)} className="h-8 w-8 text-slate-400 hover:text-red-500">
                          <Trash className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>
      </div>
    </div>
  );
}

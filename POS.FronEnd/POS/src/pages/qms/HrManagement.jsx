import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Users, Building2, Briefcase, Plus, Search, Pencil, Trash2, X, User, Download, ZoomIn, ZoomOut, Maximize } from 'lucide-react';
import { apiClient } from '@/api/posApi';

export default function HrManagement() {
  const [activeTab, setActiveTab] = useState('Summary');
  const [isAddEmployeeModalOpen, setIsAddEmployeeModalOpen] = useState(false);
  const [isAddTrainingModalOpen, setIsAddTrainingModalOpen] = useState(false);
  const [isAddDepartmentModalOpen, setIsAddDepartmentModalOpen] = useState(false);
  const [isAddJobTitleModalOpen, setIsAddJobTitleModalOpen] = useState(false);
  
  const [employees, setEmployees] = useState([]);
  const [trainingRecords, setTrainingRecords] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [jobTitles, setJobTitles] = useState([]);
  
  const [loading, setLoading] = useState(true);

  // Form states
  const [empForm, setEmpForm] = useState({
    fullName: '', employeeNumber: '', position: '', department: '',
    reportingTo: '— None —', email: '', phone: '', hireDate: '',
    status: 'Active', hierarchyLevel: '', skills: ''
  });

  const [trainForm, setTrainForm] = useState({
    employeeId: '', trainingTitle: '', provider: '', status: 'Planned',
    completionDate: '', expiryDate: ''
  });

  const [newDepartmentName, setNewDepartmentName] = useState('');
  const [newDepartmentDesc, setNewDepartmentDesc] = useState('');
  const [newJobTitleName, setNewJobTitleName] = useState('');
  const [newJobTitleDesc, setNewJobTitleDesc] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const emps = await apiClient.qmsHr.getEmployees();
      setEmployees(emps || []);
      const trs = await apiClient.qmsHr.getTrainingRecords();
      setTrainingRecords(trs || []);
      
      const depts = await apiClient.qmsHr.getDepartments();
      setDepartments(depts || []);
      const jts = await apiClient.qmsHr.getJobTitles();
      setJobTitles(jts || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // ---------------- EMPLOYEES ----------------
  
  const handleSaveEmployee = async () => {
    try {
      const payload = {
        ...empForm,
        hierarchyLevel: parseInt(empForm.hierarchyLevel) || 1
      };
      await apiClient.qmsHr.createEmployee(payload);
      setIsAddEmployeeModalOpen(false);
      setEmpForm({
        fullName: '', employeeNumber: '', position: '', department: '',
        reportingTo: '— None —', email: '', phone: '', hireDate: '',
        status: 'Active', hierarchyLevel: '', skills: ''
      });
      fetchData();
    } catch (err) {
      alert("Failed to save employee: " + err.message);
    }
  };

  const handleDeleteEmployee = async (id) => {
    if(!confirm("Are you sure?")) return;
    try {
      await apiClient.qmsHr.deleteEmployee(id);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  // ---------------- TRAINING RECORDS ----------------

  const handleSaveTraining = async () => {
    try {
      if(!trainForm.employeeId) {
        alert("Please select an employee");
        return;
      }
      const payload = {
        employeeId: parseInt(trainForm.employeeId),
        trainingTitle: trainForm.trainingTitle,
        provider: trainForm.provider,
        status: trainForm.status,
        completionDate: trainForm.completionDate,
        expiryDate: trainForm.expiryDate
      };
      await apiClient.qmsHr.createTrainingRecord(payload);
      setIsAddTrainingModalOpen(false);
      setTrainForm({
        employeeId: '', trainingTitle: '', provider: '', status: 'Planned',
        completionDate: '', expiryDate: ''
      });
      fetchData();
    } catch (err) {
      alert("Failed to save training record: " + err.message);
    }
  };

  const handleDeleteTraining = async (id) => {
    if(!confirm("Are you sure?")) return;
    try {
      await apiClient.qmsHr.deleteTrainingRecord(id);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  // ---------------- DEPARTMENTS & JOB TITLES ----------------

  const handleSaveDepartment = async () => {
    try {
      await apiClient.qmsHr.createDepartment({ name: newDepartmentName, description: newDepartmentDesc || newDepartmentName });
      setIsAddDepartmentModalOpen(false);
      setNewDepartmentName('');
      setNewDepartmentDesc('');
      fetchData();
    } catch (err) {
      alert("Failed to save department: " + err.message);
    }
  };

  const handleDeleteDepartment = async (id) => {
    if(!confirm("Are you sure?")) return;
    try {
      await apiClient.qmsHr.deleteDepartment(id);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveJobTitle = async () => {
    try {
      await apiClient.qmsHr.createJobTitle({ title: newJobTitleName, description: newJobTitleDesc || newJobTitleName });
      setIsAddJobTitleModalOpen(false);
      setNewJobTitleName('');
      setNewJobTitleDesc('');
      fetchData();
    } catch (err) {
      alert("Failed to save job title: " + err.message);
    }
  };

  const handleDeleteJobTitle = async (id) => {
    if(!confirm("Are you sure?")) return;
    try {
      await apiClient.qmsHr.deleteJobTitle(id);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  // ---------------- COMPUTED SUMMARY ----------------
  const totalEmployees = employees.length;
  const uniqueDepartments = departments.length;
  const uniqueJobTitles = jobTitles.length;
  
  const allPositions = [...new Set([...jobTitles.map(j => j.title), ...employees.map(e => e.position)].filter(Boolean))];

  // ---------------- ORGANOGRAM NODE ----------------
  const OrganogramNode = ({ employee, allEmployees, visited = [] }) => {
    if (visited.includes(employee.id)) {
      return null;
    }
    const currentVisited = [...visited, employee.id];
    const children = allEmployees.filter(e => 
      e.reportingTo === employee.position && 
      employee.position && 
      e.id !== employee.id &&
      !visited.includes(e.id)
    );
    
    // Styling based on level
    const levelColors = {
      1: 'bg-slate-700 text-white',
      2: 'bg-purple-500 text-white',
      3: 'bg-cyan-500 text-white',
      4: 'bg-emerald-500 text-white'
    };
    const avatarColor = levelColors[employee.hierarchyLevel] || 'bg-blue-500 text-white';
    const cardBg = employee.hierarchyLevel === 1 ? 'bg-slate-50' : employee.hierarchyLevel === 2 ? 'bg-purple-50' : 'bg-cyan-50';

    return (
      <div className="flex flex-col items-center relative">
        <div className={`border border-slate-200 ${cardBg} shadow-sm rounded-xl p-4 w-48 flex flex-col items-center text-center z-10`}>
          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm mb-2 ${avatarColor}`}>
            {employee.fullName ? employee.fullName.split(' ').map(n=>n?.[0]||'').join('').substring(0,2).toUpperCase() : 'U'}
          </div>
          <p className="font-bold text-slate-800 text-sm leading-tight">{employee.fullName}</p>
          <p className="text-[11px] text-slate-500 mt-1 font-medium">{employee.position}</p>
        </div>

        {children.length > 0 && (
          <>
            <div className="w-px h-6 bg-slate-300"></div>
            <div className="flex justify-center relative border-t border-slate-300 pt-6">
              {children.map(child => (
                <div key={child.id} className="relative px-2 sm:px-4 flex flex-col items-center">
                  <div className="absolute top-0 -mt-6 w-px h-6 bg-slate-300"></div>
                  <OrganogramNode employee={child} allEmployees={allEmployees} visited={currentVisited} />
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    );
  };

  const topLevelEmployees = employees.filter(e => e.hierarchyLevel === 1 || !e.reportingTo || e.reportingTo === '— None —');

  return (
    <div className="p-6 max-w-[1400px] mx-auto animate-in fade-in duration-500 relative">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 mb-1">HR Management</h1>
        <p className="text-sm font-medium text-slate-500">Manage employees, structure, competencies, and training records.</p>
      </div>

      <div className="flex items-center gap-1 bg-slate-100/70 p-1 rounded-lg w-max mb-6">
        {['Summary', 'Employees', 'Organogram', 'Training Records'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-sm font-semibold rounded-md transition-all ${
              activeTab === tab
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'Summary' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="p-5 border-slate-200 shadow-sm flex items-center gap-4 rounded-xl">
              <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                <Users className="w-6 h-6 text-blue-500" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-slate-900 leading-tight">{totalEmployees}</h3>
                <p className="text-[13px] font-semibold text-slate-500">Total Employees</p>
              </div>
            </Card>

            <Card className="p-5 border-slate-200 shadow-sm flex items-center gap-4 rounded-xl">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0">
                <Building2 className="w-6 h-6 text-emerald-500" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-slate-900 leading-tight">{uniqueDepartments}</h3>
                <p className="text-[13px] font-semibold text-slate-500">Departments</p>
              </div>
            </Card>

            <Card className="p-5 border-slate-200 shadow-sm flex items-center gap-4 rounded-xl">
              <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center shrink-0">
                <Briefcase className="w-6 h-6 text-amber-500" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-slate-900 leading-tight">{uniqueJobTitles}</h3>
                <p className="text-[13px] font-semibold text-slate-500">Job Titles</p>
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-[400px]">
            <Card className="flex flex-col border-slate-200 shadow-sm rounded-xl overflow-hidden h-full">
              <div className="p-5 flex items-center justify-between border-b border-slate-100">
                <h2 className="font-semibold text-slate-900">Departments</h2>
                <Button onClick={() => setIsAddDepartmentModalOpen(true)} variant="outline" size="sm" className="h-8 gap-1.5 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border-slate-200">
                  <Plus className="w-3.5 h-3.5" /> Add
                </Button>
              </div>
              <div className="flex-1 overflow-y-auto p-2 scrollbar-thin scrollbar-thumb-slate-200">
                <div className="flex flex-col gap-0.5">
                  {departments.map((dept, idx) => (
                    <div key={idx} className="flex items-center justify-between py-2.5 px-3 hover:bg-slate-50 rounded-lg transition-colors group">
                      <span className="text-[13px] font-semibold text-slate-700">{dept.name}</span>
                      <button onClick={() => handleDeleteDepartment(dept.id)} className="text-slate-300 hover:text-rose-500 transition-colors">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  {departments.length === 0 && (
                     <p className="text-center text-sm text-slate-400 mt-10">No departments found.</p>
                  )}
                </div>
              </div>
            </Card>

            <Card className="flex flex-col border-slate-200 shadow-sm rounded-xl overflow-hidden h-full">
              <div className="p-5 flex items-center justify-between border-b border-slate-100">
                <h2 className="font-semibold text-slate-900">Job Titles / Positions</h2>
                <Button onClick={() => setIsAddJobTitleModalOpen(true)} variant="outline" size="sm" className="h-8 gap-1.5 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border-slate-200">
                  <Plus className="w-3.5 h-3.5" /> Add
                </Button>
              </div>
              <div className="flex-1 overflow-y-auto p-2 scrollbar-thin scrollbar-thumb-slate-200">
                <div className="flex flex-col gap-0.5">
                  {jobTitles.map((job, idx) => (
                    <div key={idx} className="flex items-center justify-between py-2.5 px-3 hover:bg-slate-50 rounded-lg transition-colors group">
                      <span className="text-[13px] font-semibold text-slate-700">{job.title}</span>
                      <button onClick={() => handleDeleteJobTitle(job.id)} className="text-slate-300 hover:text-rose-500 transition-colors">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  {jobTitles.length === 0 && (
                     <p className="text-center text-sm text-slate-400 mt-10">No job titles found.</p>
                  )}
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}

      {activeTab === 'Employees' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 justify-between sm:items-center">
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="relative w-full sm:w-80">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input placeholder="Search employees..." className="pl-9 h-10 border-slate-200 bg-white shadow-sm" />
              </div>
              <select className="h-10 px-3 py-2 text-sm rounded-md border border-slate-200 bg-white shadow-sm outline-none focus:ring-2 focus:ring-blue-500 text-slate-700 font-medium">
                <option>Highest to Lowest Rank</option>
              </select>
            </div>
            <Button onClick={() => setIsAddEmployeeModalOpen(true)} className="h-10 bg-[#1a56db] hover:bg-blue-700 text-white gap-2 font-semibold shadow-sm w-full sm:w-auto">
              <Plus className="w-4 h-4" /> Add Employee
            </Button>
          </div>

          <Card className="border-slate-200 shadow-sm rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm whitespace-nowrap">
                <thead className="bg-[#1e3250] text-white">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Name</th>
                    <th className="px-6 py-4 font-semibold">Position</th>
                    <th className="px-6 py-4 font-semibold">Department</th>
                    <th className="px-6 py-4 font-semibold">Email</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                    <th className="px-6 py-4 font-semibold text-right"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {employees.map((emp) => (
                    <tr key={emp.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                            <User className="w-4 h-4 text-slate-400" />
                          </div>
                          <span className="font-semibold text-slate-800">{emp.fullName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-500 font-medium">{emp.position}</td>
                      <td className="px-6 py-4 text-slate-400">{emp.department || '—'}</td>
                      <td className="px-6 py-4 text-slate-500 font-medium">{emp.email}</td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold tracking-widest uppercase bg-emerald-100 text-emerald-600">
                          {emp.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-3 text-slate-400">
                          <button className="hover:text-blue-600 transition-colors">
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDeleteEmployee(emp.id)} className="hover:text-rose-600 transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {employees.length === 0 && !loading && (
                    <tr><td colSpan={6} className="text-center py-8 text-slate-500">No employees found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {activeTab === 'Organogram' && (
        <div className="space-y-4">
           <div className="flex items-center justify-between bg-white p-3 rounded-lg border border-slate-200 shadow-sm">
              <p className="text-sm text-slate-500 font-medium"><span className="font-bold text-slate-700">Tip:</span> Set a Hierarchy Level (1 = top) on each employee to position them on the correct row.</p>
              <div className="flex items-center gap-2">
                 <Button variant="outline" size="sm" className="h-8 w-8 p-0"><ZoomOut className="w-4 h-4"/></Button>
                 <span className="text-sm font-semibold text-slate-700 w-12 text-center">100%</span>
                 <Button variant="outline" size="sm" className="h-8 w-8 p-0"><ZoomIn className="w-4 h-4"/></Button>
                 <Button variant="outline" size="sm" className="h-8 w-8 p-0 ml-2"><Maximize className="w-4 h-4"/></Button>
                 <Button variant="outline" size="sm" className="h-8 gap-2 ml-4 font-semibold text-slate-700"><Download className="w-4 h-4"/> Download</Button>
              </div>
           </div>
           
           <div className="bg-white p-10 rounded-xl border border-slate-200 shadow-sm overflow-x-auto min-h-[500px] flex justify-center">
              {employees.length === 0 ? (
                 <p className="text-slate-500 mt-10">Add employees to view the organogram.</p>
              ) : (
                 <div className="flex flex-col items-center py-8">
                    <div className="flex justify-center gap-12">
                       {topLevelEmployees.map(emp => (
                         <OrganogramNode key={emp.id} employee={emp} allEmployees={employees} />
                       ))}
                    </div>
                 </div>
              )}
           </div>
        </div>
      )}

      {activeTab === 'Training Records' && (
        <div className="space-y-4">
          <div className="flex justify-end mb-4">
            <Button onClick={() => setIsAddTrainingModalOpen(true)} className="h-10 bg-[#1a56db] hover:bg-blue-700 text-white gap-2 font-semibold shadow-sm">
              <Plus className="w-4 h-4" /> Add Training Record
            </Button>
          </div>

          <Card className="border-slate-200 shadow-sm rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm whitespace-nowrap">
                <thead className="bg-[#1e3250] text-white">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Employee</th>
                    <th className="px-6 py-4 font-semibold">Training Title</th>
                    <th className="px-6 py-4 font-semibold">Provider</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                    <th className="px-6 py-4 font-semibold">Completion Date</th>
                    <th className="px-6 py-4 font-semibold">Expiry Date</th>
                    <th className="px-6 py-4 font-semibold text-right"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {trainingRecords.map((tr) => (
                    <tr key={tr.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 font-semibold text-slate-800">{tr.employeeName}</td>
                      <td className="px-6 py-4 text-slate-600 font-medium">{tr.trainingTitle}</td>
                      <td className="px-6 py-4 text-slate-500">{tr.provider}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold tracking-widest uppercase ${tr.status === 'Completed' ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
                          {tr.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-500">{tr.completionDate}</td>
                      <td className="px-6 py-4 text-slate-500">{tr.expiryDate}</td>
                      <td className="px-6 py-4 text-right">
                        <button onClick={() => handleDeleteTraining(tr.id)} className="hover:text-rose-600 text-slate-400 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {trainingRecords.length === 0 && !loading && (
                    <tr><td colSpan={7} className="text-center py-8 text-slate-500">No training records found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* Add Employee Modal */}
      {isAddEmployeeModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <h2 className="text-xl font-bold text-slate-800">Add Employee</h2>
              <button onClick={() => setIsAddEmployeeModalOpen(false)} className="text-slate-400 hover:text-slate-700 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto">
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-semibold text-slate-700 mb-1.5 block">Full Name</label>
                  <Input value={empForm.fullName} onChange={e=>setEmpForm({...empForm, fullName: e.target.value})} type="text" className="w-full h-10 border-blue-300 ring-2 ring-blue-500/20 bg-blue-50/10 focus-visible:ring-blue-500" autoFocus />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-semibold text-slate-700 mb-1.5 block">Employee Number</label>
                    <Input value={empForm.employeeNumber} onChange={e=>setEmpForm({...empForm, employeeNumber: e.target.value})} type="text" className="h-10" />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-slate-700 mb-1.5 block">Position / Job Title</label>
                    <select value={empForm.position} onChange={e=>setEmpForm({...empForm, position: e.target.value})} className="w-full h-10 px-3 py-2 text-sm rounded-md border border-slate-200 bg-white shadow-sm outline-none focus:ring-2 focus:ring-blue-500 text-slate-700">
                      <option value="">Select Position...</option>
                      {jobTitles.map(j => <option key={j.id} value={j.title}>{j.title}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-slate-700 mb-1.5 block">Department</label>
                    <select value={empForm.department} onChange={e=>setEmpForm({...empForm, department: e.target.value})} className="w-full h-10 px-3 py-2 text-sm rounded-md border border-slate-200 bg-white shadow-sm outline-none focus:ring-2 focus:ring-blue-500 text-slate-700">
                      <option value="">Select Department...</option>
                      {departments.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-slate-700 mb-1.5 block">Reporting To (Position)</label>
                    <select value={empForm.reportingTo} onChange={e=>setEmpForm({...empForm, reportingTo: e.target.value})} className="w-full h-10 px-3 py-2 text-sm rounded-md border border-slate-200 bg-white shadow-sm outline-none focus:ring-2 focus:ring-blue-500 text-slate-700">
                      <option>— None —</option>
                      {allPositions.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-slate-700 mb-1.5 block">Email</label>
                    <Input value={empForm.email} onChange={e=>setEmpForm({...empForm, email: e.target.value})} type="email" className="h-10" />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-slate-700 mb-1.5 block">Phone</label>
                    <Input value={empForm.phone} onChange={e=>setEmpForm({...empForm, phone: e.target.value})} type="text" className="h-10" />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-slate-700 mb-1.5 block">Hire Date</label>
                    <Input value={empForm.hireDate} onChange={e=>setEmpForm({...empForm, hireDate: e.target.value})} type="date" className="h-10 text-slate-700" />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-slate-700 mb-1.5 block">Status</label>
                    <select value={empForm.status} onChange={e=>setEmpForm({...empForm, status: e.target.value})} className="w-full h-10 px-3 py-2 text-sm rounded-md border border-slate-200 bg-white shadow-sm outline-none focus:ring-2 focus:ring-blue-500 text-slate-700">
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-semibold text-slate-700 mb-1.5 block">Hierarchy Level <span className="text-slate-400 font-normal">(1 = Top)</span></label>
                  <Input value={empForm.hierarchyLevel} onChange={e=>setEmpForm({...empForm, hierarchyLevel: e.target.value})} type="number" placeholder="e.g. 1" className="h-10 w-full md:w-1/2" />
                </div>

                <div>
                  <label className="text-sm font-semibold text-slate-700 mb-1.5 block">Skills</label>
                  <Input value={empForm.skills} onChange={e=>setEmpForm({...empForm, skills: e.target.value})} type="text" placeholder="comma-separated" className="h-10 text-slate-700" />
                </div>
              </div>
            </div>

            <div className="p-5 border-t border-slate-100 flex items-center justify-end gap-3 bg-slate-50/50 rounded-b-xl">
              <Button onClick={() => setIsAddEmployeeModalOpen(false)} variant="outline" className="h-10 px-5 font-semibold text-slate-600 bg-white hover:bg-slate-50">
                Cancel
              </Button>
              <Button onClick={handleSaveEmployee} className="h-10 px-6 font-semibold bg-[#1a56db] hover:bg-blue-700 text-white">
                Save
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Add Department Modal */}
      {isAddDepartmentModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm flex flex-col animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <h2 className="text-xl font-bold text-slate-800">Add Department</h2>
              <button onClick={() => setIsAddDepartmentModalOpen(false)} className="text-slate-400 hover:text-slate-700 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div>
                <label className="text-sm font-semibold text-slate-700 mb-1.5 block">Department Name</label>
                <Input value={newDepartmentName} onChange={e=>setNewDepartmentName(e.target.value)} type="text" autoFocus className="h-10 border-blue-300 ring-2 ring-blue-500/20 focus-visible:ring-blue-500 bg-blue-50/10" />
              </div>
            </div>

            <div className="p-5 border-t border-slate-100 flex items-center justify-end gap-3 bg-slate-50/50 rounded-b-xl">
              <Button onClick={() => setIsAddDepartmentModalOpen(false)} variant="outline" className="h-10 px-5 font-semibold text-slate-600 bg-white">Cancel</Button>
              <Button onClick={handleSaveDepartment} className="h-10 px-6 font-semibold bg-[#1a56db] hover:bg-blue-700 text-white">Save</Button>
            </div>
          </div>
        </div>
      )}

      {/* Add Job Title Modal */}
      {isAddJobTitleModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm flex flex-col animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <h2 className="text-xl font-bold text-slate-800">Add Job Title</h2>
              <button onClick={() => setIsAddJobTitleModalOpen(false)} className="text-slate-400 hover:text-slate-700 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div>
                <label className="text-sm font-semibold text-slate-700 mb-1.5 block">Job Title / Position</label>
                <Input value={newJobTitleName} onChange={e=>setNewJobTitleName(e.target.value)} type="text" autoFocus className="h-10 border-blue-300 ring-2 ring-blue-500/20 focus-visible:ring-blue-500 bg-blue-50/10" />
              </div>
            </div>

            <div className="p-5 border-t border-slate-100 flex items-center justify-end gap-3 bg-slate-50/50 rounded-b-xl">
              <Button onClick={() => setIsAddJobTitleModalOpen(false)} variant="outline" className="h-10 px-5 font-semibold text-slate-600 bg-white">Cancel</Button>
              <Button onClick={handleSaveJobTitle} className="h-10 px-6 font-semibold bg-[#1a56db] hover:bg-blue-700 text-white">Save</Button>
            </div>
          </div>
        </div>
      )}

      {/* Add Training Record Modal */}
      {isAddTrainingModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-[600px] flex flex-col animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <h2 className="text-xl font-bold text-slate-800">Add Training Record</h2>
              <button onClick={() => setIsAddTrainingModalOpen(false)} className="text-slate-400 hover:text-slate-700 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="text-sm font-semibold text-slate-700 mb-1.5 block">Employee Name</label>
                  <select value={trainForm.employeeId} onChange={e=>setTrainForm({...trainForm, employeeId: e.target.value})} className="w-full h-10 px-3 py-2 text-sm rounded-md border border-blue-300 ring-2 ring-blue-500/20 bg-blue-50/10 focus:ring-blue-500 text-slate-700">
                    <option value="">Select Employee...</option>
                    {employees.map(e => <option key={e.id} value={e.id}>{e.fullName}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-semibold text-slate-700 mb-1.5 block">Training Title</label>
                  <Input value={trainForm.trainingTitle} onChange={e=>setTrainForm({...trainForm, trainingTitle: e.target.value})} className="h-10" />
                </div>
                <div>
                  <label className="text-sm font-semibold text-slate-700 mb-1.5 block">Provider</label>
                  <Input value={trainForm.provider} onChange={e=>setTrainForm({...trainForm, provider: e.target.value})} className="h-10" />
                </div>
                <div>
                  <label className="text-sm font-semibold text-slate-700 mb-1.5 block">Status</label>
                  <select value={trainForm.status} onChange={e=>setTrainForm({...trainForm, status: e.target.value})} className="w-full h-10 px-3 py-2 text-sm rounded-md border border-slate-200 bg-white shadow-sm outline-none focus:ring-2 focus:ring-blue-500 text-slate-700">
                    <option value="Planned">Planned</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-semibold text-slate-700 mb-1.5 block">Completion Date</label>
                  <Input type="date" value={trainForm.completionDate} onChange={e=>setTrainForm({...trainForm, completionDate: e.target.value})} className="h-10 text-slate-700" />
                </div>
                <div>
                  <label className="text-sm font-semibold text-slate-700 mb-1.5 block">Expiry Date</label>
                  <Input type="date" value={trainForm.expiryDate} onChange={e=>setTrainForm({...trainForm, expiryDate: e.target.value})} className="h-10 text-slate-700" />
                </div>
              </div>
            </div>

            <div className="p-5 border-t border-slate-100 flex items-center justify-end gap-3 bg-slate-50/50 rounded-b-xl">
              <Button onClick={() => setIsAddTrainingModalOpen(false)} variant="outline" className="h-10 px-5 font-semibold text-slate-600 bg-white hover:bg-slate-50">
                Cancel
              </Button>
              <Button onClick={handleSaveTraining} className="h-10 px-6 font-semibold bg-[#1a56db] hover:bg-blue-700 text-white">
                Save
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import React from 'react';

// Organogram Node with Cycle Detection and Prevention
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

  const levelColors = {
    1: 'bg-slate-800 text-white',
    2: 'bg-indigo-600 text-white',
    3: 'bg-sky-500 text-white',
    4: 'bg-emerald-500 text-white'
  };
  const avatarColor = levelColors[employee.hierarchyLevel] || 'bg-blue-500 text-white';
  const cardBg = employee.hierarchyLevel === 1 
    ? 'bg-slate-50 border-slate-300' 
    : employee.hierarchyLevel === 2 
      ? 'bg-indigo-50 border-indigo-200' 
      : 'bg-sky-50 border-sky-200';

  return (
    <div className="flex flex-col items-center relative">
      <div className={`border ${cardBg} shadow-sm rounded-lg p-2.5 w-36 flex flex-col items-center text-center z-10`}>
        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs mb-1 ${avatarColor}`}>
          {employee.fullName ? employee.fullName.split(' ').map(n => n?.[0] || '').join('').substring(0, 2).toUpperCase() : 'U'}
        </div>
        <p className="font-bold text-slate-800 text-[10px] leading-tight truncate w-full">{employee.fullName}</p>
        <p className="text-[9px] text-slate-500 mt-0.5 font-semibold truncate w-full">{employee.position}</p>
      </div>

      {children.length > 0 && (
        <>
          <div className="w-px h-4 bg-slate-300"></div>
          <div className="flex justify-center relative border-t border-slate-300 pt-4">
            {children.map(child => (
              <div key={child.id} className="relative px-1.5 flex flex-col items-center">
                <div className="absolute top-0 -mt-4 w-px h-4 bg-slate-300"></div>
                <OrganogramNode employee={child} allEmployees={allEmployees} visited={currentVisited} />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

// Clean Header for internal pages
const PageHeader = ({ title, profile }) => (
  <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-6 w-full text-[10px] text-slate-400 font-bold tracking-wider uppercase" style={{ fontFamily: "'Sora', sans-serif" }}>
    <div className="flex items-center gap-2">
      {profile?.logoUrl && (
        <img src={profile.logoUrl} alt="" className="h-4 w-auto object-contain" crossOrigin="anonymous" />
      )}
      <span>{profile?.shopName || 'Company Profile'}</span>
    </div>
    <span>{title}</span>
  </div>
);

// Clean Footer for internal pages
const PageFooter = ({ pageNumber, totalPages = 4 }) => (
  <div className="flex items-center justify-between border-t border-slate-200 pt-3 mt-6 w-full text-[9px] text-slate-400 font-semibold uppercase tracking-wider" style={{ fontFamily: "'Sora', sans-serif" }}>
    <span>CONFIDENTIAL & PROPRIETARY — QMS INTERNAL MANUAL</span>
    <span>Page {pageNumber} of {totalPages}</span>
  </div>
);

export default function IsoManualTemplate({ profile, employees, policies, objectives }) {
  // Safe filtering of top level employees
  const topLevelEmployees = (employees || []).filter(e => 
    e.hierarchyLevel === 1 || 
    !e.reportingTo || 
    e.reportingTo === '— None —'
  );

  const totalPages = 4;

  const pageStyle = {
    width: '794px',
    height: '1122px',
    padding: '60px 80px',
    boxSizing: 'border-box',
    margin: '0 auto',
    pageBreakAfter: 'always',
    backgroundColor: '#ffffff',
    fontFamily: "'Manrope', 'Segoe UI', Arial, sans-serif"
  };

  return (
    <div id="iso-manual-template" className="bg-slate-200/50 flex flex-col gap-10 p-10 items-center overflow-auto">
      
      {/* PAGE 1: COVER PAGE */}
      <div className="pdf-page relative flex flex-col justify-between border border-slate-300 shadow-md" style={pageStyle}>
        {/* Top Accent Bar */}
        <div className="absolute top-0 left-0 right-0 h-4 bg-slate-900"></div>
        
        {/* Left Side Accent Line */}
        <div className="absolute top-0 bottom-0 left-0 w-2 bg-slate-800"></div>

        {/* Corporate Title Block */}
        <div className="my-auto flex flex-col items-center text-center px-4">
          {profile?.logoUrl ? (
            <div className="mb-8 p-4 bg-white border border-slate-100 rounded-2xl shadow-sm flex items-center justify-center">
              <img src={profile.logoUrl} alt="Company Logo" className="h-28 w-auto object-contain" crossOrigin="anonymous" />
            </div>
          ) : (
            <div className="h-28 w-28 rounded-2xl bg-slate-100 flex items-center justify-center mb-8 border border-slate-200">
              <span className="text-slate-400 font-bold text-sm">NO LOGO</span>
            </div>
          )}

          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight leading-tight uppercase" style={{ fontFamily: "'Sora', sans-serif" }}>
            {profile?.shopName || 'Company Name'}
          </h1>
          
          <div className="w-16 h-1 bg-indigo-600 my-6"></div>
          
          <h2 className="text-2xl font-bold text-slate-800 tracking-wide">
            Quality Management System Manual
          </h2>
          <p className="text-indigo-600 font-semibold text-sm tracking-widest uppercase mt-2">
            Compliant with ISO 9001:2015
          </p>
        </div>

        {/* Document Control Table */}
        <div className="w-full bg-slate-50 border border-slate-200 rounded-xl p-5" style={{ fontFamily: "'Sora', sans-serif" }}>
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400">Document Title</p>
              <p className="font-bold text-slate-800">QMS Policy & Organization Manual</p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400">Reference Number</p>
              <p className="font-bold text-slate-800">QMS-MAN-001</p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400">Version</p>
              <p className="font-bold text-slate-800">1.0.0 (Rev 0)</p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400">Effective Date</p>
              <p className="font-bold text-slate-800">{new Date().toLocaleDateString()}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400">Prepared By</p>
              <p className="font-bold text-slate-800">QMS Administrator</p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400">Status</p>
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[9px] font-bold tracking-wider uppercase bg-emerald-100 text-emerald-700 mt-0.5">
                Approved & Released
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* PAGE 2: CONTEXT OF THE ORGANIZATION */}
      <div className="pdf-page relative flex flex-col justify-between border border-slate-300 shadow-md" style={pageStyle}>
        <div className="flex flex-col flex-1">
          <PageHeader title="1. Context of the Organization" profile={profile} />
          
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-bold text-slate-900 border-b border-slate-200 pb-1.5 mb-3" style={{ fontFamily: "'Sora', sans-serif" }}>
                1.1 Company Background & Identity
              </h3>
              <p className="text-slate-600 text-xs leading-relaxed whitespace-pre-wrap">
                {profile?.about || 'No company background description is currently available in the organization profile. This section should detail the origin, mission, values, and primary purpose of the company.'}
              </p>
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-900 border-b border-slate-200 pb-1.5 mb-3" style={{ fontFamily: "'Sora', sans-serif" }}>
                1.2 Organization Details
              </h3>
              <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm bg-white">
                <table className="w-full text-left text-xs whitespace-nowrap">
                  <tbody className="divide-y divide-slate-100">
                    <tr className="bg-slate-50/50">
                      <td className="px-5 py-3 font-bold text-slate-500 w-1/3">Core Industry</td>
                      <td className="px-5 py-3 text-slate-700 font-semibold">{profile?.industry || 'N/A'}</td>
                    </tr>
                    <tr>
                      <td className="px-5 py-3 font-bold text-slate-500">Main Offerings</td>
                      <td className="px-5 py-3 text-slate-700 font-semibold whitespace-pre-wrap">{profile?.mainProducts || 'N/A'}</td>
                    </tr>
                    <tr className="bg-slate-50/50">
                      <td className="px-5 py-3 font-bold text-slate-500">Organization Headcount</td>
                      <td className="px-5 py-3 text-slate-700 font-semibold">{profile?.employeeCount || 'N/A'}</td>
                    </tr>
                    <tr>
                      <td className="px-5 py-3 font-bold text-slate-500">Corporate HQ Location</td>
                      <td className="px-5 py-3 text-slate-700 font-semibold">
                        {profile?.city ? `${profile.city}, ${profile.province || ''}` : 'N/A'}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-900 border-b border-slate-200 pb-1.5 mb-3" style={{ fontFamily: "'Sora', sans-serif" }}>
                1.3 Scope of the Quality Management System
              </h3>
              <p className="text-slate-600 text-xs leading-relaxed">
                The Quality Management System (QMS) details documented within this manual encompass all products, services, internal operations, and physical locations controlled by <span className="font-bold text-slate-800">{profile?.shopName || 'the organization'}</span>. All operational processes are structured in alignment with ISO 9001:2015 requirements to achieve high performance, safety, and continuous customer satisfaction.
              </p>
            </div>
          </div>
        </div>
        
        <PageFooter pageNumber={2} totalPages={totalPages} />
      </div>

      {/* PAGE 3: LEADERSHIP, ROLES & POLICIES */}
      <div className="pdf-page relative flex flex-col justify-between border border-slate-300 shadow-md" style={pageStyle}>
        <div className="flex flex-col flex-1">
          <PageHeader title="2. Leadership & QMS Policies" profile={profile} />

          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-bold text-slate-900 border-b border-slate-200 pb-1.5 mb-3.5" style={{ fontFamily: "'Sora', sans-serif" }}>
                2.1 Key Functional QMS Responsibilities
              </h3>
              <div className="grid grid-cols-2 gap-3.5 text-xs">
                <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg flex flex-col">
                  <span className="font-bold text-slate-800 mb-0.5">Top Executive Authority</span>
                  <span className="text-slate-500 text-[11px] font-medium leading-tight">{profile?.topExecutiveTitle || 'Corporate Executive Leader'}</span>
                </div>
                <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg flex flex-col">
                  <span className="font-bold text-slate-800 mb-0.5">Purchasing & Vendor Control</span>
                  <span className="text-slate-500 text-[11px] font-medium leading-tight">{profile?.purchasingRole || 'Procurement Coordinator'}</span>
                </div>
                <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg flex flex-col">
                  <span className="font-bold text-slate-800 mb-0.5">HR & Competency Leader</span>
                  <span className="text-slate-500 text-[11px] font-medium leading-tight">{profile?.hrRole || profile?.trainingRole || 'HR Administrator'}</span>
                </div>
                <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg flex flex-col">
                  <span className="font-bold text-slate-800 mb-0.5">Quality Release Officer</span>
                  <span className="text-slate-500 text-[11px] font-medium leading-tight">{profile?.releaseApproverRole || 'Quality Assurance Supervisor'}</span>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-900 border-b border-slate-200 pb-1.5 mb-3" style={{ fontFamily: "'Sora', sans-serif" }}>
                2.2 Documented Quality Policy
              </h3>
              {(!policies || policies.length === 0) ? (
                <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl text-center">
                  <p className="text-slate-500 text-xs italic">No formal Quality Policy has been registered in the QMS. Please define your policy in the QMS dashboard.</p>
                </div>
              ) : (
                <div className="bg-indigo-50/40 border border-indigo-100 p-4 rounded-xl">
                  <h4 className="font-bold text-indigo-950 text-xs mb-1">{policies[0].title}</h4>
                  <p className="text-slate-700 text-xs leading-relaxed whitespace-pre-wrap max-h-40 overflow-hidden text-ellipsis">
                    {policies[0].content}
                  </p>
                </div>
              )}
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-900 border-b border-slate-200 pb-1.5 mb-3" style={{ fontFamily: "'Sora', sans-serif" }}>
                2.3 QMS Strategic Objectives
              </h3>
              {(!objectives || objectives.length === 0) ? (
                <p className="text-slate-500 text-xs italic">No specific QMS strategic objectives have been defined yet.</p>
              ) : (
                <div className="space-y-2 max-h-36 overflow-hidden">
                  {objectives.slice(0, 3).map((obj) => (
                    <div key={obj.id} className="flex justify-between items-center border border-slate-100 p-2.5 rounded-lg bg-white shadow-sm">
                      <span className="text-xs font-semibold text-slate-700 truncate pr-4">{obj.objectiveName || obj.description}</span>
                      <span className={`text-[9px] font-bold tracking-wider px-2 py-0.5 rounded-full uppercase shrink-0 ${obj.status === 'On Track' || obj.status === 'Achieved' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'}`}>
                        {obj.status || 'Draft'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <PageFooter pageNumber={3} totalPages={totalPages} />
      </div>

      {/* PAGE 4: ORGANOGRAM */}
      <div className="pdf-page relative flex flex-col justify-between border border-slate-300 shadow-md" style={pageStyle}>
        <div className="flex flex-col flex-1">
          <PageHeader title="3. Organizational Structure" profile={profile} />

          <div>
            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-200 pb-1.5 mb-2" style={{ fontFamily: "'Sora', sans-serif" }}>
              3.1 Corporate Hierarchy Organogram
            </h3>
            <p className="text-slate-500 text-xs mb-8">
              The structure below illustrates the reporting hierarchy and functional reporting lines established to execute key operational QMS procedures.
            </p>
          </div>

          <div className="flex-1 flex items-center justify-center p-4 border border-slate-100 rounded-2xl bg-slate-50/50 shadow-inner overflow-hidden min-h-[450px]">
            {(!employees || employees.length === 0) ? (
              <p className="text-slate-400 text-xs italic">No active employee structure has been added to build the corporate organogram tree.</p>
            ) : (
              <div className="scale-[0.82] origin-center flex flex-col items-center">
                <div className="flex justify-center gap-6">
                  {topLevelEmployees.map(emp => (
                    <OrganogramNode key={emp.id} employee={emp} allEmployees={employees} visited={[]} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <PageFooter pageNumber={4} totalPages={totalPages} />
      </div>

    </div>
  );
}

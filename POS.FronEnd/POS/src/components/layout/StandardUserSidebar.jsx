import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, Package, Store, ArrowLeft, LogOut, Truck, Shield,
  Folder, AlertTriangle, Target, Gauge, Users, Smile, ClipboardCheck, Calendar, CreditCard, Sparkles, Building
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/AuthContext';
import { apiClient } from '@/api/posApi';

const navSections = [
  {
    title: 'GENERAL',
    items: [
      { label: 'Dashboard', path: '/standardUser/dashboard', icon: LayoutDashboard, roles: ['standardUser', 'admin', 'delivery'] },
      { label: 'Companies', path: '/standardUser/companies', icon: Building, roles: ['admin'], isSuperAdminOnly: true },
      { label: 'Company Profile', path: '/standardUser/profile', icon: Store, roles: ['standardUser', 'admin'] },
      { label: 'Products', path: '/standardUser/products', icon: Package, roles: ['standardUser', 'admin'] },
      { label: 'User Approvals', path: '/standardUser/approvals', icon: Shield, roles: ['admin'] },
      { label: 'Delivery Profile', path: '/standardUser/delivery-profile', icon: Truck, roles: ['delivery'] },
    ]
  },
  {
    title: 'QMS MODULES',
    items: [
      { label: 'Document Control', path: '/standardUser/document-control', icon: Folder, roles: ['standardUser', 'admin'] },
      { label: 'NCR Management', path: '/standardUser/ncr-management', icon: AlertTriangle, roles: ['standardUser', 'admin'] },
      { label: 'Policy, Objectives & CO...', path: '/standardUser/policy-objectives', icon: Target, roles: ['standardUser', 'admin'] },
      { label: 'Calibration Control', path: '/standardUser/calibration', icon: Gauge, roles: ['standardUser', 'admin'] },
      { label: 'Supplier Management', path: '/standardUser/supplier-management', icon: Truck, roles: ['standardUser', 'admin'] },
      { label: 'HR Management', path: '/standardUser/hr-management', icon: Users, roles: ['standardUser', 'admin'] },
      { label: 'Customer Satisfaction', path: '/standardUser/customer-satisfaction', icon: Smile, roles: ['standardUser', 'admin'] },
      { label: 'Audit Management', path: '/standardUser/audit-management', icon: ClipboardCheck, roles: ['standardUser', 'admin'] },
      { label: 'Management Review', path: '/standardUser/management-review', icon: Calendar, roles: ['standardUser', 'admin'] },
    ]
  },
  {
    title: 'ACCOUNT',
    items: [
      { label: 'Billing & Plan', path: '/standardUser/billing', icon: CreditCard, roles: ['standardUser', 'admin'] },
      { label: 'Upgrade / Change Plan', path: '/standardUser/upgrade', icon: Sparkles, roles: ['standardUser', 'admin'] },
    ]
  }
];

export default function StandardUserSidebar() {
  const location = useLocation();
  const { user, logout } = useAuth();
  const [deliveryProfileIncomplete, setDeliveryProfileIncomplete] = useState(false);
  const [companyName, setCompanyName] = useState('ISO Standards III');
  const [companies, setCompanies] = useState([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState(localStorage.getItem('iso_selected_company_id') || '');

  useEffect(() => {
    if (user?.isSuperAdmin) {
      apiClient.companies.getAll()
        .then(data => {
          setCompanies(data || []);
        })
        .catch(console.error);
    }
  }, [user]);

  useEffect(() => {
    if (user?.isSuperAdmin) {
      if (selectedCompanyId) {
        apiClient.companies.getById(selectedCompanyId)
          .then(c => {
            if (c && c.name) setCompanyName(c.name);
          })
          .catch(console.error);
      } else {
        setCompanyName('All Companies');
      }
    } else if (user?.company_id) {
      apiClient.companies.getById(user.company_id)
        .then(c => {
          if (c && c.name) setCompanyName(c.name);
        })
        .catch(console.error);
    }
  }, [user, selectedCompanyId]);

  const handleCompanyChange = (e) => {
    const val = e.target.value;
    setSelectedCompanyId(val);
    if (val) {
      localStorage.setItem('iso_selected_company_id', val);
    } else {
      localStorage.removeItem('iso_selected_company_id');
    }
    window.location.reload();
  };

  // Check delivery profile completeness for delivery users
  useEffect(() => {
    if (!user?.id || user?.role !== 'delivery') return;

    // Stop pulsing once user is on the delivery profile page
    if (location.pathname === '/standardUser/delivery-profile') {
      setDeliveryProfileIncomplete(false);
      return;
    }

    let cancelled = false;
    apiClient.auth.getDeliveryProfile(user.id)
      .then((profile) => {
        if (cancelled) return;
        const incomplete = !profile || !profile.vehicleType || !profile.registrationNumber;
        setDeliveryProfileIncomplete(incomplete);
      })
      .catch(() => {
        if (!cancelled) setDeliveryProfileIncomplete(true);
      });

    return () => { cancelled = true; };
  }, [user?.id, user?.role, location.pathname]);

  // Pulse Company Profile link for standardUsers who haven't saved their store yet
  const storeProfileIncomplete = user?.role === 'standardUser' && !user?.branch_id && location.pathname !== '/standardUser/profile';

  return (
    <aside className="w-64 min-h-screen bg-slate-900 border-r border-slate-800 flex flex-col text-slate-300">
      <div className="p-6 pb-2 flex flex-col gap-3">
        <Link to="/home" className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shrink-0 shadow-lg shadow-primary/20 ring-1 ring-white/10 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
            <Shield className="w-5 h-5 text-primary-foreground relative z-10" />
          </div>
          <div className="overflow-hidden">
            <span className="font-heading font-bold text-sm text-white block truncate tracking-tight">{companyName}</span>
            <span className="text-[10px] uppercase tracking-[0.2em] font-medium text-slate-400 block mt-0.5">QMS Portal</span>
          </div>
        </Link>

        {user?.isSuperAdmin && (
          <div className="mt-1 flex flex-col gap-1 border-t border-slate-800 pt-3">
            <label className="text-[9px] font-bold tracking-wider text-slate-500 uppercase">Select Company Context</label>
            <select
              value={selectedCompanyId}
              onChange={handleCompanyChange}
              className="w-full text-xs font-semibold bg-slate-950 border border-slate-800 text-white rounded-lg p-2 outline-none focus:ring-1 focus:ring-primary cursor-pointer hover:border-slate-700 transition-colors"
            >
              <option value="">— View All Companies —</option>
              {companies.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
        )}
      </div>
      <nav className="flex-1 px-3 space-y-4 overflow-y-auto scrollbar-thin">
        {navSections.map((section) => {
          const filteredItems = section.items.filter(item => {
            if (!user) return false;
            if (item.isSuperAdminOnly && !user.isSuperAdmin) return false;
            if (item.roles) return item.roles.includes(user.role);
            return true;
          });

          if (filteredItems.length === 0) return null;

          return (
            <div key={section.title} className="space-y-1">
              <h4 className="px-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 mt-2">
                {section.title}
              </h4>
              {filteredItems.map(({ label, path, icon: Icon }) => {
                const isDeliveryProfileLink = path === '/standardUser/delivery-profile';
                const isStoreProfileLink = path === '/standardUser/profile';
                const shouldPulse = (isDeliveryProfileLink && deliveryProfileIncomplete)
                  || (isStoreProfileLink && storeProfileIncomplete);
                const active = location.pathname === path;

                return (
                  <Link key={path} to={path} className="relative block">
                    {shouldPulse && (
                      <>
                        <span className="absolute inset-0 rounded-md bg-primary/20 animate-ping" />
                        <span className="absolute top-1 right-2 z-10 flex h-3 w-3">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary/70 opacity-75" />
                          <span className="relative inline-flex rounded-full h-3 w-3 bg-primary" />
                        </span>
                      </>
                    )}
                    <Button
                      variant="ghost"
                      className={cn(
                        'w-full justify-start gap-3 h-10 font-medium relative rounded-xl transition-all duration-200',
                        active 
                          ? 'bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground shadow-md font-bold' 
                          : 'text-slate-400 hover:bg-slate-800 hover:text-white',
                        shouldPulse && 'text-primary hover:text-primary/90'
                      )}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate text-xs">{label}</span>
                    </Button>
                  </Link>
                );
              })}
            </div>
          );
        })}
      </nav>

      <div className="p-3 space-y-1 border-t border-slate-800 bg-slate-950/40">
        {user && (
          <div className="px-3 py-2 mb-2 bg-slate-850/50 rounded-xl text-center border border-slate-800/80">
            <p className="text-xs font-semibold truncate leading-none text-white">{user.full_name || 'User'}</p>
            <p className="text-[9px] text-slate-400 uppercase tracking-widest mt-1 font-bold">
              {user.isSuperAdmin ? 'Super Admin' : user.role}
            </p>
          </div>
        )}
        <Link to="/home">
          <Button variant="ghost" className="w-full justify-start gap-3 h-9 text-xs text-slate-400 hover:bg-slate-800 hover:text-white rounded-xl">
            <ArrowLeft className="w-4 h-4" />
            Back to Main
          </Button>
        </Link>
        <Button
          variant="ghost"
          className="w-full justify-start gap-3 h-9 text-xs text-slate-400 hover:bg-slate-800 hover:text-white rounded-xl"
          onClick={() => logout()}
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </Button>
      </div>
    </aside>
  );
}
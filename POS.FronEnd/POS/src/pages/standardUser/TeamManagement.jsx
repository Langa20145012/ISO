import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/api/posApi';
import { 
  Shield, Mail, User as UserIcon, Eye, Loader2, Users, 
  UserCog, UserCircle, Infinity, Crown, KeyRound, Type, 
  MoreHorizontal, Trash2, XCircle, RefreshCw 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';

export default function TeamManagement() {
  const queryClient = useQueryClient();

  const { data: users, isLoading } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => apiClient.admin.getUsers(),
  });

  const createUserMutation = useMutation({
    mutationFn: (data) => apiClient.admin.createUser(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      toast.success('Invite sent successfully! They will receive an email shortly.');
      setIsAddUserOpen(false);
      setNewUserForm({ name: '', email: '', password: '', role: 'StandardUser' });
    },
    onError: (err) => {
      const errorMsg = err.response?.data?.errors 
        ? Object.values(err.response.data.errors).flat().join(', ') 
        : err.message || 'Failed to send invite';
      toast.error(errorMsg);
    }
  });

  const toggleApprovalMutation = useMutation({
    mutationFn: (userId) => apiClient.admin.toggleApproveUser(userId),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      toast.success(data.isApproved ? 'Access restored successfully.' : 'Access revoked successfully.');
    },
    onError: (err) => toast.error(err.message || 'Failed to update access status')
  });

  const deleteUserMutation = useMutation({
    mutationFn: (userId) => apiClient.admin.deleteUser(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      toast.success('User deleted successfully.');
    },
    onError: (err) => toast.error(err.message || 'Failed to delete user')
  });

  const resendInviteMutation = useMutation({
    mutationFn: (userId) => apiClient.admin.resendInvite(userId),
    onSuccess: () => toast.success('New invite email sent successfully!'),
    onError: (err) => toast.error(err.message || 'Failed to resend invite')
  });

  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [newUserForm, setNewUserForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'StandardUser'
  });

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <Loader2 className="w-8 h-8 text-primary animate-spin mb-4" />
        <p className="text-muted-foreground font-medium animate-pulse">Loading team members...</p>
      </div>
    );
  }

  // Filter to show only relevant roles
  const teamMembers = users?.filter(u => 
    ['StandardUser', 'Owner', 'ExternalAuditor', 'Consultant'].includes(u.role)
  ) || [];

  const handleCreateUser = () => {
    if (!newUserForm.name || !newUserForm.email || !newUserForm.password) {
      toast.error("Please fill out all required fields.");
      return;
    }
    createUserMutation.mutate(newUserForm);
  };

  const getRoleBadge = (role) => {
    switch(role) {
      case 'StandardUser':
      case 'Owner':
        return (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 text-red-500 text-xs font-semibold border border-red-100">
            {role === 'Owner' ? <Crown className="w-3.5 h-3.5" /> : <Shield className="w-3.5 h-3.5" />} 
            {role === 'Owner' ? 'Owner' : 'Standard User'}
          </div>
        );
      case 'ExternalAuditor':
        return (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-600 text-xs font-semibold border border-amber-100">
            <Eye className="w-3.5 h-3.5" /> External Auditor
          </div>
        );
      case 'Consultant':
        return (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-xs font-semibold border border-blue-100">
            <UserIcon className="w-3.5 h-3.5" /> Consultant
          </div>
        );
      default:
        return (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-semibold border border-slate-200">
            {role}
          </div>
        );
    }
  };

  return (
    <div className="w-full space-y-8 animate-in fade-in duration-500">
      
      <div>
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-xl bg-foreground/5 flex items-center justify-center shadow-inner">
            <Users className="w-5 h-5 text-foreground/80" />
          </div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">Team Management</h2>
        </div>
        <p className="text-sm text-muted-foreground ml-[52px]">
          Invite team members and manage their access to this company's QMS.
        </p>
      </div>

      {/* Role Descriptions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl border border-blue-500/20 bg-blue-500/5 hover:bg-blue-500/10 transition-colors duration-300">
          <div className="flex items-center gap-2 mb-3">
            <UserCog className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h3 className="font-bold text-blue-900 dark:text-blue-300">Consultant</h3>
          </div>
          <p className="text-sm text-blue-800/80 dark:text-blue-300/80 leading-relaxed">
            Full access — can manage the entire QMS on behalf of the company.
          </p>
        </div>
        <div className="p-6 rounded-2xl border border-green-500/20 bg-green-500/5 hover:bg-green-500/10 transition-colors duration-300">
          <div className="flex items-center gap-2 mb-3">
            <UserCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
            <h3 className="font-bold text-green-900 dark:text-green-300">Standard User</h3>
          </div>
          <p className="text-sm text-green-800/80 dark:text-green-300/80 leading-relaxed">
            Normal access — can view and edit data but has limited admin capabilities.
          </p>
        </div>
        <div className="p-6 rounded-2xl border border-amber-500/20 bg-amber-500/5 hover:bg-amber-500/10 transition-colors duration-300">
          <div className="flex items-center gap-2 mb-3">
            <Eye className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            <h3 className="font-bold text-amber-900 dark:text-amber-300">External Auditor</h3>
          </div>
          <p className="text-sm text-amber-800/80 dark:text-amber-300/80 leading-relaxed">
            View-only — can read all modules and reports. Cannot edit, delete, or generate documents.
          </p>
        </div>
      </div>

      {/* ── Main Grid ── */}
      <div className="bg-white rounded-[24px] border border-slate-200 shadow-sm overflow-hidden flex flex-col">
        <div className="px-6 py-5 flex items-center justify-between">
          <h2 className="text-xl font-heading font-black text-slate-900 tracking-tight">Team Members</h2>
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-slate-500">{teamMembers.length} members</span>
            <Button 
              onClick={() => setIsAddUserOpen(true)}
              className="rounded-full bg-[#1e3250] text-white hover:bg-slate-800 shadow-sm h-9 px-4 text-sm"
            >
              Add Team Member
            </Button>
          </div>
        </div>

        <div className="w-full overflow-x-auto border-t border-slate-200/60">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-[#1e3250] text-white">
              <tr>
                <th className="px-6 py-4 font-semibold">Email</th>
                <th className="px-6 py-4 font-semibold">Role</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">Expiry</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {teamMembers.map((member) => (
                <tr key={member.id} className={`hover:bg-slate-50/50 transition-colors ${!member.isApproved ? 'opacity-60' : ''}`}>
                  <td className="px-6 py-5 font-medium text-slate-700">
                    <div className="flex flex-col">
                      <span>{member.email}</span>
                      <span className="text-xs text-slate-400 font-normal">{member.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    {getRoleBadge(member.role)}
                  </td>
                  <td className="px-6 py-5">
                    {member.isApproved ? (
                      <div className="inline-flex items-center px-3 py-1 rounded-full bg-emerald-50 text-emerald-500 text-xs font-semibold border border-emerald-100">
                        Active
                      </div>
                    ) : (
                      <div className="inline-flex items-center px-3 py-1 rounded-full bg-amber-50 text-amber-600 text-xs font-semibold border border-amber-100">
                        Revoked / Pending
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-5 text-slate-500 font-medium">
                    {member.role === 'ExternalAuditor' ? (
                      <span className="text-amber-600">25-May-2026</span>
                    ) : (
                      <span className="flex items-center gap-1.5"><span className="text-lg leading-none">∞</span> Permanent</span>
                    )}
                  </td>
                  <td className="px-6 py-5 text-right">
                    {member.role === 'Owner' ? (
                      <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider pr-2">Protected</span>
                    ) : (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-slate-100 rounded-full">
                            <MoreHorizontal className="w-4 h-4 text-slate-500" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-40 rounded-xl">
                          <DropdownMenuItem 
                            onClick={() => toggleApprovalMutation.mutate(member.id)}
                            className="flex items-center gap-2 cursor-pointer"
                          >
                            <XCircle className="w-4 h-4 text-amber-500" />
                            <span>{member.isApproved ? 'Revoke Access' : 'Restore Access'}</span>
                          </DropdownMenuItem>
                          
                          <DropdownMenuItem 
                            onClick={() => resendInviteMutation.mutate(member.id)}
                            className="flex items-center gap-2 cursor-pointer"
                          >
                            <RefreshCw className="w-4 h-4 text-blue-500" />
                            <span>Resend Invite</span>
                          </DropdownMenuItem>

                          <DropdownMenuItem 
                            onClick={() => {
                              if (window.confirm(`Are you sure you want to permanently delete ${member.name}?`)) {
                                deleteUserMutation.mutate(member.id);
                              }
                            }}
                            className="flex items-center gap-2 text-red-600 hover:text-red-700 hover:bg-red-50 cursor-pointer focus:text-red-700 focus:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                            <span>Delete User</span>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </td>
                </tr>
              ))}
              {teamMembers.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                    No team members found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Add Team Member Popup ── */}
      <Dialog open={isAddUserOpen} onOpenChange={setIsAddUserOpen}>
        <DialogContent className="sm:max-w-[480px] p-8 gap-6 rounded-[24px]">
          <DialogHeader>
            <DialogTitle className="font-heading font-black text-2xl text-slate-900 tracking-tight">Add Team Member</DialogTitle>
          </DialogHeader>

          <div className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Full Name</label>
              <div className="relative">
                <Input 
                  type="text"
                  placeholder="John Doe" 
                  value={newUserForm.name}
                  onChange={e => setNewUserForm({...newUserForm, name: e.target.value})}
                  className="h-11 rounded-xl border-slate-200 bg-white shadow-sm pr-11 focus-visible:ring-1 focus-visible:ring-slate-300"
                />
                <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                  <Type className="w-4 h-4" />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Email Address</label>
              <div className="relative">
                <Input 
                  type="email"
                  placeholder="member@company.com" 
                  value={newUserForm.email}
                  onChange={e => setNewUserForm({...newUserForm, email: e.target.value})}
                  className="h-11 rounded-xl border-slate-200 bg-white shadow-sm pr-11 focus-visible:ring-1 focus-visible:ring-slate-300"
                />
                <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-emerald-500">
                  <Mail className="w-4 h-4 opacity-80" />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Initial Password</label>
              <div className="relative">
                <Input 
                  type="password"
                  placeholder="Minimum 6 characters" 
                  value={newUserForm.password}
                  onChange={e => setNewUserForm({...newUserForm, password: e.target.value})}
                  className="h-11 rounded-xl border-slate-200 bg-white shadow-sm pr-11 focus-visible:ring-1 focus-visible:ring-slate-300"
                />
                <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-blue-500">
                  <KeyRound className="w-4 h-4 opacity-80" />
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <label className="text-sm font-bold text-slate-700">Assign Role</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'Consultant', label: 'Consultant', icon: UserIcon },
                  { id: 'StandardUser', label: 'Standard User', icon: Shield },
                  { id: 'ExternalAuditor', label: 'External Auditor', icon: Eye }
                ].map((role) => {
                  const isSelected = newUserForm.role === role.id;
                  return (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => setNewUserForm({ ...newUserForm, role: role.id })}
                      className={`flex flex-col items-center justify-center gap-2 h-24 rounded-xl border transition-all duration-200 ${
                        isSelected 
                          ? 'bg-[#1e3250] border-[#1e3250] text-white shadow-md' 
                          : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <role.icon className={`w-5 h-5 ${isSelected ? 'opacity-100' : 'opacity-70'}`} />
                      <span className={`text-[11px] font-bold uppercase tracking-wider text-center px-1 ${isSelected ? 'text-white' : 'text-slate-500'}`}>
                        {role.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 rounded-xl bg-blue-50/50 border border-blue-100 text-blue-600">
              <div className="text-lg leading-none font-bold">∞</div>
              <p className="text-sm font-medium">
                {newUserForm.role === 'ExternalAuditor' 
                  ? 'External Auditor access expires automatically after 12 months.'
                  : `${newUserForm.role === 'Consultant' ? 'Consultant' : 'Standard User'} access is permanent until manually revoked.`}
              </p>
            </div>
          </div>

          <DialogFooter className="sm:justify-start">
            <Button 
              onClick={handleCreateUser} 
              disabled={createUserMutation.isPending}
              className="h-11 px-8 rounded-xl bg-slate-300 text-slate-600 hover:bg-slate-400 hover:text-white font-bold transition-colors w-full sm:w-auto"
            >
              {createUserMutation.isPending ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : <Mail className="w-4 h-4 mr-2" />}
              Send Invite
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
}

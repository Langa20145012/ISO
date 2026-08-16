import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/api/posApi';
import { Shield, CheckCircle2, XCircle, Store, Truck, User, Loader2, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';

const PAGE_SIZE = 5;

const UserTable = ({ users, type, toggleApprovalMutation }) => {
  const [currentPage, setCurrentPage] = useState(1);

  // Reset to first page when data changes (like search filtering)
  React.useEffect(() => {
    setCurrentPage(1);
  }, [users]);

  if (!users || users.length === 0) {
    return (
      <div className="p-8 text-center text-muted-foreground bg-muted/20 rounded-xl border border-dashed">
        No {type} found.
      </div>
    );
  }

  const totalPages = Math.ceil(users.length / PAGE_SIZE);
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const paginatedUsers = users.slice(startIndex, startIndex + PAGE_SIZE);

  return (
    <div className="flex flex-col gap-4">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-muted-foreground uppercase bg-muted/50">
            <tr>
              <th className="px-4 py-3 font-medium rounded-tl-xl">User Details</th>
              <th className="px-4 py-3 font-medium">Profile Info</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium rounded-tr-xl text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {paginatedUsers.map(u => (
              <tr key={u.id} className="hover:bg-muted/20 transition-colors">
                <td className="px-4 py-3">
                  <div className="font-semibold text-foreground">{u.name}</div>
                  <div className="text-xs text-muted-foreground">{u.email}</div>
                </td>
                <td className="px-4 py-3">
                  {u.profileInfo ? (
                    <span className="font-medium text-foreground">{u.profileInfo}</span>
                  ) : (
                    <span className="text-muted-foreground text-xs italic">Profile not completed</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  {u.isApproved ? (
                    <Badge className="bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 border-0 gap-1.5 shadow-none">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Approved
                    </Badge>
                  ) : (
                    <Badge className="bg-orange-500/10 text-orange-600 hover:bg-orange-500/20 border-0 gap-1.5 shadow-none">
                      <XCircle className="w-3.5 h-3.5" /> Pending
                    </Badge>
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  <Button 
                    size="sm" 
                    variant={u.isApproved ? 'outline' : 'default'}
                    className={`gap-2 ${!u.isApproved && 'bg-emerald-600 hover:bg-emerald-700'}`}
                    onClick={() => toggleApprovalMutation.mutate(u.id)}
                    disabled={toggleApprovalMutation.isPending}
                  >
                    {u.isApproved ? 'Revoke Access' : 'Approve User'}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-2 py-2 border-t border-border/50">
          <span className="text-sm text-muted-foreground">
            Showing <span className="font-medium text-foreground">{startIndex + 1}</span> to <span className="font-medium text-foreground">{Math.min(startIndex + PAGE_SIZE, users.length)}</span> of <span className="font-medium text-foreground">{users.length}</span>
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="h-8 w-8 p-0"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <span className="text-sm font-medium px-2">Page {currentPage} of {totalPages}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="h-8 w-8 p-0"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default function AdminApprovals() {
  const queryClient = useQueryClient();

  const { data: users, isLoading } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => apiClient.admin.getUsers(),
  });

  const toggleApprovalMutation = useMutation({
    mutationFn: (userId) => apiClient.admin.toggleApproveUser(userId),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      toast.success(data.isApproved ? 'User approved successfully' : 'User access revoked');
    },
    onError: (err) => {
      toast.error(err.message || 'Failed to update user approval status');
    }
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <Loader2 className="w-8 h-8 text-primary animate-spin mb-4" />
        <p className="text-muted-foreground font-medium animate-pulse">Loading users...</p>
      </div>
    );
  }

  const lowerQuery = searchQuery.toLowerCase();

  const filterUser = (u, roleName) => {
    if (u.role?.toLowerCase() !== roleName.toLowerCase()) return false;
    
    if (statusFilter === 'approved' && !u.isApproved) return false;
    if (statusFilter === 'pending' && u.isApproved) return false;

    if (lowerQuery) {
      const matchName = u.name?.toLowerCase().includes(lowerQuery);
      const matchEmail = u.email?.toLowerCase().includes(lowerQuery);
      const matchProfile = u.profileInfo?.toLowerCase().includes(lowerQuery);
      if (!matchName && !matchEmail && !matchProfile) return false;
    }

    return true;
  };

  // Filter standardUsers (buyers don't need approval)
  const standardUsers = users?.filter(u => filterUser(u, 'standardUser')) || [];



  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
          <Shield className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-heading font-bold tracking-tight">User Approvals</h1>
          <p className="text-muted-foreground">Manage platform access for users.</p>
        </div>
        <div className="ml-auto">
          <Link to="/standardUser/register-user">
            <Button className="gap-2">
              <UserPlus className="w-4 h-4" /> Add User
            </Button>
          </Link>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 max-w-2xl">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, email, or store/vehicle..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 border-border/50 bg-card focus-visible:ring-1"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-md border border-input bg-card px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        >
          <option value="all">All Statuses</option>
          <option value="approved">Approved</option>
          <option value="pending">Pending</option>
        </select>
      </div>

      <div className="grid gap-6">
        {/* StandardUsers Section */}
        <div className="bg-card border rounded-2xl shadow-sm overflow-hidden">
          <div className="p-4 border-b bg-muted/10 flex items-center gap-2">
            <Store className="w-4 h-4 text-primary" />
            <h2 className="font-heading font-semibold text-lg">Standard Users</h2>
            <Badge variant="secondary" className="ml-2">{standardUsers.length}</Badge>
          </div>
          <div className="p-4">
            <UserTable users={standardUsers} type="standardUsers" toggleApprovalMutation={toggleApprovalMutation} />
          </div>
        </div>
      </div>
    </div>
  );
}

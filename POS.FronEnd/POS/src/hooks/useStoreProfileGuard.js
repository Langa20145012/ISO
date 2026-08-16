import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { useToast } from '@/hooks/use-toast';

/**
 * Guard hook for standardUser-only pages (Dashboard, Products, Orders).
 * If the logged-in user is a standardUser (not delivery/admin) and has no store profile
 * (detected by absence of branch_id), redirects to /standardUser/profile with a toast.
 */
export function useStoreProfileGuard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    // Only enforce for standardUser role â€” delivery and admin are exempt
    if (!user || user.role !== 'standardUser') return;

    if (!user.branch_id) {
      toast({
        title: 'Set up your store first',
        description: 'Please complete your store profile before accessing this page.',
        variant: 'destructive',
      });
      navigate('/standardUser/profile');
    }
  }, [user?.id, user?.branch_id, user?.role]);
}

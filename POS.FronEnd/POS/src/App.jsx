import { Toaster } from "@/components/ui/toaster"
import { Toaster as SonnerToaster } from "sonner"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ProtectedRoute from '@/components/ProtectedRoute';
import { CartProvider } from '@/context/CartContext';
import GlobalChatWidget from '@/components/chat/GlobalChatWidget';

import Login from '@/pages/Login';
import Register from '@/pages/Register';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';

import BuyerLayout from '@/components/layout/BuyerLayout';
import StandardUserLayout from '@/components/layout/StandardUserLayout';
import Landing from '@/pages/Landing';
import Home from '@/pages/Home';
import Shop from '@/pages/Shop';
import ProductDetail from '@/pages/ProductDetail';
import BuyerProfile from '@/pages/BuyerProfile';
import StandardUserDashboard from '@/pages/standardUser/Dashboard';
import StandardUserStoreProfile from '@/pages/standardUser/StoreProfile';
import StandardUserProducts from '@/pages/standardUser/Products';
import DeliveryProfile from '@/pages/standardUser/DeliveryProfile';
import AdminApprovals from '@/pages/standardUser/AdminApprovals';

import DocumentControl from '@/pages/qms/DocumentControl';
import NcrManagement from '@/pages/qms/NcrManagement';
import NcrView from '@/pages/qms/NcrView';
import PublicNcr from '@/pages/qms/PublicNcr';
import PolicyObjectives from '@/pages/qms/PolicyObjectives';
import CalibrationControl from '@/pages/qms/CalibrationControl';
import SupplierManagement from '@/pages/qms/SupplierManagement';
import HrManagement from '@/pages/qms/HrManagement';
import CustomerSatisfaction from '@/pages/qms/CustomerSatisfaction';
import AuditManagement from '@/pages/qms/AuditManagement';
import AuditReportEditor from '@/pages/qms/AuditReportEditor';
import ManagementReview from '@/pages/qms/ManagementReview';
import ManagementReviewDetails from '@/pages/qms/ManagementReviewDetails';
import BillingPlan from '@/pages/qms/BillingPlan';
import UpgradePlan from '@/pages/qms/UpgradePlan';
import PublicSurvey from '@/pages/qms/PublicSurvey';
import CompaniesList from '@/pages/superAdmin/CompaniesList';
import AdminRegisterUser from '@/pages/standardUser/AdminRegisterUser';

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
      </div>
    );
  }

  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      navigateToLogin();
      return null;
    }
  }

  return (
    <CartProvider>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/ncr/:token" element={<PublicNcr />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/survey/:token" element={<PublicSurvey />} />

        <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
          {/* Buyer routes */}
          <Route element={<BuyerLayout />}>
            <Route path="/home" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/profile" element={<BuyerProfile />} />
          </Route>

          {/* StandardUser routes */}
          <Route element={<StandardUserLayout />}>
            <Route path="/standardUser/dashboard" element={<StandardUserDashboard />} />
            <Route path="/standardUser/companies" element={<CompaniesList />} />
            <Route path="/standardUser/profile" element={<StandardUserStoreProfile />} />
            <Route path="/standardUser/products" element={<StandardUserProducts />} />
            <Route path="/standardUser/delivery-profile" element={<DeliveryProfile />} />
            <Route path="/standardUser/approvals" element={<AdminApprovals />} />
            <Route path="/standardUser/register-user" element={<AdminRegisterUser />} />
            
            {/* QMS modules routes */}
            <Route path="/standardUser/document-control" element={<DocumentControl />} />
            <Route path="/standardUser/ncr-management" element={<NcrManagement />} />
            <Route path="/standardUser/ncr-management/:id" element={<NcrView />} />
            <Route path="/standardUser/policy-objectives" element={<PolicyObjectives />} />
            <Route path="/standardUser/calibration" element={<CalibrationControl />} />
            <Route path="/standardUser/supplier-management" element={<SupplierManagement />} />
            <Route path="/standardUser/hr-management" element={<HrManagement />} />
            <Route path="/standardUser/customer-satisfaction" element={<CustomerSatisfaction />} />
            <Route path="/standardUser/audit-management" element={<AuditManagement />} />
            <Route path="/standardUser/audit-reports/:id" element={<AuditReportEditor />} />
            <Route path="/standardUser/management-review" element={<ManagementReview />} />
            <Route path="/standardUser/management-review/:id" element={<ManagementReviewDetails />} />
            <Route path="/standardUser/billing" element={<BillingPlan />} />
            <Route path="/standardUser/upgrade" element={<UpgradePlan />} />
          </Route>
        </Route>

        <Route path="*" element={<PageNotFound />} />
      </Routes>
      <GlobalChatWidget />
    </CartProvider>
  );
};

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router basename={import.meta.env.PROD ? '/ISO' : '/'}>
          <AuthenticatedApp />
        </Router>
        <Toaster />
        <SonnerToaster position="top-right" richColors />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App

import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import "./App.css";
import { Auth } from "./pages/Auth";
import Index from "./pages/Index";
import Landing from "./pages/Landing";
import { TenantLanding } from "./pages/TenantLanding";
import NonConformities from "./pages/NonConformities";
import { Documents } from "./pages/Documents";
import Indicators from "./pages/Indicators";
import RisksOpportunities from "./pages/RisksOpportunities";
import { CalibrationManagement } from "./pages/CalibrationManagement";
import { CompetenceManagement } from "./pages/CompetenceManagement";
import Suppliers from "./pages/Suppliers";
import ManagementReview from "./pages/ManagementReview";
import { SwotAnalysisPage } from "./pages/SwotAnalysis";
import { MaintenanceManagement } from "./pages/MaintenanceManagement";
import CustomerSatisfaction from "./pages/CustomerSatisfaction";
import { UsersDashboard } from "./pages/UsersDashboard";
import { UsersManagementPage } from "./pages/UsersManagementPage";
import { TestUsers } from "./pages/TestUsers";
import { UsersSimple } from "./pages/UsersSimple";
import { Audits } from "./pages/Audits";
import { MediaManagement } from "./pages/MediaManagement";
import { Settings } from "./pages/Settings";
import { ProfileSettings } from "./pages/ProfileSettings";
import { ChangeManagement } from "./pages/ChangeManagement";
import { OperationalProcesses } from "./pages/OperationalProcesses";
import { CustomerRequirements } from "./pages/CustomerRequirements";
import { ProductRelease } from "./pages/ProductRelease";
import { AuthProvider } from "./providers/AuthProvider";
import { Toaster } from "./components/ui/toaster";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";
import { Toaster as SonnerToaster } from "sonner";
import { QueryProvider } from "./providers/QueryProvider";
import { Profile } from "./pages/Profile";
import { UserPermissionsPage } from "./pages/UserPermissionsPage";
import { PartnerEmbedSettings } from './pages/PartnerEmbedSettings';
import { ErrorBoundary } from "@/components/app/ErrorBoundary";
import PaymentSuccess from "./pages/payment/PaymentSuccess";
import PaymentFailure from "./pages/payment/PaymentFailure";
import PaymentPending from "./pages/payment/PaymentPending";
import PlanPurchase from "./pages/PlanPurchase";
import VerifyInvite from "./pages/VerifyInvite";
import CompanyClientsPage from "./pages/CompanyClients";

// Admin pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import EmailTemplates from "./pages/admin/EmailTemplates";
import Helpdesk from "./pages/admin/Helpdesk";
import AdminSettings from "./pages/admin/AdminSettings";
import ClientsList from "./pages/admin/ClientsList";
import NewClient from "./pages/admin/NewClient";
import PlansManagement from "./pages/admin/PlansManagement";
import CouponsManagement from "./pages/admin/CouponsManagement";
import TrialPeriods from "./pages/admin/TrialPeriods";
import BillingDashboard from "./pages/admin/BillingDashboard";
import PaymentsManagement from "./pages/admin/PaymentsManagement";
import ReportsManagement from "./pages/admin/ReportsManagement";
import PartnersManagementPage from "./pages/admin/PartnersManagement";
import PartnerCommissionsPage from "./pages/admin/PartnerCommissions";
import SchedulesPage from "./pages/admin/Schedules";

// Partner pages
import { PartnerDashboard } from "./pages/PartnerDashboard";
import { PartnerProfile } from "./pages/PartnerProfile";
import { PartnerNewClient } from "./pages/PartnerNewClient";
import { PartnerRoute } from "./components/auth/PartnerRoute";

function App() {
  return (
    <Router>
      <QueryProvider>
        <AuthProvider>
          <ErrorBoundary>
            <Routes>
            {/* Public routes */}
            <Route path="/" element={<Landing />} />
            <Route path="/:tenantId" element={<TenantLanding />} />
            <Route path="/auth/*" element={<Auth />} />
            <Route path="/plan-purchase" element={<PlanPurchase />} />
            <Route path="/payment/success" element={<PaymentSuccess />} />
            <Route path="/payment/failure" element={<PaymentFailure />} />
            <Route path="/payment/pending" element={<PaymentPending />} />
            <Route path="/verify-invite" element={<VerifyInvite />} />
            <Route path="/company-clients" element={<ProtectedRoute><CompanyClientsPage /></ProtectedRoute>} />
            
            {/* Protected app routes */}
            <Route path="/dashboard" element={<ProtectedRoute><Index /></ProtectedRoute>} />
            <Route path="/non-conformities" element={<ProtectedRoute><NonConformities /></ProtectedRoute>} />
            <Route path="/documents" element={<ProtectedRoute><Documents /></ProtectedRoute>} />
            <Route path="/indicators" element={<ProtectedRoute><Indicators /></ProtectedRoute>} />
            <Route path="/risks-opportunities" element={<ProtectedRoute><RisksOpportunities /></ProtectedRoute>} />
            <Route path="/calibration" element={<ProtectedRoute><CalibrationManagement /></ProtectedRoute>} />
            <Route path="/competence" element={<ProtectedRoute><CompetenceManagement /></ProtectedRoute>} />
            <Route path="/suppliers" element={<ProtectedRoute><Suppliers /></ProtectedRoute>} />
            <Route path="/management-review" element={<ProtectedRoute><ManagementReview /></ProtectedRoute>} />
            <Route path="/swot-analysis" element={<ProtectedRoute><SwotAnalysisPage /></ProtectedRoute>} />
            <Route path="/maintenance" element={<ProtectedRoute><MaintenanceManagement /></ProtectedRoute>} />
            <Route path="/customer-satisfaction" element={<ProtectedRoute><CustomerSatisfaction /></ProtectedRoute>} />
            
            {/* User management routes */}
            <Route path="/users-dashboard" element={<ProtectedRoute><UsersDashboard /></ProtectedRoute>} />
            <Route path="/users" element={<ProtectedRoute><UsersManagementPage /></ProtectedRoute>} />
            <Route path="/users-simple" element={<ProtectedRoute><UsersSimple /></ProtectedRoute>} />
            <Route path="/test-users" element={<TestUsers />} />
            <Route path="/users/permissions/:id" element={<ProtectedRoute><UserPermissionsPage /></ProtectedRoute>} />
            
            <Route path="/audits" element={<ProtectedRoute><Audits /></ProtectedRoute>} />
            <Route path="/media" element={<ProtectedRoute><MediaManagement /></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            <Route path="/profile-settings" element={<ProtectedRoute><ProfileSettings /></ProtectedRoute>} />
            <Route path="/change-management" element={<ProtectedRoute><ChangeManagement /></ProtectedRoute>} />
            <Route path="/operational-processes" element={<ProtectedRoute><OperationalProcesses /></ProtectedRoute>} />
            <Route path="/customer-requirements" element={<ProtectedRoute><CustomerRequirements /></ProtectedRoute>} />
            <Route path="/product-release" element={<ProtectedRoute><ProductRelease /></ProtectedRoute>} />
            
            {/* Partner routes */}
            <Route path="/partner/dashboard" element={
              <PartnerRoute>
                <PartnerDashboard />
              </PartnerRoute>
            } />
            <Route path="/partner/profile" element={
              <PartnerRoute>
                <PartnerProfile />
              </PartnerRoute>
            } />
            <Route path="/partner/new-client" element={
              <PartnerRoute>
                <PartnerNewClient />
              </PartnerRoute>
            } />
            
            {/* Admin SaaS routes */}
            <Route path="/admin" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
            <Route path="/admin/clients" element={<ProtectedRoute><ClientsList /></ProtectedRoute>} />
            <Route path="/admin/clients/new" element={<ProtectedRoute><NewClient /></ProtectedRoute>} />
            <Route path="/admin/plans" element={<ProtectedRoute><PlansManagement /></ProtectedRoute>} />
            <Route path="/admin/coupons" element={<ProtectedRoute><CouponsManagement /></ProtectedRoute>} />
            <Route path="/admin/trial-periods" element={<ProtectedRoute><TrialPeriods /></ProtectedRoute>} />
            <Route path="/admin/billing" element={<ProtectedRoute><BillingDashboard /></ProtectedRoute>} />
            <Route path="/admin/payments" element={<ProtectedRoute><PaymentsManagement /></ProtectedRoute>} />
            <Route path="/admin/reports" element={<ProtectedRoute><ReportsManagement /></ProtectedRoute>} />
            <Route path="/admin/email-templates" element={<ProtectedRoute><EmailTemplates /></ProtectedRoute>} />
            <Route path="/admin/helpdesk" element={<ProtectedRoute><Helpdesk /></ProtectedRoute>} />
            <Route path="/admin/settings" element={<ProtectedRoute><AdminSettings /></ProtectedRoute>} />
            <Route path="/admin/partners" element={<ProtectedRoute><PartnersManagementPage /></ProtectedRoute>} />
            <Route path="/admin/partner-commissions" element={<ProtectedRoute><PartnerCommissionsPage /></ProtectedRoute>} />
            <Route path="/admin/schedules" element={<ProtectedRoute><SchedulesPage /></ProtectedRoute>} />
            
            {/* Redirects */}
            <Route path="/partner/embed-settings" element={<PartnerEmbedSettings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            <Toaster />
            <SonnerToaster position="top-right" />
          </ErrorBoundary>
        </AuthProvider>
      </QueryProvider>
    </Router>
  );
}

export default App;

import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { pagesConfig } from './pages.config'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ReceiveEquipment from './pages/ReceiveEquipment';
import CreateUnit from './pages/CreateUnit';
import Search from './pages/Search';
import QRLabels from './pages/QRLabels';
import Checkin from './pages/Checkin';
import Evaluation from './pages/Evaluation';
import Workplans from './pages/Workplans';
import Approvals from './pages/Approvals';
import ShopFloor from './pages/ShopFloor';
import FinalQA from './pages/FinalQA';
import TeamManagement from './pages/TeamManagement';
import SettingsPage from './pages/SettingsPage';
import UsedInventory from './pages/UsedInventory';
import UsedUnitDetail from './pages/UsedUnitDetail';
import AddUsedUnit from './pages/AddUsedUnit';
import AirtableSync from './pages/AirtableSync';
import EquipmentTypeTemplates from './pages/EquipmentTypeTemplates';
import TemplateCoverageReport from './pages/TemplateCoverageReport';
import ReconDashboard from './pages/ReconDashboard';
import ReconPlanPage from './pages/ReconPlanPage';
import WorkBoard from './pages/WorkBoard';
import PartsBoard from './pages/PartsBoard';
import PartsAndBlockers from './pages/PartsAndBlockers';
import MyJobs from './pages/MyJobs';
import UnitDocuments from './pages/UnitDocuments';
import UnitIssues from './pages/UnitIssues';
import ReconWorkOrderCanvas from './pages/ReconWorkOrderCanvas';
import ReconWorkOrders from './pages/ReconWorkOrders';

const { Pages, Layout, mainPage } = pagesConfig;
const mainPageKey = mainPage ?? Object.keys(Pages)[0];
const MainPage = mainPageKey ? Pages[mainPageKey] : <></>;

const LayoutWrapper = ({ children, currentPageName }) => Layout ?
  <Layout currentPageName={currentPageName}>{children}</Layout>
  : <>{children}</>;

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  // Show loading spinner while checking app public settings or auth
  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  // Handle authentication errors
  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      // Redirect to login automatically
      navigateToLogin();
      return null;
    }
  }

  // Render the main app
  return (
    <Routes>
      <Route path="/" element={
        <LayoutWrapper currentPageName={mainPageKey}>
          <MainPage />
        </LayoutWrapper>
      } />
      {Object.entries(Pages).map(([path, Page]) => (
        <Route
          key={path}
          path={`/${path}`}
          element={
            <LayoutWrapper currentPageName={path}>
              <Page />
            </LayoutWrapper>
          }
        />
      ))}
      <Route path="/ReceiveEquipment" element={<LayoutWrapper currentPageName="ReceiveEquipment"><ReceiveEquipment /></LayoutWrapper>} />
      <Route path="/CreateUnit" element={<LayoutWrapper currentPageName="CreateUnit"><CreateUnit /></LayoutWrapper>} />
      <Route path="/Search" element={<LayoutWrapper currentPageName="Search"><Search /></LayoutWrapper>} />
      <Route path="/QRLabels" element={<LayoutWrapper currentPageName="QRLabels"><QRLabels /></LayoutWrapper>} />
      <Route path="/Checkin" element={<LayoutWrapper currentPageName="Checkin"><Checkin /></LayoutWrapper>} />
      <Route path="/Evaluation" element={<LayoutWrapper currentPageName="Evaluation"><Evaluation /></LayoutWrapper>} />
      <Route path="/Workplans" element={<LayoutWrapper currentPageName="Workplans"><Workplans /></LayoutWrapper>} />
      <Route path="/Approvals" element={<LayoutWrapper currentPageName="Approvals"><Approvals /></LayoutWrapper>} />
      <Route path="/ShopFloor" element={<LayoutWrapper currentPageName="ShopFloor"><ShopFloor /></LayoutWrapper>} />
      <Route path="/FinalQA" element={<LayoutWrapper currentPageName="FinalQA"><FinalQA /></LayoutWrapper>} />
      <Route path="/TeamManagement" element={<LayoutWrapper currentPageName="TeamManagement"><TeamManagement /></LayoutWrapper>} />
      <Route path="/Settings" element={<LayoutWrapper currentPageName="Settings"><SettingsPage /></LayoutWrapper>} />
      <Route path="/UsedInventory" element={<LayoutWrapper currentPageName="UsedInventory"><UsedInventory /></LayoutWrapper>} />
      <Route path="/UsedUnitDetail" element={<LayoutWrapper currentPageName="UsedUnitDetail"><UsedUnitDetail /></LayoutWrapper>} />
      <Route path="/AddUsedUnit" element={<LayoutWrapper currentPageName="AddUsedUnit"><AddUsedUnit /></LayoutWrapper>} />
      <Route path="/AirtableSync" element={<LayoutWrapper currentPageName="AirtableSync"><AirtableSync /></LayoutWrapper>} />
      <Route path="/EquipmentTypeTemplates" element={<LayoutWrapper currentPageName="EquipmentTypeTemplates"><EquipmentTypeTemplates /></LayoutWrapper>} />
      <Route path="/TemplateCoverageReport" element={<LayoutWrapper currentPageName="TemplateCoverageReport"><TemplateCoverageReport /></LayoutWrapper>} />
      <Route path="/ReconDashboard" element={<LayoutWrapper currentPageName="ReconDashboard"><ReconDashboard /></LayoutWrapper>} />
      <Route path="/ReconPlanPage" element={<LayoutWrapper currentPageName="ReconPlanPage"><ReconPlanPage /></LayoutWrapper>} />
      <Route path="/WorkBoard" element={<LayoutWrapper currentPageName="WorkBoard"><WorkBoard /></LayoutWrapper>} />
      <Route path="/PartsBoard" element={<LayoutWrapper currentPageName="PartsBoard"><PartsBoard /></LayoutWrapper>} />
      <Route path="/MyJobs" element={<LayoutWrapper currentPageName="MyJobs"><MyJobs /></LayoutWrapper>} />
      <Route path="/UnitDocuments" element={<LayoutWrapper currentPageName="UnitDocuments"><UnitDocuments /></LayoutWrapper>} />
      <Route path="/UnitIssues" element={<LayoutWrapper currentPageName="UnitIssues"><UnitIssues /></LayoutWrapper>} />
      <Route path="/PartsAndBlockers" element={<LayoutWrapper currentPageName="PartsAndBlockers"><PartsAndBlockers /></LayoutWrapper>} />
      <Route path="/ReconWorkOrderCanvas" element={<LayoutWrapper currentPageName="ReconWorkOrderCanvas"><ReconWorkOrderCanvas /></LayoutWrapper>} />
      <Route path="/ReconWorkOrders" element={<LayoutWrapper currentPageName="ReconWorkOrders"><ReconWorkOrders /></LayoutWrapper>} />
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};


function App() {

  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App
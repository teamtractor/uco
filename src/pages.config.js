/**
 * pages.config.js - Page routing configuration
 * 
 * This file is AUTO-GENERATED. Do not add imports or modify PAGES manually.
 * Pages are auto-registered when you create files in the ./pages/ folder.
 * 
 * THE ONLY EDITABLE VALUE: mainPage
 * This controls which page is the landing page (shown when users visit the app).
 * 
 * Example file structure:
 * 
 *   import HomePage from './pages/HomePage';
 *   import Dashboard from './pages/Dashboard';
 *   import Settings from './pages/Settings';
 *   
 *   export const PAGES = {
 *       "HomePage": HomePage,
 *       "Dashboard": Dashboard,
 *       "Settings": Settings,
 *   }
 *   
 *   export const pagesConfig = {
 *       mainPage: "HomePage",
 *       Pages: PAGES,
 *   };
 * 
 * Example with Layout (wraps all pages):
 *
 *   import Home from './pages/Home';
 *   import Settings from './pages/Settings';
 *   import __Layout from './Layout.jsx';
 *
 *   export const PAGES = {
 *       "Home": Home,
 *       "Settings": Settings,
 *   }
 *
 *   export const pagesConfig = {
 *       mainPage: "Home",
 *       Pages: PAGES,
 *       Layout: __Layout,
 *   };
 *
 * To change the main page from HomePage to Dashboard, use find_replace:
 *   Old: mainPage: "HomePage",
 *   New: mainPage: "Dashboard",
 *
 * The mainPage value must match a key in the PAGES object exactly.
 */
import AdminQRAssign from './pages/AdminQRAssign';
import Analytics from './pages/Analytics';
import Approvals from './pages/Approvals';
import CreateUnit from './pages/CreateUnit';
import CustomerView from './pages/CustomerView';
import Dashboard from './pages/Dashboard';
import Evaluation from './pages/Evaluation';
import FinalQA from './pages/FinalQA';
import Home from './pages/Home';
import ImportUnits from './pages/ImportUnits';
import InviteTeam from './pages/InviteTeam';
import QRLabelManagement from './pages/QRLabelManagement';
import QRLabels from './pages/QRLabels';
import ReceivingStation from './pages/ReceivingStation';
import ScanFindUnit from './pages/ScanFindUnit';
import Search from './pages/Search';
import Settings from './pages/Settings';
import SettingsPage from './pages/SettingsPage';
import ShopFloor from './pages/ShopFloor';
import Team from './pages/Team';
import TeamManagement from './pages/TeamManagement';
import UnitCard from './pages/UnitCard';
import UnitScan from './pages/UnitScan';
import Workplans from './pages/Workplans';
import Checkin from './pages/Checkin';
import ReceiveEquipment from './pages/ReceiveEquipment';
import __Layout from './Layout.jsx';


export const PAGES = {
    "AdminQRAssign": AdminQRAssign,
    "Analytics": Analytics,
    "Approvals": Approvals,
    "CreateUnit": CreateUnit,
    "CustomerView": CustomerView,
    "Dashboard": Dashboard,
    "Evaluation": Evaluation,
    "FinalQA": FinalQA,
    "Home": Home,
    "ImportUnits": ImportUnits,
    "InviteTeam": InviteTeam,
    "QRLabelManagement": QRLabelManagement,
    "QRLabels": QRLabels,
    "ReceivingStation": ReceivingStation,
    "ScanFindUnit": ScanFindUnit,
    "Search": Search,
    "Settings": Settings,
    "SettingsPage": SettingsPage,
    "ShopFloor": ShopFloor,
    "Team": Team,
    "TeamManagement": TeamManagement,
    "UnitCard": UnitCard,
    "UnitScan": UnitScan,
    "Workplans": Workplans,
    "Checkin": Checkin,
    "ReceiveEquipment": ReceiveEquipment,
}

export const pagesConfig = {
    mainPage: "Settings",
    Pages: PAGES,
    Layout: __Layout,
};
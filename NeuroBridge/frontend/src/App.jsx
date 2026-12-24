import {Routes,Route,Navigate,Outlet,Link} from 'react-router-dom'
import {AuthProvider,useAuth} from './context/AuthContext'
import {PreferencesProvider} from './context/PreferencesContext'
import {AudioProvider} from './context/AudioContext'
import {Loading,ErrorNotice} from './components/UI'
import AppLayout from './components/AppLayout'
import LandingPage from './pages/LandingPage'
import AuthPage from './pages/AuthPage'
import OnboardingPage from './pages/OnboardingPage'
import DashboardPage from './pages/DashboardPage'
import PlannerPage from './pages/PlannerPage'
import TasksPage from './pages/TasksPage'
import FocusPage from './pages/FocusPage'
import RoutinePage from './pages/RoutinePage'
import SensoryPage from './pages/SensoryPage'
import CommunicationPage from './pages/CommunicationPage'
import ReadingPage from './pages/ReadingPage'
import JournalPage from './pages/JournalPage'
import RelaxPage from './pages/RelaxPage'
import AccountPage from './pages/AccountPage'
import './styles/Workspace.css'
function Protected({onboarding=false}){const {user,loading,error,refresh}=useAuth();if(loading)return <main className="standalone"><Loading text="Opening NeuroBridge…"/></main>;if(error&&!user)return <main className="standalone"><ErrorNotice error={error}/><button className="btn-nb primary" onClick={refresh}>Retry connection</button> <Link to="/">Home</Link></main>;if(!user)return <Navigate to="/login" replace/>;if(!onboarding&&user.onboardingStatus==='pending')return <Navigate to="/onboarding" replace/>;return <Outlet/>}
function Guest({mode}){const {loading}=useAuth();return loading?<main className="standalone"><Loading/></main>:<AuthPage mode={mode}/>}
export default function App(){return <AuthProvider><PreferencesProvider><AudioProvider><Routes>
 <Route path="/" element={<LandingPage/>}/><Route path="/login" element={<Guest mode="login"/>}/><Route path="/register" element={<Guest mode="register"/>}/>
 <Route element={<Protected onboarding/>}><Route path="/onboarding" element={<OnboardingPage/>}/></Route>
 <Route element={<Protected/>}><Route path="/app" element={<AppLayout/>}><Route index element={<DashboardPage/>}/><Route path="planner" element={<PlannerPage/>}/><Route path="tasks" element={<TasksPage/>}/><Route path="focus" element={<FocusPage/>}/><Route path="routine" element={<RoutinePage/>}/><Route path="sensory" element={<SensoryPage/>}/><Route path="communication" element={<CommunicationPage/>}/><Route path="reading" element={<ReadingPage/>}/><Route path="journal" element={<JournalPage/>}/><Route path="relax" element={<RelaxPage/>}/><Route path="account" element={<AccountPage/>}/><Route path="*" element={<Navigate to="/app" replace/>}/></Route></Route>
 <Route path="*" element={<main className="standalone"><h1>Page not found</h1><Link to="/">Return home</Link></main>}/>
 </Routes></AudioProvider></PreferencesProvider></AuthProvider>}

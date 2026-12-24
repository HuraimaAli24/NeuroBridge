import {useEffect,useState} from 'react'
import {NavLink,Outlet,Link,useNavigate,useLocation} from 'react-router-dom'
import {Brain,LayoutDashboard,CalendarDays,Timer,ListChecks,CalendarClock,SlidersHorizontal,MessagesSquare,BookOpen,NotebookPen,Flower2,UserCircle,LogOut,Menu,X,ArrowUpRight} from 'lucide-react'
import {useAuth} from '../context/AuthContext'
import {usePreferences} from '../context/PreferencesContext'
import {request,errorMessage} from '../services/api'
import {ErrorNotice} from './UI'
import {AudioBar} from './AudioControls'
export const tools=[
  {key:'planner',label:'My Planner',icon:CalendarDays,path:'/app/planner',description:'A flexible plan for your day'},
  {key:'focus',label:'Focus Studio',icon:Timer,path:'/app/focus',description:'Work on one thing at a time'},
  {key:'tasks',label:'My Tasks',icon:ListChecks,path:'/app/tasks',description:'Break work into smaller steps'},
  {key:'routine',label:'Routine Assistant',icon:CalendarClock,path:'/app/routine',description:'Build a daily rhythm'},
  {key:'sensory',label:'Sensory Support',icon:SlidersHorizontal,path:'/app/sensory',description:'Make your interface comfortable'},
  {key:'communication',label:'Communication',icon:MessagesSquare,path:'/app/communication',description:'Express what you need'},
  {key:'reading',label:'Reading & Learning',icon:BookOpen,path:'/app/reading',description:'Read at your own pace'},
  {key:'journal',label:'Personal Journal',icon:NotebookPen,path:'/app/journal',description:'A private place for thoughts'},
  {key:'relax',label:'Relax & Enjoy',icon:Flower2,path:'/app/relax',description:'Choose a gentle activity'}
]
function RoutineNotice(){
  const {prefs}=usePreferences()
  const [notice,setNotice]=useState('')
  useEffect(()=>{
    if(!prefs.reminders){setNotice('');return}
    let active=true;const seen=new Set();let routines=[]
    async function load(){try{routines=await request('GET','/routines')||[]}catch{/* reminders optional */}}
    function check(){
      if(!active)return
      const now=new Date(),day=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][now.getDay()],minute=now.getHours()*60+now.getMinutes(),date=now.toDateString()
      for(const r of routines){if(!r.enabled||!r.reminders||!r.days?.includes(day))continue
        for(const s of r.steps){if(s.done&&r.completionDate===now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0'))continue
          const [h,m]=s.time.split(':').map(Number),delta=h*60+m-minute,key=r._id+s._id+date
          if(delta>=0&&delta<=5&&!seen.has(key)){seen.add(key);setNotice((delta?'In '+delta+' min: ':'Now: ')+s.title);return}
        }
      }
    }
    load().then(check);const id=setInterval(()=>load().then(check),60000)
    return()=>{active=false;clearInterval(id)}
  },[prefs.reminders])
  return notice?<div className="notice reminder" role="status"><span>{notice}</span><Link to="/app/routine">Routine</Link><button className="icon-btn" type="button" onClick={()=>setNotice('')} aria-label="Dismiss reminder"><X size={18}/></button></div>:null
}
export default function AppLayout(){
  const {user,logout}=useAuth(),{prefs,error:prefError}=usePreferences(),navigate=useNavigate(),location=useLocation()
  const [open,setOpen]=useState(false),[error,setError]=useState('')
  const links=prefs.enabledModules.map(k=>tools.find(t=>t.key===k)).filter(Boolean)
  useEffect(()=>{setOpen(false);window.scrollTo(0,0)},[location.pathname])
  async function signOut(){try{await logout();navigate('/',{replace:true})}catch(e){setError(errorMessage(e))}}
  return <div className="workspace">
    <a className="skip-link" href="#workspace-main">Skip to main content</a>
    <aside className={'workspace-sidebar '+(open?'sidebar-open':'')}>
      <Link to="/app" className="brand"><Brain size={32}/> NeuroBridge</Link>
      <nav aria-label="Workspace navigation">
        <NavLink end to="/app"><LayoutDashboard size={20}/> My Space</NavLink>
        <div className="nav-section">Your tools</div>
        {links.map(t=><NavLink key={t.key} to={t.path}><t.icon size={20}/>{t.label}</NavLink>)}
        <div className="nav-section">Account</div>
        {!links.some(t=>t.key==='sensory')&&<NavLink to="/app/sensory"><SlidersHorizontal size={20}/> Preferences</NavLink>}
        <NavLink to="/app/account"><UserCircle size={20}/> Account & privacy</NavLink>
      </nav>
      <button className="sidebar-signout" onClick={signOut}><LogOut size={18}/> Sign out</button>
    </aside>
    <div className="workspace-content">
      <header className="workspace-top"><button className="icon-btn mobile-menu" onClick={()=>setOpen(!open)} aria-label={open?'Close navigation':'Open navigation'} aria-expanded={open}>{open?<X/>:<Menu/>}</button><Link to="/app" className="mobile-brand">NeuroBridge</Link><span className="desktop-crumb">Your personal workspace</span><div className="top-actions"><Link to="/app/sensory" className="icon-btn" aria-label="Accessibility settings"><SlidersHorizontal size={21}/></Link><Link to="/app/account" className="user-avatar" aria-label="Account settings">{user?.name?.slice(0,1).toUpperCase()}</Link></div></header>
      <main id="workspace-main" className="workspace-main" tabIndex={-1}>
        <ErrorNotice error={error||prefError}/><RoutineNotice/><AudioBar/><Outlet/>
      </main>
      <footer className="workspace-footer">NeuroBridge offers everyday support, not diagnosis or treatment. <Link to="/">About <ArrowUpRight size={13}/></Link></footer>
    </div>
  </div>
}

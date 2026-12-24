import {useEffect,useState} from 'react'
import {Link} from 'react-router-dom'
import {ArrowRight,CalendarDays,Timer,ListChecks,Sparkles,Settings2} from 'lucide-react'
import {useAuth} from '../context/AuthContext'
import {usePreferences} from '../context/PreferencesContext'
import {tools} from '../components/AppLayout'
import {Panel,PageHeader,ErrorNotice,Loading,Empty} from '../components/UI'
import {request,errorMessage} from '../services/api'
import {localDate} from '../utils/helpers'
export default function DashboardPage(){
  const {user}=useAuth(),{prefs}=usePreferences()
  const [data,setData]=useState(null),[error,setError]=useState('')
  useEffect(()=>{Promise.all([request('GET','/tasks'),request('GET','/planner'),request('GET','/onboarding/recommendations')]).then(([tasks,plans,rec])=>setData({tasks,plans,rec})).catch(e=>setError(errorMessage(e)))},[])
  const today=data?.plans.find(p=>p.date===localDate())
  const tasks=data?.tasks||[]
  return <>
    <PageHeader title={'Welcome, '+user.name.split(' ')[0]} description={new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})} action={<Link to="/app/sensory" className="btn-nb secondary"><Settings2 size={18}/> Customize My Space</Link>}/>
    <section className="dashboard-hero"><div><h2>Your day, one step at a time.</h2><p>Start a focus session, check your plan, or choose a quiet break.</p><Link className="btn-nb primary" to="/app/focus">Start focusing <ArrowRight size={18}/></Link></div><div className="hero-motif"><Timer size={74} strokeWidth={1.2}/></div></section>
    <ErrorNotice error={error}/>{!data&&!error&&<Loading/>}
    <div className="dashboard-metrics">
      <Link to="/app/tasks" className="metric"><ListChecks/><div><span>Open tasks</span><strong>{data?tasks.filter(t=>t.status!=='done').length:'—'}</strong></div></Link>
      <Link to="/app/planner" className="metric"><CalendarDays/><div><span>Today's plan</span><strong>{today?today.steps.filter(s=>s.done).length+' / '+today.steps.length:'Not set'}</strong></div></Link>
      <Link to="/app/focus" className="metric"><Timer/><div><span>Focus tools</span><strong>Ready</strong></div></Link>
    </div>
    <div className="dashboard-columns">
      <Panel title="Today's planner" action={<Link to="/app/planner">View planner <ArrowRight size={15}/></Link>}>
        {today?<ol className="plan-preview">{today.steps.slice(0,6).map(s=><li key={s._id}><div><strong className={s.done?'completed':''}>{s.title}</strong><span>{s.type}</span></div><b>{s.duration} min</b></li>)}</ol>:<Empty>No plan for today. <Link to="/app/planner">Create a plan</Link> or <Link to="/onboarding">review your answers</Link>.</Empty>}
      </Panel>
      <Panel title="Recommended for you" action={<Link to="/onboarding">Update answers</Link>}>
        {data?.rec.recommendations.slice(0,4).map((r,i)=><Link className="recommendation-row" to={tools.find(t=>t.key===r.module)?.path||'/app'} key={i}><Sparkles size={20}/><div><strong>{r.title}</strong><p>{r.reason}</p></div><ArrowRight size={16}/></Link>)}
      </Panel>
    </div>
    <Panel title="Your tools" action={<Link to="/app/sensory">Choose and reorder</Link>}>
      <div className="tool-grid">{prefs.enabledModules.map(key=>tools.find(t=>t.key===key)).filter(Boolean).map(t=><Link className="tool-card" key={t.key} to={t.path}><div className="tool-icon"><t.icon size={24}/></div><div><h3>{t.label}</h3><p>{t.description}</p></div><ArrowRight size={18}/></Link>)}</div>
      {!prefs.enabledModules.length&&<Empty>Choose tools in your accessibility settings.</Empty>}
    </Panel>
  </>
}

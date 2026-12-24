import {useEffect,useState} from 'react'
import {Link,useNavigate} from 'react-router-dom'
import {Brain,ArrowLeft,ArrowRight,Check,ClipboardList} from 'lucide-react'
import {useAuth} from '../context/AuthContext'
import {usePreferences} from '../context/PreferencesContext'
import {request,errorMessage} from '../services/api'
import {ErrorNotice,Field,Loading,Toggle} from '../components/UI'
import {localDate,titleCase} from '../utils/helpers'
const questions=[
  {key:'goals',title:'What would you like support with?',description:'Choose as many or as few as you like.',labels:{focus:'Staying focused',study:'Studying effectively',organization:'Organizing tasks',routine:'Daily routines',communication:'Communicating my needs',reading:'Reading and learning',relaxation:'Making time to unwind'}},
  {key:'challenges',title:'What can make everyday tasks harder?',description:'Choose the experiences that feel relevant to you.'},
  {key:'interests',title:'What do you enjoy?',description:'We can suggest optional breaks that match your interests.'},
  {key:'workStyle',title:'How do you like to work?',description:'Your preferred way of working matters.'},
  {key:'comfort',title:'What helps you feel comfortable?',description:'These preferences can guide your workspace.'}
]
const initial={goals:[],challenges:[],interests:[],workStyle:[],comfort:[],focusMinutes:20,breakMinutes:5,availableMinutes:60,startTime:'09:00'}
export default function OnboardingPage(){
  const {user,setUser}=useAuth(),{save}=usePreferences(),navigate=useNavigate()
  const [step,setStep]=useState(0),[answers,setAnswers]=useState(initial),[options,setOptions]=useState(null),[result,setResult]=useState(null),[error,setError]=useState(''),[busy,setBusy]=useState(false),[applyPrefs,setApplyPrefs]=useState(false)
  useEffect(()=>{request('GET','/onboarding').then(d=>{setOptions(d.options);if(d.profile)setAnswers(Object.fromEntries(Object.entries(initial).map(([k,v])=>[k,d.profile[k]??v])))}).catch(e=>setError(errorMessage(e)))},[])
  function toggle(key,val){setAnswers(a=>({...a,[key]:a[key].includes(val)?a[key].filter(x=>x!==val):[...a[key],val]}))}
  async function submit(skip=false){
    setBusy(true);setError('')
    try{
      const data=await request('PUT','/onboarding',{...(skip?initial:answers),status:skip?'skipped':'completed'})
      setUser(u=>({...u,onboardingStatus:skip?'skipped':'completed'}))
      if(skip){navigate('/app',{replace:true});return}
      setResult(data);setStep(6)
    }catch(e){setError(errorMessage(e))}finally{setBusy(false)}
  }
  async function accept(){
    setBusy(true);setError('')
    try{
      if(applyPrefs){const c=answers.comfort;await save({...(c.includes('large-text')?{fontSize:20}:{}),...(c.includes('cool-colors')?{theme:'blue'}:{}),...(c.includes('warm-colors')?{theme:'peach'}:{}),...(c.includes('reduced-motion')?{reducedMotion:true}:{}),...(c.includes('minimal')?{lowStimulation:true}:{}),...(c.includes('silence')?{preferredAudio:[]}:c.includes('gentle-audio')?{preferredAudio:['rain','water']}:{} )})}
      await request('POST','/planner',{title:'My suggested plan',date:localDate(),startTime:result.startTime,source:'suggested',steps:result.steps})
      navigate('/app/planner',{replace:true})
    }catch(e){setError(errorMessage(e))}finally{setBusy(false)}
  }
  const q=questions[step]
  return <main className="onboard-wrap">
    <header className="onboard-top"><Link to="/app" className="brand"><Brain size={32}/> NeuroBridge</Link><button className="btn-nb ghost" disabled={busy} onClick={()=>user.onboardingStatus==='pending'?submit(true):navigate('/app')}>{user.onboardingStatus==='pending'?'Skip onboarding':'Back to My Space'}</button></header>
    <section className="onboard-panel">
      <ErrorNotice error={error}/>
      {!options?<Loading text="Loading your preferences…"/>:step<6?<>
        <p className="muted">Step {step+1} of 6</p><progress value={step+1} max={6} aria-label="Questionnaire progress"/>
        {q?<><h1>{q.title}</h1><p>{q.description}</p><div className="option-grid">
          {options[q.key].map(v=><button type="button" key={v} className={'option '+(answers[q.key].includes(v)?'selected':'')} aria-pressed={answers[q.key].includes(v)} onClick={()=>toggle(q.key,v)}><span>{q.labels?.[v]||titleCase(v)}</span>{answers[q.key].includes(v)&&<Check size={20}/>}</button>)}
        </div></>:<><h1>Set your own pace</h1><p>Choose a starting point. You can change plans and timers later.</p><div className="form-grid">
          <Field label="Time available (minutes)"><input type="number" min={15} max={480} value={answers.availableMinutes} onChange={e=>setAnswers({...answers,availableMinutes:Number(e.target.value)})}/></Field>
          <Field label="Preferred start time"><input type="time" value={answers.startTime} onChange={e=>setAnswers({...answers,startTime:e.target.value})}/></Field>
          <Field label="Focus session (minutes)"><input type="number" min={2} max={90} value={answers.focusMinutes} onChange={e=>setAnswers({...answers,focusMinutes:Number(e.target.value)})}/></Field>
          <Field label="Break (minutes)"><input type="number" min={1} max={30} value={answers.breakMinutes} onChange={e=>setAnswers({...answers,breakMinutes:Number(e.target.value)})}/></Field>
        </div></>}
        <div className="onboard-actions"><button className="btn-nb secondary" disabled={step===0||busy} onClick={()=>setStep(s=>s-1)}><ArrowLeft size={17}/> Back</button><button className="btn-nb primary" disabled={busy} onClick={()=>step===5?submit():setStep(s=>s+1)}>{busy?'Creating…':step===5?'Create my suggested plan':'Continue'} <ArrowRight size={17}/></button></div>
        <p className="muted small-text">Optional questions, not a diagnostic assessment. Your answers can be changed later.</p>
      </>:<>
        <div className="section-emblem"><ClipboardList size={30}/></div><h1>Here's your suggested planner</h1><p>Based on your choices. You can edit, skip or replace every item.</p>
        <div className="recommendation-grid">{result.recommendations.map((r,i)=><article className="soft-card" key={i}><strong>{r.title}</strong><p>{r.reason}</p></article>)}</div>
        <ol className="plan-preview">{result.steps.map((s,i)=><li key={i}><div><strong>{s.title}</strong><span>{s.details}</span></div><b>{s.duration} min</b></li>)}</ol>
        <Toggle checked={applyPrefs} onChange={setApplyPrefs}>Apply suggested comfort settings to my workspace</Toggle>
        <div className="onboard-actions"><button className="btn-nb secondary" disabled={busy} onClick={()=>navigate('/app')}>Continue without saving</button><button className="btn-nb primary" disabled={busy} onClick={accept}>Save my plan <ArrowRight size={18}/></button></div>
      </>}
    </section>
  </main>
}

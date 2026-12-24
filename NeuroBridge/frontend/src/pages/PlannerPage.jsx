import {useState} from 'react'
import {Link} from 'react-router-dom'
import {Plus,ArrowUp,ArrowDown,CalendarDays} from 'lucide-react'
import {useResource} from '../hooks/useResource'
import {request,errorMessage} from '../services/api'
import {PageHeader,Panel,Field,Toggle,DeleteButton,ResourceStatus,ErrorNotice,Empty} from '../components/UI'
import {localDate,displayDate,safeAction,withoutId} from '../utils/helpers'
function stepTime(p,i){const [h,m]=(p.startTime||'09:00').split(':').map(Number);const minutes=h*60+m+p.steps.slice(0,i).reduce((n,x)=>n+x.duration,0);return String(Math.floor(minutes/60)%24).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0')+(minutes>=1440?' +day':'')}
const blank=()=>({title:'',details:'',duration:15,type:'task',activityKey:'',done:false})
export default function PlannerPage(){
  const r=useResource('/planner')
  const [draft,setDraft]=useState(null),[error,setError]=useState(''),[suggesting,setSuggesting]=useState(false),[rec,setRec]=useState([])
  const newPlan=()=>setDraft({title:'My daily plan',date:localDate(),startTime:'09:00',source:'custom',steps:[blank()]})
  async function suggest(){
    setSuggesting(true);setError('')
    try{const result=await request('GET','/onboarding/recommendations');setRec(result.recommendations);setDraft({title:'My suggested plan',date:localDate(),startTime:result.startTime,source:'suggested',steps:result.steps})}
    catch(e){setError(errorMessage(e))}finally{setSuggesting(false)}
  }
  function editStep(i,patch){setDraft(d=>({...d,steps:d.steps.map((s,j)=>i===j?{...s,...patch}:s)}))}
  function move(i,by){setDraft(d=>{const steps=[...d.steps];[steps[i],steps[i+by]]=[steps[i+by],steps[i]];return {...d,steps}})}
  async function submit(e){
    e.preventDefault();setError('')
    try{const fields={title:draft.title,date:draft.date,startTime:draft.startTime||'09:00',source:draft.source,steps:withoutId(draft.steps)};if(draft._id)await r.update(draft._id,fields);else await r.create(fields);setDraft(null);setRec([])}
    catch{}
  }
  return <>
    <PageHeader title="My Planner" description="Make a flexible plan, move activities around and choose what to do next." action={<div className="actions"><button className="btn-nb secondary" onClick={suggest} disabled={suggesting}>{suggesting?'Creating…':'Suggest a plan'}</button><button className="btn-nb primary" onClick={newPlan}><Plus size={18}/> New plan</button></div>}/>
    <ErrorNotice error={error}/><ResourceStatus resource={r}/>
    {draft&&<Panel title={draft._id?'Edit plan':'Create a plan'}><form className="form-stack" onSubmit={submit}>
      {rec.length>0&&<div className="notice">Suggestions are based on your optional answers. <Link to="/onboarding">Change preferences</Link>.</div>}
      <div className="form-grid"><Field label="Plan name"><input required maxLength={180} value={draft.title} onChange={e=>setDraft({...draft,title:e.target.value})}/></Field><Field label="Date"><input required type="date" value={draft.date} onChange={e=>setDraft({...draft,date:e.target.value})}/></Field><Field label="Start time"><input required type="time" value={draft.startTime||'09:00'} onChange={e=>setDraft({...draft,startTime:e.target.value})}/></Field></div>
      {draft.steps.map((s,i)=><div className="edit-step" key={i}><div className="row-fields"><Field label={'Activity '+(i+1)}><input required maxLength={180} value={s.title} onChange={e=>editStep(i,{title:e.target.value})}/></Field><Field label="Minutes"><input required type="number" min={1} max={240} value={s.duration} onChange={e=>editStep(i,{duration:Number(e.target.value)})}/></Field><Field label="Type"><select value={s.type} onChange={e=>editStep(i,{type:e.target.value})}>{['task','focus','break','routine','review'].map(t=><option key={t}>{t}</option>)}</select></Field></div><Field label="Notes (optional)"><input maxLength={500} value={s.details||''} onChange={e=>editStep(i,{details:e.target.value})}/></Field><div className="actions"><button type="button" className="btn-nb secondary small" disabled={i===0} onClick={()=>move(i,-1)} aria-label="Move activity up"><ArrowUp size={16}/></button><button type="button" className="btn-nb secondary small" disabled={i===draft.steps.length-1} onClick={()=>move(i,1)} aria-label="Move activity down"><ArrowDown size={16}/></button><button type="button" className="btn-nb danger small" onClick={()=>setDraft(d=>({...d,steps:d.steps.filter((_,j)=>i!==j)}))}>Remove</button></div></div>)}
      <button type="button" className="btn-nb secondary" disabled={draft.steps.length>=40} onClick={()=>setDraft(d=>({...d,steps:[...d.steps,blank()]}))}><Plus size={17}/> Add activity</button>
      <div className="actions"><button className="btn-nb primary" disabled={r.busy||!draft.steps.length}>Save plan</button><button type="button" className="btn-nb ghost" onClick={()=>{setDraft(null);setRec([])}}>Cancel</button></div>
    </form></Panel>}
    <div className="record-grid">{r.items.map(p=><Panel key={p._id} title={p.title} action={<CalendarDays size={20}/>}>
      <p className="muted">{displayDate(p.date)} · {p.steps.reduce((n,s)=>n+s.duration,0)} minutes · {p.steps.filter(s=>s.done).length}/{p.steps.length} complete</p>
      <progress value={p.steps.filter(s=>s.done).length} max={Math.max(1,p.steps.length)} aria-label="Plan completion"/>
      <div className="check-list">{p.steps.map((s,i)=><div key={s._id||i} className="plan-item"><Toggle checked={s.done} onChange={v=>safeAction(()=>r.update(p._id,{steps:p.steps.map((x,j)=>j===i?{...x,done:v}:x)}))()}><span className="time-label">{stepTime(p,i)} · </span><span className={s.done?'completed':''}>{s.title}</span> <small className="muted">({s.duration} min)</small></Toggle>{s.details&&<p>{s.details}</p>}{s.type==='focus'&&<Link to={'/app/focus?minutes='+s.duration+'&task='+encodeURIComponent(s.title)}>Open Focus Studio</Link>}{s.type==='break'&&<Link to={s.activityKey==='journal'?'/app/journal':s.activityKey==='reading'?'/app/reading':'/app/relax'+(s.activityKey?'?activity='+s.activityKey:'')}>Open break activity</Link>}</div>)}</div>
      <div className="actions"><button className="btn-nb secondary small" onClick={()=>setDraft(p)}>Edit</button><DeleteButton disabled={r.busy} onClick={safeAction(()=>r.remove(p._id))}/></div>
    </Panel>)}</div>
    {!r.loading&&!r.items.length&&!draft&&<Empty>No plans yet. Create one or get an interest-based suggestion.</Empty>}
  </>
}

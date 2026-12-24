import {useState} from 'react'
import {Plus} from 'lucide-react'
import {useResource} from '../hooks/useResource'
import {PageHeader,Panel,Field,Toggle,DeleteButton,ResourceStatus,Empty} from '../components/UI'
import {safeAction,displayDate} from '../utils/helpers'
const blank={title:'',description:'',priority:'medium',dueDate:'',status:'todo',subtasks:[]}
export default function TasksPage(){
 const r=useResource('/tasks'),[draft,setDraft]=useState(null),[filter,setFilter]=useState('all'),[step,setStep]=useState('')
 const change=p=>setDraft(d=>({...d,...p}))
 async function submit(e){e.preventDefault();try{const {title,description,priority,dueDate,status,subtasks}=draft;const data={title,description,priority,dueDate:dueDate||null,status,subtasks};if(draft._id)await r.update(draft._id,data);else await r.create(data);setDraft(null)}catch{}}
 const list=r.items.filter(t=>filter==='all'||t.status===filter).sort((a,b)=>({high:0,medium:1,low:2}[a.priority]-({high:0,medium:1,low:2}[b.priority]))||((a.dueDate||'9999').localeCompare(b.dueDate||'9999')))
 return <><PageHeader title="My Tasks" description="Organize what matters. Small steps count." action={<button className="btn-nb primary" onClick={()=>{setDraft({...blank});setStep('')}}><Plus size={18}/> New task</button>}/><ResourceStatus resource={r}/>
 <div className="summary-strip"><strong>{r.items.filter(t=>t.status==='done').length} of {r.items.length} tasks complete</strong><progress max={Math.max(1,r.items.length)} value={r.items.filter(t=>t.status==='done').length} aria-label="Task completion"/></div>
 {draft&&<Panel title={draft._id?'Edit task':'Create task'}><form className="form-stack" onSubmit={submit}>
 <Field label="Task"><input required maxLength={180} value={draft.title} onChange={e=>change({title:e.target.value})}/></Field>
 <Field label="Notes"><textarea maxLength={2000} value={draft.description||''} onChange={e=>change({description:e.target.value})}/></Field>
 <div className="form-grid"><Field label="Priority"><select value={draft.priority} onChange={e=>change({priority:e.target.value})}>{['low','medium','high'].map(t=><option key={t}>{t}</option>)}</select></Field><Field label="Deadline"><input type="date" value={draft.dueDate||''} onChange={e=>change({dueDate:e.target.value})}/></Field></div>
 <h3>Smaller steps</h3>{draft.subtasks.map((s,i)=><div className="inline-row" key={i}><input aria-label={'Step '+(i+1)} required maxLength={180} value={s.title} onChange={e=>change({subtasks:draft.subtasks.map((a,j)=>j===i?{...a,title:e.target.value}:a)})}/><button type="button" className="btn-nb danger small" onClick={()=>change({subtasks:draft.subtasks.filter((_,j)=>j!==i)})}>Remove</button></div>)}
 <div className="inline-row"><input aria-label="New smaller step" value={step} maxLength={180} placeholder="A small first step" onChange={e=>setStep(e.target.value)}/><button type="button" className="btn-nb secondary" disabled={!step.trim()||draft.subtasks.length>=30} onClick={()=>{change({subtasks:[...draft.subtasks,{title:step.trim(),done:false}]});setStep('')}}>Add step</button></div>
 <div className="actions"><button className="btn-nb primary" disabled={r.busy}>Save task</button><button className="btn-nb ghost" type="button" onClick={()=>setDraft(null)}>Cancel</button></div></form></Panel>}
 <div className="filter-row" aria-label="Filter tasks">{[['all','All'],['todo','To do'],['in-progress','In progress'],['done','Completed']].map(([v,l])=><button key={v} className={'chip '+(filter===v?'active':'')} aria-pressed={filter===v} onClick={()=>setFilter(v)}>{l}</button>)}</div>
 <div className="record-grid">{list.map(t=><Panel key={t._id} title={t.title} action={<span className="pill">{t.priority} priority</span>}><p className="muted">{displayDate(t.dueDate)}</p>{t.description&&<p className="preserve">{t.description}</p>}
 <Field label="Status"><select value={t.status} disabled={r.busy} onChange={e=>safeAction(()=>r.update(t._id,{status:e.target.value}))()}><option value="todo">To do</option><option value="in-progress">In progress</option><option value="done">Completed</option></select></Field>
 {t.subtasks.length>0&&<><progress max={t.subtasks.length} value={t.subtasks.filter(s=>s.done).length} aria-label="Step completion"/><div className="check-list">{t.subtasks.map((s,i)=><Toggle key={s._id||i} checked={s.done} onChange={v=>safeAction(()=>r.update(t._id,{subtasks:t.subtasks.map((x,j)=>i===j?{...x,done:v}:x)}))()}><span className={s.done?'completed':''}>{s.title}</span></Toggle>)}</div></>}
 <div className="actions"><button className="btn-nb secondary small" onClick={()=>{setDraft(t);setStep('');window.scrollTo(0,0)}}>Edit</button><DeleteButton disabled={r.busy} onClick={safeAction(()=>r.remove(t._id))}/></div></Panel>)}</div>{!r.loading&&!list.length&&<Empty>No tasks here. Add a manageable first task.</Empty>}</>
}

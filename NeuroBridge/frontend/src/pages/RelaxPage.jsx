import {useState,useEffect,useRef} from 'react'
import {useSearchParams} from 'react-router-dom'
import {Headphones,Flower2,Music2,Puzzle,Palette,ExternalLink,Square} from 'lucide-react'
import {useResource} from '../hooks/useResource'
import {usePreferences} from '../context/PreferencesContext'
import {useAudio} from '../context/AudioContext'
import AudioControls from '../components/AudioControls'
import GentleActivities from '../components/GentleActivities'
import {PageHeader,Panel,ResourceStatus,DeleteButton,Empty} from '../components/UI'
import {safeAction,timerText} from '../utils/helpers'
const categories=[['all','All activities'],['nature','Nature & ambience'],['noise','Noise'],['spiritual','Spiritual listening'],['creative','Creative'],['game','Gentle games']]
const icons={nature:Headphones,noise:Headphones,spiritual:Music2,creative:Palette,game:Puzzle}
export default function RelaxPage(){
 const [params]=useSearchParams(),{prefs}=usePreferences(),a=useAudio(),catalog=useResource('/relax/activities'),history=useResource('/relax/sessions'),[filter,setFilter]=useState('all'),[selected,setSelected]=useState(params.get('activity')||''),[notice,setNotice]=useState('')
 const start=useRef(Date.now()),active=catalog.items.find(x=>x.key===selected)
 useEffect(()=>{start.current=Date.now();setNotice('')},[selected])
 async function saveSession(){if(!active)return;try{await history.create({activityId:active._id,durationSeconds:Math.max(1,Math.min(14400,Math.round((Date.now()-start.current)/1000)))});start.current=Date.now();setNotice('Activity session saved.')}catch{}}
 return <><PageHeader title="Relax & Enjoy" description="Explore something gentle. No pressure, no scores to beat, and no automatic audio." action={<button className="btn-nb secondary" onClick={()=>{a.stop();setNotice('Silence selected.')}}><Square size={16}/> Choose silence</button>}/><ResourceStatus resource={catalog}/><p role="status">{notice}</p>
 {active&&<Panel title={active.title} action={<button className="btn-nb secondary small" onClick={()=>{a.stop();setSelected('')}}>Close activity</button>}><p>{active.description}</p>
 {active.kind==='generated'&&<AudioControls selected={active.key}/>}
 {active.kind==='local'&&<AudioControls local/>}
 {active.kind==='external'&&<><p>Choose a reciter, translation or playback controls on the original site. NeuroBridge does not host or start these recordings.</p><a className="btn-nb primary" href={active.sourceUrl} target="_blank" rel="noreferrer">Open Quran.com <ExternalLink size={16}/></a><p className="muted">For sound on that website, use its own stop and volume controls.</p></>}
 {active.kind==='activity'&&<GentleActivities key={active.key} activity={active.key}/>}
 {prefs.saveActivityHistory&&<button className="btn-nb secondary" disabled={history.busy} onClick={saveSession}>Save optional activity session</button>}<p className="muted small-text">{active.license}</p></Panel>}
 <div className="filter-row">{categories.map(([k,l])=><button key={k} className={'chip '+(filter===k?'active':'')} aria-pressed={filter===k} onClick={()=>setFilter(k)}>{l}</button>)}</div>
 <div className="tool-grid relax-grid">{catalog.items.filter(x=>filter==='all'||x.category===filter).sort((a,b)=>Number(prefs.preferredAudio.includes(b.key))-Number(prefs.preferredAudio.includes(a.key))).map(x=>{const Icon=icons[x.category]||Flower2;return <button key={x.key} className={'tool-card relax-card '+(selected===x.key?'selected':'')} aria-pressed={selected===x.key} onClick={()=>{a.stop();setSelected(x.key);window.scrollTo(0,0)}}><div className="tool-icon"><Icon size={25}/></div><div><h3>{x.title}</h3><p>{x.description}</p></div></button>})}</div>
 {!catalog.loading&&!catalog.items.length&&<Empty>The activity catalog is unavailable. Restart the backend to load it.</Empty>}
 <Panel title="Your activity history" action={<button className="btn-nb danger small" disabled={!history.items.length} onClick={()=>{if(confirm('Delete all activity history?'))safeAction(history.clear)()}}>Clear history</button>}><ResourceStatus resource={history}/><p className="muted">{prefs.saveActivityHistory?'Only sessions you explicitly save appear here.':'Activity history is off. You may enable it in Sensory Support.'}</p>{history.items.map(x=><div className="inline-row soft-card" key={x._id}><span>{catalog.items.find(t=>t._id===x.activityId)?.title||'Activity'} · {timerText(x.durationSeconds)}</span><DeleteButton onClick={safeAction(()=>history.remove(x._id))}/></div>)}</Panel></>
}

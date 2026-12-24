import {useState} from 'react'
import {Volume2,Square} from 'lucide-react'
import {useAudio,sounds} from '../context/AudioContext'
import {usePreferences} from '../context/PreferencesContext'
import {Field,ErrorNotice} from './UI'
export function AudioBar(){const a=useAudio();return a.playing?<div className="audio-bar" role="status"><Volume2 size={20}/><span>Playing: {a.playing}</span><label>Volume <input type="range" min={0} max={100} value={a.volume} onChange={e=>a.changeVolume(+e.target.value)}/></label><button className="btn-nb primary small" onClick={a.stop}><Square size={16}/> Stop sound</button></div>:null}
export default function AudioControls({selected=null,local=false}){
 const a=useAudio(),{prefs}=usePreferences(),[file,setFile]=useState(null),[key,setKey]=useState(prefs.preferredAudio.find(x=>sounds.some(s=>s[0]===x))||'rain')
 return <div className="form-stack"><ErrorNotice error={a.error}/>
 {!local&&<><Field label="Choose a sound"><select value={selected||key} disabled={!!selected} onChange={e=>setKey(e.target.value)}>{sounds.map(([k,l])=><option value={k} key={k}>{l}</option>)}</select></Field><button className="btn-nb secondary" onClick={()=>a.play(selected||key)}><Volume2 size={18}/> Play optional sound</button><small className="muted">Synthetic soundscape, not a recording.</small></>}
 {local&&<><Field label="Choose an audio file you have permission to use"><input type="file" accept="audio/*" onChange={e=>setFile(e.target.files?.[0]||null)}/></Field><button className="btn-nb secondary" disabled={!file} onClick={()=>a.playFile(file)}>Play selected audio</button></>}
 <Field label={'Volume: '+a.volume+'%'}><input type="range" min={0} max={100} value={a.volume} onChange={e=>a.changeVolume(+e.target.value)}/></Field><button className="btn-nb secondary" onClick={a.stop}><Square size={16}/> Stop / silence</button><p className="muted" role="status">{a.playing?'Playing: '+a.playing:'Silence selected'}</p></div>
}

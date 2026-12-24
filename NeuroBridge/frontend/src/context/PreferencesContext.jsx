import {createContext,useContext,useEffect,useState} from 'react'
import {request,errorMessage} from '../services/api'
import {useAuth} from './AuthContext'
export const defaultPrefs={theme:'peach',fontSize:16,fontFamily:'system',reducedMotion:true,lowStimulation:false,readingSpacing:false,preferredAudio:[],enabledModules:['planner','focus','tasks','routine','sensory','communication','reading','journal','relax'],saveFocusHistory:false,saveActivityHistory:false,reminders:false}
const Context=createContext(null)
export function PreferencesProvider({children}){
  const {user}=useAuth()
  const [prefs,setPrefs]=useState(defaultPrefs),[error,setError]=useState(''),[loading,setLoading]=useState(false)
  useEffect(()=>{
    let alive=true;setPrefs(defaultPrefs);setError('')
    if(!user?._id){setLoading(false);return}
    setLoading(true)
    request('GET','/preferences').then(p=>{if(alive)setPrefs({...defaultPrefs,...p})}).catch(e=>{if(alive)setError(errorMessage(e))}).finally(()=>{if(alive)setLoading(false)})
    return ()=>{alive=false}
  },[user?._id])
  useEffect(()=>{
    const root=document.documentElement
    root.dataset.theme=prefs.theme
    root.dataset.motion=prefs.reducedMotion?'reduced':'normal'
    root.dataset.stimulation=prefs.lowStimulation?'low':'normal'
    root.dataset.spacing=prefs.readingSpacing?'wide':'normal'
    root.dataset.font=prefs.fontFamily
    root.style.fontSize=prefs.fontSize+'px'
  },[prefs])
  async function save(changes){const p=await request('PATCH','/preferences',changes);setPrefs({...defaultPrefs,...p});return p}
  return <Context.Provider value={{prefs,save,loading,error}}>{children}</Context.Provider>
}
export const usePreferences=()=>useContext(Context)

import {useCallback,useEffect,useState} from 'react'
import {request,errorMessage} from '../services/api'
export function useResource(path){
  const [items,setItems]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState(''),[busy,setBusy]=useState(false)
  const reload=useCallback(async()=>{
    setLoading(true);setError('')
    try{const result=await request('GET',path);setItems(result||[])}
    catch(e){setError(errorMessage(e))}
    finally{setLoading(false)}
  },[path])
  useEffect(()=>{reload()},[reload])
  async function action(method,id,data){
    setBusy(true);setError('')
    try{
      const record=await request(method,path+(id?'/'+id:''),data)
      if(method==='POST')setItems(old=>[record,...old])
      else if(method==='DELETE')setItems(old=>id?old.filter(x=>x._id!==id):[])
      else setItems(old=>old.map(x=>x._id===id?record:x))
      return record
    }catch(e){setError(errorMessage(e));throw e}
    finally{setBusy(false)}
  }
  return {items,loading,error,busy,reload,create:data=>action('POST',null,data),update:(id,data)=>action('PATCH',id,data),remove:id=>action('DELETE',id),clear:()=>action('DELETE')}
}

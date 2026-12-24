import {createContext,useContext,useEffect,useState} from 'react'
import {request,errorMessage} from '../services/api'
const AuthContext=createContext(null)
export function AuthProvider({children}){
  const [user,setUser]=useState(null),[loading,setLoading]=useState(true),[error,setError]=useState('')
  async function refresh(){
    try{const value=await request('GET','/auth/me');setUser(value);setError('');return value}
    catch(e){setUser(null);if(e.response?.status!==401)setError(errorMessage(e));return null}
    finally{setLoading(false)}
  }
  useEffect(()=>{refresh()},[])
  async function authenticate(mode,data){const value=await request('POST','/auth/'+mode,data);setUser(value);setError('');return value}
  async function logout(){await request('POST','/auth/logout');setUser(null)}
  return <AuthContext.Provider value={{user,setUser,loading,error,refresh,authenticate,logout}}>{children}</AuthContext.Provider>
}
export const useAuth=()=>useContext(AuthContext)

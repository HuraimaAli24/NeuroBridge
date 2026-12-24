import {useState} from 'react'
import {Link,Navigate,useNavigate} from 'react-router-dom'
import {Brain,ArrowLeft,ArrowRight,Eye,EyeOff} from 'lucide-react'
import {useAuth} from '../context/AuthContext'
import {errorMessage} from '../services/api'
import {Field,ErrorNotice} from '../components/UI'
export default function AuthPage({mode}){
  const register=mode==='register'
  const {user,authenticate}=useAuth(),navigate=useNavigate()
  const [name,setName]=useState(''),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[show,setShow]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('')
  if(user)return <Navigate to={user.onboardingStatus==='pending'?'/onboarding':'/app'} replace/>
  async function submit(e){
    e.preventDefault();setError('');setBusy(true)
    try{
      const u=await authenticate(mode,register?{name,email,password}:{email,password})
      navigate(u.onboardingStatus==='pending'?'/onboarding':'/app',{replace:true})
    }catch(e){setError(errorMessage(e))}finally{setBusy(false)}
  }
  return <main className="auth-layout">
    <aside className="auth-aside">
      <Link className="brand" to="/"><Brain size={32}/> NeuroBridge</Link>
      <div><h1>Your space, your pace.</h1><p>Tools for focus, routines and everyday comfort — shaped around what matters to you.</p><div className="auth-quote">One manageable step at a time.</div></div>
      <small>No diagnosis required. Personal preferences are yours to control.</small>
    </aside>
    <div className="auth-main">
      <Link to="/" className="back-link"><ArrowLeft size={18}/> Home</Link>
      <section className="auth-form">
        <h1>{register?'Create your account':'Welcome back'}</h1>
        <p>{register?'Start with your own workspace. The questionnaire is optional.':'Sign in to continue to My Space.'}</p>
        <ErrorNotice error={error}/>
        <form onSubmit={submit} className="form-stack">
          {register&&<Field label="Your name"><input required minLength={2} maxLength={100} autoComplete="name" value={name} onChange={e=>setName(e.target.value)}/></Field>}
          <Field label="Email address"><input type="email" required maxLength={254} autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)}/></Field>
          <Field label="Password" hint={register?'Use at least 8 characters. Choose a unique password.':undefined}><div className="input-group"><input type={show?'text':'password'} required minLength={register?8:1} maxLength={72} autoComplete={register?'new-password':'current-password'} value={password} onChange={e=>setPassword(e.target.value)}/><button type="button" className="btn-nb secondary" onClick={()=>setShow(!show)} aria-label={show?'Hide password':'Show password'}>{show?<EyeOff size={18}/>:<Eye size={18}/>}</button></div></Field>
          <button className="btn-nb primary" disabled={busy}>{busy?'Working…':register?'Create my space':'Sign in'} <ArrowRight size={18}/></button>
        </form>
        <p className="auth-switch">{register?'Already have an account?':'New to NeuroBridge?'} <Link to={register?'/login':'/register'}>{register?'Sign in':'Create an account'}</Link></p>
      </section>
    </div>
  </main>
}

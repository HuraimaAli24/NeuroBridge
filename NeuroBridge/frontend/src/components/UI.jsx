import {AlertCircle,RefreshCw} from 'lucide-react'
export function PageHeader({title,description,action}){return <header className="page-heading"><div><h1>{title}</h1>{description&&<p>{description}</p>}</div>{action}</header>}
export function ErrorNotice({error}){return error?<div className="notice error" role="alert"><AlertCircle size={18} aria-hidden="true"/><span>{error}</span></div>:null}
export function Loading({text='Loading…'}){return <p className="notice" role="status">{text}</p>}
export function Empty({children}){return <div className="empty-state">{children}</div>}
export function ResourceStatus({resource}){return <><ErrorNotice error={resource.error}/>{resource.loading&&<Loading/>}{resource.error&&!resource.loading&&<button type="button" className="btn-nb secondary small" onClick={resource.reload}><RefreshCw size={15}/> Retry</button>}</>}
export function Panel({title,children,action,className=''}){return <section className={'panel '+className}>{(title||action)&&<div className="panel-heading"><h2>{title}</h2>{action}</div>}{children}</section>}
export function Field({label,children,hint}){return <label className="field"><span>{label}</span>{children}{hint&&<small>{hint}</small>}</label>}
export function DeleteButton({onClick,label='Delete',disabled=false}){return <button type="button" className="btn-nb danger small" disabled={disabled} onClick={()=>{if(window.confirm('Delete this item?'))onClick()}}>{label}</button>}
export function Toggle({checked,onChange,children}){return <label className="check-label"><input type="checkbox" checked={checked} onChange={e=>onChange(e.target.checked)}/><span>{children}</span></label>}

// Runs against an already started development backend connected to MongoDB.
// Creates two disposable accounts; attempts to remove both before exiting.
const assert=require('node:assert/strict');
const crypto=require('node:crypto');
const base=process.env.TEST_API||'http://localhost:5000/api/v1';
const password='Demo-'+crypto.randomBytes(10).toString('hex');
const client=()=>{let cookie='';return async(method,path,data,expected=200)=>{
 const headers={'X-NeuroBridge':'1'};if(cookie)headers.Cookie=cookie;if(data!==undefined)headers['Content-Type']='application/json';
 const res=await fetch(base+path,{method,headers,body:data===undefined?undefined:JSON.stringify(data)});
 const newCookie=res.headers.get('set-cookie');if(newCookie)cookie=newCookie.split(';')[0];
 const payload=res.status===204?null:await res.json();
 assert.equal(res.status,expected,method+' '+path+': '+JSON.stringify(payload));return payload?.data;
}};
(async()=>{
 const a=client(),b=client(),email=crypto.randomBytes(8).toString('hex')+'@example.test',email2='second-'+email;let aCreated=false,bCreated=false;
 try{
  await a('POST','/auth/register',{name:'Test user',email,password},201);aCreated=true;
  await b('POST','/auth/register',{name:'Second user',email:email2,password},201);bCreated=true;
  await a('GET','/auth/me');
  await a('PATCH','/preferences',{theme:'sage',saveFocusHistory:true,saveActivityHistory:true});
  const rec=await a('PUT','/onboarding',{goals:['focus'],interests:['gardening'],status:'completed',focusMinutes:15,breakMinutes:5,availableMinutes:60,startTime:'10:00'});
  assert.ok(rec.steps.some(s=>s.activityKey==='little-garden'));
  await a('POST','/planner',{title:'Test plan',date:'2026-12-21',startTime:rec.startTime,steps:rec.steps,source:'suggested'},201);
  const task=await a('POST','/tasks',{title:'Test task',subtasks:[{title:'Step one'}]},201);
  await b('GET','/tasks/'+task._id,undefined,404);
  assert.equal((await b('GET','/tasks')).length,0);
  await a('PATCH','/tasks/'+task._id,{status:'done'});
  await a('DELETE','/tasks/'+task._id,undefined,204);
  await a('POST','/routines',{title:'Test routine',days:['Mon'],steps:[{title:'Read',time:'09:00'}]},201);
  await a('POST','/communication-cards',{title:'Request',message:'Please clarify.'},201);
  await a('POST','/clarifications',{originalText:'Instructions',message:'Can you clarify?'},201);
  const d=await a('POST','/documents',{title:'Text',content:'Please utilize this. Then continue.'},201);
  const t=await a('POST','/transformations',{documentId:d._id,type:'glossary'},201);assert.match(t.result,/utilize: use/);
  await b('POST','/transformations',{documentId:d._id,type:'chunks'},404);
  await a('DELETE','/documents/'+d._id,undefined,204);
  await a('GET','/transformations/'+t._id,undefined,404);
  await a('POST','/journal',{title:'Test note',content:'A private note'},201);
  await a('POST','/focus/brain-dump',{content:'Thought'},201);
  await a('POST','/focus/sessions',{durationSeconds:15,kind:'focus'},201);
  const acts=await a('GET','/relax/activities');assert.ok(acts.length>=10);
  await a('POST','/relax/sessions',{activityId:acts[0]._id,durationSeconds:10},201);
  await a('DELETE','/relax/sessions',undefined,204);
  await a('POST','/feedback',{category:'suggestion',message:'Test feedback'},201);
  await a('POST','/auth/logout');await a('GET','/auth/me',undefined,401);
  await a('POST','/auth/login',{email,password});
  console.log('Live integration smoke test passed.');
 }finally{
  for(const [c,created,address] of [[a,aCreated,email],[b,bCreated,email2]])if(created){try{await c('POST','/auth/login',{email:address,password});await c('DELETE','/users/account',{password},204)}catch(e){console.error('Disposable account cleanup failed:',address,e.message);process.exitCode=1}}
 }
})().catch(e=>{console.error(e.message);process.exitCode=1});

const test=require('node:test');
const assert=require('node:assert/strict');
const mongoose=require('mongoose');
const {recommend}=require('../services/recommendationService');
const {transform}=require('../services/readingService');
const {bodyFields,validId}=require('../middleware/validate');
const {Task,Routine,AccessibilityPreference,PersonalizedPlan,FocusSession,ActivitySession}=require('../models/definitions');
const createApp=require('../app');
const id=new mongoose.Types.ObjectId();
test('preferences yield interest-based breaks within time budget',()=>{
 const result=recommend({goals:['focus'],interests:['gardening'],focusMinutes:15,breakMinutes:5,availableMinutes:60,startTime:'10:15'});
 assert.ok(result.recommendations.some(r=>r.module==='focus'));
 assert.ok(result.steps.some(s=>s.activityKey==='little-garden'));
 assert.ok(result.steps.reduce((n,s)=>n+s.duration,0)<=60);
 assert.equal(result.startTime,'10:15');
});
test('silence excludes audio suggestions',()=>{
 const r=recommend({interests:['nature','quran','music'],comfort:['silence']});
 assert.ok(!r.steps.some(s=>['rain','ar-rahman','local-audio'].includes(s.activityKey)));
});
test('reading transformations preserve content and provide explanations',()=>{
 assert.match(transform('Start here. Commence work. End.','sentences'),/Start here\.\n\nCommence/);
 assert.match(transform('Please utilize this.','glossary'),/utilize: use/);
 assert.match(transform('One. Two. Three. Four.','chunks'),/Three\.\n\nFour/);
});
test('schema defaults, subdocuments, dates and privacy validation',async()=>{
 const task=new Task({userId:id,title:'Assignment',subtasks:[{title:'First step'}]});
 await task.validate();assert.equal(task.status,'todo');assert.equal(task.subtasks[0].done,false);
 await assert.rejects(new Task({userId:id,title:'',priority:'urgent'}).validate());
 await new Routine({userId:id,title:'Morning',days:['Mon'],steps:[{title:'Prepare',time:'08:00'}]}).validate();
 await assert.rejects(new Routine({userId:id,title:'Bad',days:['Never'],steps:[{title:'Bad',time:'27:00'}]}).validate());
 await new PersonalizedPlan({userId:id,title:'Plan',date:'2026-12-21',startTime:'09:30',steps:[{title:'Read',duration:10}]}).validate();
 const p=new AccessibilityPreference({userId:id});assert.equal(p.saveActivityHistory,false);assert.equal(p.saveFocusHistory,false);await p.validate();
 await assert.rejects(new FocusSession({userId:id,durationSeconds:0}).validate());
 await assert.rejects(new ActivitySession({userId:id,activityId:id}).validate());
});
test('reject forbidden input and malformed IDs',()=>{
 assert.throws(()=>bodyFields({userId:'bad'},['title']),{status:400});
 assert.throws(()=>bodyFields({subtasks:[{$set:{done:true}}]},['subtasks']),{status:400});
 assert.throws(()=>validId('not-an-id'),{status:400});
});
test('HTTP middleware rejects unauthorized writes, validates register, and handles unknown routes',async()=>{
 const server=createApp().listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));
 const base='http://127.0.0.1:'+server.address().port+'/api/v1';
 try{
  assert.equal((await fetch(base+'/tasks')).status,401);
  assert.equal((await fetch(base+'/tasks',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'})).status,403);
  assert.equal((await fetch(base+'/auth/register',{method:'POST',headers:{'Content-Type':'application/json','X-NeuroBridge':'1'},body:JSON.stringify({name:'x',email:'invalid',password:'short'})})).status,400);
  assert.equal((await fetch(base+'/auth/register',{method:'POST',headers:{'Content-Type':'application/json','X-NeuroBridge':'1',Origin:'https://invalid.example'},body:'{}'})).status,403);
  assert.equal((await fetch(base+'/unknown')).status,404);
  assert.equal((await fetch(base+'/health')).status,503);
 }finally{await new Promise(r=>server.close(r));}
});

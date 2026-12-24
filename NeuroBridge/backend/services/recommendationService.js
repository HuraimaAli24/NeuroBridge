// Deterministic suggestions from preferences, never from a diagnosis.
const options={
 goals:['focus','study','organization','routine','communication','reading','relaxation'],
 challenges:['getting-started','long-tasks','noise','notifications','forgetting','reading','expressing-needs','transitions'],
 interests:['gardening','coloring','puzzles','nature','reading','journaling','quran','nasheeds','drawing','music'],
 workStyle:['short-sessions','long-sessions','visual-checklists','step-by-step','flexible','structured'],
 comfort:['silence','gentle-audio','warm-colors','cool-colors','large-text','reduced-motion','minimal']
};
function recommend(p={}){
  const has=(key,value)=>(p[key]||[]).includes(value);
  const items=[];
  const add=(module,title,reason)=>{if(!items.some(x=>x.module===module&&x.title===title))items.push({module,title,reason});};
  if(has('goals','focus')||has('goals','study')||has('workStyle','short-sessions')||has('challenges','getting-started')||has('challenges','long-tasks'))add('focus','Focus Studio','Try a manageable work period, with an optional break.');
  if(has('goals','organization')||has('challenges','forgetting')||has('workStyle','step-by-step'))add('tasks','Break it down','Use a checklist and divide your next task into steps.');
  if(has('goals','routine')||has('challenges','transitions'))add('routine','Flexible routines','Prepare for transitions using a visual schedule.');
  if(has('goals','communication')||has('challenges','expressing-needs'))add('communication','Communication cards','Prepare messages you can use when needed.');
  if(has('goals','reading')||has('challenges','reading')||has('interests','reading'))add('reading','Reading Space','Adjust text and use optional read-aloud.');
  if(has('interests','journaling'))add('journal','Personal Journal','Record observations privately if you choose.');
  if(has('challenges','noise')||has('challenges','notifications')||(p.comfort||[]).length)add('sensory','Comfort settings','Choose silence, display settings and fewer distractions.');
  const interests=[
    ['gardening','little-garden','Little Garden'],['coloring','color-create','Color and Create'],['drawing','color-create','Color and Create'],
    ['puzzles','gentle-puzzle','Gentle Puzzles'],['nature','rain','Nature sounds'],['quran','ar-rahman','Surah Ar-Rahman'],
    ['nasheeds','local-spiritual','Your own nasheeds'],['music','local-audio','Your own audio'],['journaling','journal','Journal break'],
    ['reading','reading','Reading break']
  ];
  const matches=interests.filter(([key])=>has('interests',key)&&!(has('comfort','silence')&&['nature','quran','nasheeds','music'].includes(key)));
  for(const [key,activity,title] of matches) add(activity==='journal'?'journal':activity==='reading'?'reading':'relax',title,'Based on your interest in '+key+'. Audio is always optional.');
  if(!items.length)add('planner','Start with a flexible plan','Choose what works for you and change it at any time.');
  const available=Math.max(15,Math.min(480,p.availableMinutes||60));
  let focus=Math.max(2,Math.min(90,p.focusMinutes||20));
  const rest=Math.max(1,Math.min(30,p.breakMinutes||5));
  const steps=[{title:'Choose one priority',details:'Pick one manageable task and write its first small step.',duration:Math.min(5,available),type:'task'}];
  let left=available-steps[0].duration;
  const review=left>=5?3:0;left-=review;
  let n=0;
  while(left>=2 && n<10){
    const duration=Math.min(focus,left);
    steps.push({title:'Focus on one task',details:'Try the first step. Pause or stop whenever you need.',duration,type:'focus'});
    left-=duration;n++;
    if(left>0){
      const match=matches[(n-1)%Math.max(1,matches.length)];
      const duration=Math.min(rest,left);
      steps.push({title:match?match[2]:'Quiet or movement break',details:'Optional break; choose silence or another activity.',duration,type:'break',activityKey:match?match[1]:''});
      left-=duration;
    }
  }
  if(review) steps.push({title:'Review and adjust',details:'Notice what worked; reschedule anything you want.',duration:review,type:'review'});
  return {recommendations:items,steps,availableMinutes:available,startTime:p.startTime||'09:00'};
}
module.exports={options,recommend};

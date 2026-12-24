// Shared schema helpers. Subdocuments are bounded to keep documents small.
const mongoose = require('mongoose');
const { Schema } = mongoose;
const owner = () => ({ type: Schema.Types.ObjectId, ref: 'User', required: true, index: true });
const str = (max = 200, required = false) => ({ type: String, trim: true, maxlength: max, required });
const choice = (values, defaultValue) => ({ type: String, enum: values, default: defaultValue });
const bounded = (type, max = 50) => ({ type: [type], default: [], validate: { validator: a => a.length <= max, message: 'Too many items' } });
const number = (min,max,defaultValue) => ({type:Number,min,max,default:defaultValue,validate:Number.isInteger});
const clock = {type:String,match:/^([01][0-9]|2[0-3]):[0-5][0-9]$/,default:'09:00'};
const day = {type:String,match:/^\d{4}-\d{2}-\d{2}$/};
const model = (name, fields, options = {}) => mongoose.model(name,new Schema(fields,{timestamps:true,...options}));
const modules = ['planner','focus','tasks','routine','sensory','communication','reading','journal','relax'];
const themes = ['peach','sage','lavender','blue','dark','contrast'];
const subtask = new Schema({title:str(180,true),done:{type:Boolean,default:false}});
const routineStep = new Schema({title:str(180,true),time:clock,done:{type:Boolean,default:false}});
const planStep = new Schema({title:str(180,true),details:str(500),duration:number(1,240,15),type:choice(['focus','break','routine','task','review'],'task'),activityKey:str(80),done:{type:Boolean,default:false}});
const taskFields = {
  userId:owner(),title:str(180,true),description:str(2000),priority:choice(['low','medium','high'],'medium'),
  dueDate:day,status:choice(['todo','in-progress','done'],'todo'),subtasks:bounded(subtask,30)
};
const schemas = {
  Task:model('Task',taskFields),
  Routine:model('Routine',{userId:owner(),title:str(180,true),days:bounded(choice(['Mon','Tue','Wed','Thu','Fri','Sat','Sun']),7),steps:bounded(routineStep,30),enabled:{type:Boolean,default:true},reminders:{type:Boolean,default:false},completionDate:day}),
  CommunicationCard:model('CommunicationCard',{userId:owner(),title:str(100,true),message:str(1000,true),category:choice(['needs','clarification','boundaries','other'],'other'),favorite:{type:Boolean,default:false}}),
  Document:model('Document',{userId:owner(),title:str(180,true),content:str(40000,true)}),
  Transformation:model('Transformation',{userId:owner(),documentId:{type:Schema.Types.ObjectId,ref:'Document',required:true,index:true},type:choice(['chunks','sentences','glossary'],'chunks'),result:str(125000,true)}),
  ClarificationQuery:model('ClarificationQuery',{userId:owner(),originalText:str(2000,true),message:str(3000,true),status:choice(['draft','used'],'draft')}),
  JournalEntry:model('JournalEntry',{userId:owner(),title:str(180,true),content:str(12000,true),tags:bounded(str(40),10)}),
  BrainDumpEntry:model('BrainDumpEntry',{userId:owner(),content:str(2000,true),done:{type:Boolean,default:false}}),
  FocusSession:model('FocusSession',{userId:owner(),taskTitle:str(180),durationSeconds:{...number(1,14400),required:true},kind:choice(['focus','break'],'focus'),completed:{type:Boolean,default:true}}),
  Feedback:model('Feedback',{userId:owner(),category:choice(['suggestion','bug','other'],'suggestion'),message:str(2000,true)}),
  PersonalizedPlan:model('PersonalizedPlan',{userId:owner(),title:str(180,true),date:{...day,required:true},startTime:clock,steps:bounded(planStep,40),source:choice(['suggested','custom'],'custom')}),
  UserProfile:model('UserProfile',{
    userId:{...owner(),unique:true},goals:bounded(str(80),12),challenges:bounded(str(80),12),interests:bounded(str(80),12),workStyle:bounded(str(80),12),
    comfort:bounded(str(80),12),focusMinutes:number(2,90,20),breakMinutes:number(1,30,5),availableMinutes:number(15,480,60),startTime:clock,
    status:choice(['completed','skipped'],'completed')
  }),
  AccessibilityPreference:model('AccessibilityPreference',{
    userId:{...owner(),unique:true},theme:choice(themes,'peach'),fontSize:number(14,24,16),fontFamily:choice(['system','serif','mono'],'system'),
    reducedMotion:{type:Boolean,default:true},lowStimulation:{type:Boolean,default:false},readingSpacing:{type:Boolean,default:false},
    preferredAudio:bounded(str(80),12),enabledModules:{type:[{type:String,enum:modules}],default:modules,validate:a=>a.length<=modules.length},
    saveActivityHistory:{type:Boolean,default:false},saveFocusHistory:{type:Boolean,default:false},reminders:{type:Boolean,default:false}
  }),
  CalmActivity:model('CalmActivity',{key:{...str(80,true),unique:true},title:str(120,true),category:choice(['nature','noise','spiritual','creative','game'],'nature'),kind:choice(['generated','activity','external','local'],'activity'),description:str(500,true),sourceUrl:str(1000),license:str(500),attribution:str(300)}),
  ActivitySession:model('ActivitySession',{userId:owner(),activityId:{type:Schema.Types.ObjectId,ref:'CalmActivity',required:true},durationSeconds:{...number(1,14400),required:true}})
};
module.exports = {...schemas,modules,themes};

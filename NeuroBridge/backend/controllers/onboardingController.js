const {UserProfile,AccessibilityPreference}=require('../models/definitions');
const {options,recommend}=require('../services/recommendationService');
const {bodyFields}=require('../middleware/validate');
const {fail}=require('../middleware/errors');
async function get(req,res){
  const profile=await UserProfile.findOne({userId:req.user._id});
  res.json({success:true,data:{profile,options}});
}
async function save(req,res){
  const data=bodyFields(req.body,[...Object.keys(options),'focusMinutes','breakMinutes','availableMinutes','startTime','status']);
  for(const [key,values] of Object.entries(options)){
    if(data[key]!==undefined&&(!Array.isArray(data[key])||data[key].some(v=>!values.includes(v))))fail(400,'Invalid selection in '+key);
  }
  const status=data.status||'completed';
  if(!['completed','skipped'].includes(status))fail(400,'Invalid onboarding status');
  const profile=await UserProfile.findOne({userId:req.user._id})||new UserProfile({userId:req.user._id});
  profile.set({...data,status});await profile.save();
  req.user.onboardingStatus=status;await req.user.save();
  // Suggestions remain editable. Existing preferences are never silently overwritten.
  res.json({success:true,data:{profile,...recommend(profile)}});
}
async function suggestions(req,res){
  const profile=await UserProfile.findOne({userId:req.user._id});
  res.json({success:true,data:recommend(profile||{})});
}
module.exports={get,save,suggestions};

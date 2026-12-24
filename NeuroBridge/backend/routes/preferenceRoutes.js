const router=require('express').Router();
const {protect}=require('../middleware/auth');
const {AccessibilityPreference}=require('../models/definitions');
const {bodyFields}=require('../middleware/validate');
const allowed=['theme','fontSize','fontFamily','reducedMotion','lowStimulation','readingSpacing','preferredAudio','enabledModules','saveActivityHistory','saveFocusHistory','reminders'];
router.use(protect);
router.get('/',async(req,res)=>{
  const p=await AccessibilityPreference.findOne({userId:req.user._id});
  res.json({success:true,data:p||new AccessibilityPreference({userId:req.user._id})});
});
router.patch('/',async(req,res)=>{
  const data=bodyFields(req.body,allowed);
  const p=await AccessibilityPreference.findOne({userId:req.user._id})||new AccessibilityPreference({userId:req.user._id});
  p.set(data);await p.save();res.json({success:true,data:p});
});
module.exports=router;

const router=require('express').Router();
const {protect}=require('../middleware/auth');
const {CalmActivity,ActivitySession,AccessibilityPreference}=require('../models/definitions');
const {validId,bodyFields}=require('../middleware/validate');
const {fail}=require('../middleware/errors');
const c=require('../controllers/crudController')(ActivitySession,[]);
router.use(protect);
router.get('/activities',async(req,res)=>res.json({success:true,data:await CalmActivity.find().sort({category:1,title:1})}));
router.get('/activities/:id',async(req,res)=>{
  const a=await CalmActivity.findById(validId(req.params.id));if(!a)fail(404,'Activity not found');
  res.json({success:true,data:a});
});
router.get('/sessions',c.list);
router.post('/sessions',async(req,res)=>{
  const {activityId,durationSeconds}=bodyFields(req.body,['activityId','durationSeconds']);
  if(!(await AccessibilityPreference.findOne({userId:req.user._id}))?.saveActivityHistory)fail(403,'Activity history is disabled');
  const a=await CalmActivity.findById(validId(activityId));if(!a)fail(404,'Activity not found');
  if(!Number.isInteger(durationSeconds)||durationSeconds<1||durationSeconds>14400)fail(400,'Invalid duration');
  const s=await ActivitySession.create({userId:req.user._id,activityId:a._id,durationSeconds});res.status(201).json({success:true,data:s});
});
router.delete('/sessions/:id',c.remove);
router.delete('/sessions',async(req,res)=>{await ActivitySession.deleteMany({userId:req.user._id});res.status(204).end();});
module.exports=router;

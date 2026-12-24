const router=require('express').Router();
const {protect}=require('../middleware/auth');
const {FocusSession,AccessibilityPreference}=require('../models/definitions');
const {fail}=require('../middleware/errors');
const c=require('../controllers/crudController')(FocusSession,['taskTitle','durationSeconds','kind','completed'],{
  before:async(req,data)=>{
    if(!(await AccessibilityPreference.findOne({userId:req.user._id}))?.saveFocusHistory)fail(403,'Focus history is disabled in your preferences');
    if(!Number.isInteger(data.durationSeconds)||data.durationSeconds<1)fail(400,'Invalid duration');
  }
});
router.use(protect);
router.route('/sessions').get(c.list).post(c.create);
router.delete('/sessions/:id',c.remove);
router.delete('/sessions',async(req,res)=>{await FocusSession.deleteMany({userId:req.user._id});res.status(204).end();});
router.use('/brain-dump',require('./brainDumpRoutes'));
module.exports=router;

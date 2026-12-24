const router=require('express').Router();
const {protect}=require('../middleware/auth');
const c=require('../controllers/onboardingController');
router.use(protect);
router.get('/',c.get);
router.put('/',c.save);
router.get('/recommendations',c.suggestions);
module.exports=router;

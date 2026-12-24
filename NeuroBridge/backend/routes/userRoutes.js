const router=require('express').Router();
const bcrypt=require('bcryptjs');
const mongoose=require('mongoose');
const {protect,COOKIE,cookieOptions}=require('../middleware/auth');
const {bodyFields}=require('../middleware/validate');
const {fail}=require('../middleware/errors');
const {safeUser}=require('../controllers/authController');
const User=require('../models/User');
const Session=require('../models/Session');
const models=require('../models/definitions');
router.use(protect);
router.get('/profile',(req,res)=>res.json({success:true,data:safeUser(req.user)}));
router.patch('/profile',async(req,res)=>{
  const {name}=bodyFields(req.body,['name']);
  if(typeof name!=='string')fail(400,'Enter a name');
  req.user.name=name;await req.user.save();res.json({success:true,data:safeUser(req.user)});
});
router.delete('/account',async(req,res)=>{
  const {password}=bodyFields(req.body,['password']);
  if(typeof password!=='string'||Buffer.byteLength(password)>72)fail(400,'Enter your password');
  const user=await User.findById(req.user._id).select('+passwordHash');
  if(!user||!await bcrypt.compare(password,user.passwordHash))fail(401,'Incorrect password');
  // Atlas replica set supports transactions; no partial account removal.
  const session=await mongoose.startSession();
  try{
    await session.withTransaction(async()=>{
      for(const Model of Object.values(models)){
        if(Model.modelName&&Model.modelName!=='CalmActivity')await Model.deleteMany({userId:user._id},{session});
      }
      await Session.deleteMany({userId:user._id},{session});
      await User.deleteOne({_id:user._id},{session});
    });
  }finally{await session.endSession();}
  res.clearCookie(COOKIE,cookieOptions());res.status(204).end();
});
module.exports=router;

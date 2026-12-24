const bcrypt=require('bcryptjs');
const User=require('../models/User');
const {issueSession,COOKIE,cookieOptions}=require('../middleware/auth');
const {fail}=require('../middleware/errors');
const {bodyFields}=require('../middleware/validate');
function safeUser(u){return { _id:u._id,name:u.name,email:u.email,onboardingStatus:u.onboardingStatus,createdAt:u.createdAt };}
async function register(req,res){
  const {name,email,password}=bodyFields(req.body,['name','email','password']);
  if(await User.exists({email})) fail(409,'This email is already registered');
  const user=await User.create({name,email,passwordHash:await bcrypt.hash(password,12)});
  await issueSession(user,res);
  res.status(201).json({success:true,data:safeUser(user)});
}
async function login(req,res){
  const {email,password}=bodyFields(req.body,['email','password']);
  const user=await User.findOne({email}).select('+passwordHash');
  if(!user||!(await bcrypt.compare(password,user.passwordHash))) fail(401,'Incorrect email or password');
  await issueSession(user,res);
  res.json({success:true,data:safeUser(user)});
}
async function logout(req,res){
  await req.session.deleteOne();
  res.clearCookie(COOKIE,cookieOptions());
  res.json({success:true,message:'Signed out'});
}
function me(req,res){res.json({success:true,data:safeUser(req.user)});}
module.exports={register,login,logout,me,safeUser};

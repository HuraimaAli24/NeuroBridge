const jwt=require('jsonwebtoken');
const Session=require('../models/Session');
const User=require('../models/User');
const {fail}=require('./errors');
const {validId}=require('./validate');
const COOKIE='nb_session';
const cookieOptions=()=>({httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/'});
async function protect(req,res,next){
  const token=req.cookies[COOKIE];
  if(!token) fail(401,'Please sign in');
  let payload;
  try {payload=jwt.verify(token,process.env.JWT_SECRET,{algorithms:['HS256'],issuer:'neurobridge',audience:'neurobridge-web'});}
  catch {fail(401,'Session expired. Please sign in again');}
  if(!payload.sub||!payload.jti) fail(401,'Invalid session');
  validId(payload.sub);validId(payload.jti);
  const session=await Session.findOne({_id:payload.jti,userId:payload.sub,expiresAt:{$gt:new Date()}});
  if(!session) fail(401,'Session expired. Please sign in again');
  const user=await User.findById(payload.sub);
  if(!user) fail(401,'Account not found');
  req.user=user;req.session=session;
  next();
}
async function issueSession(user,res){
  const duration=7*24*60*60;
  const session=await Session.create({userId:user._id,expiresAt:new Date(Date.now()+duration*1000)});
  const token=jwt.sign({},process.env.JWT_SECRET,{algorithm:'HS256',subject:String(user._id),jwtid:String(session._id),expiresIn:duration,issuer:'neurobridge',audience:'neurobridge-web'});
  res.cookie(COOKIE,token,{...cookieOptions(),maxAge:duration*1000});
}
module.exports={protect,issueSession,COOKIE,cookieOptions};

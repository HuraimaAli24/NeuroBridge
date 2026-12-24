require('dotenv').config();
const mongoose=require('mongoose');
const connectDB=require('./config/db');
const createApp=require('./app');
const User=require('./models/User');
const {seedActivities}=require('./seeds/activities');
const {UserProfile,AccessibilityPreference,CalmActivity}=require('./models/definitions');
const Session=require('./models/Session');
async function start(){
  if(!process.env.JWT_SECRET||process.env.JWT_SECRET.length<32)throw new Error('Set JWT_SECRET to a random secret of at least 32 characters in backend/.env');
  await connectDB();
  await Promise.all([User.init(),Session.init(),UserProfile.init(),AccessibilityPreference.init(),CalmActivity.init()]);
  await seedActivities();
  const server=createApp().listen(Number(process.env.PORT)||5000,()=>console.log('NeuroBridge backend running at http://localhost:'+ (process.env.PORT||5000)));
  server.on('error',err=>{console.error('Server startup error:',err.code||err.name);process.exit(1);});
  const stop=()=>server.close(async()=>{await mongoose.disconnect();process.exit(0);});
  process.on('SIGINT',stop);process.on('SIGTERM',stop);
}
start().catch(err=>{
  console.error('Startup failed:',err.name);
  if(!process.env.JWT_SECRET||process.env.JWT_SECRET.length<32)console.error('Set JWT_SECRET in backend/.env (minimum 32 characters).');
  else if(!process.env.MONGODB_URI)console.error('Set MONGODB_URI in backend/.env.');
  else console.error('Check database connection, credentials, IP allowlist, port and permissions.');
  process.exit(1);
});

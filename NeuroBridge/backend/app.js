const express=require('express');
const cors=require('cors');
const helmet=require('helmet');
const cookieParser=require('cookie-parser');
const {rateLimit}=require('express-rate-limit');
const mongoose=require('mongoose');
const {notFound,errorHandler}=require('./middleware/errors');
function createApp(){
  const app=express();
  const origin=process.env.CLIENT_URL||'http://localhost:5173';
  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors({origin,credentials:true,allowedHeaders:['Content-Type','X-NeuroBridge']}));
  app.use(express.json({limit:'256kb'}));
  app.use(cookieParser());
  app.use('/api', (req,res,next)=>{
    res.set('Cache-Control','no-store');
    if(!['GET','HEAD','OPTIONS'].includes(req.method)){
      // Custom header + restricted CORS and origin validation block browser CSRF.
      if(req.get('X-NeuroBridge')!=='1'||(req.get('Origin')&&req.get('Origin')!==origin))
        return res.status(403).json({success:false,message:'Request origin or security header rejected'});
    }
    next();
  });
  app.use('/api',rateLimit({windowMs:60000,limit:300,standardHeaders:'draft-7',legacyHeaders:false,message:{success:false,message:'Too many requests. Try again shortly.'}}));
  app.get('/',(req,res)=>res.json({success:true,message:'Welcome to NeuroBridge Backend API'}));
  app.get(['/api/v1/health','/api/health'],(req,res)=>{
    const connected=mongoose.connection.readyState===1;
    res.status(connected?200:503).json({success:connected,message:'NeuroBridge backend is running',database:connected?'Connected':'Disconnected',environment:process.env.NODE_ENV||'development'});
  });
  const routes={
    auth:'auth',users:'user',onboarding:'onboarding',preferences:'preference',
    planner:'planner',tasks:'task',routines:'routine',focus:'focus','communication-cards':'communicationCard',
    documents:'document',transformations:'transformation',clarifications:'clarification',journal:'journal',
    relax:'relax',feedback:'feedback'
  };
  for(const [mount,name] of Object.entries(routes)){const router=require('./routes/'+name+'Routes');app.use('/api/v1/'+mount,router);app.use('/api/'+mount,router);}
  app.use(notFound);app.use(errorHandler);
  return app;
}
module.exports=createApp;

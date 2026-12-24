class ApiError extends Error {
  constructor(status,message) { super(message); this.status=status; }
}
const fail = (status,message) => { throw new ApiError(status,message); };
function notFound(req,res){res.status(404).json({success:false,message:'Route not found'});}
function errorHandler(err,req,res,next){
  if(res.headersSent) return next(err);
  if(err.code===11000) return res.status(409).json({success:false,message:'A matching record already exists'});
  if(err.name==='ValidationError') return res.status(400).json({success:false,message:'Invalid input',errors:Object.keys(err.errors).map(field=>({field,message:'Check this field'}))});
  if(err.name==='CastError'||err.type==='entity.parse.failed') return res.status(400).json({success:false,message:'Invalid request'});
  const status=Number.isInteger(err.status)&&err.status>=400&&err.status<=599?err.status:500;
  if(status>=500) console.error('Request error:',err.name);
  res.status(status).json({success:false,message:status>=500?'Request could not be completed':err.message});
}
module.exports={ApiError,fail,notFound,errorHandler};

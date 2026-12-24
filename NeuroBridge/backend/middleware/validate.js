const mongoose=require('mongoose');
const {validationResult}=require('express-validator');
const {fail}=require('./errors');
function validate(req,res,next){
  const result=validationResult(req);
  if(!result.isEmpty()) return res.status(400).json({success:false,message:'Please check your input',errors:result.array().map(e=>({field:e.path,message:e.msg}))});
  next();
}
function validId(id){if(!mongoose.isObjectIdOrHexString(id)) fail(400,'Invalid record ID');return id;}
function bodyFields(body,allowed,{empty=false}={}){
  if(!body||typeof body!=='object'||Array.isArray(body)) fail(400,'A JSON object is required');
  const keys=Object.keys(body);
  if(keys.some(k=>!allowed.includes(k))) fail(400,'Unexpected field');
  if(!empty&&!keys.length) fail(400,'No fields supplied');
  // Reject unsafe nested key names and excessive nesting before Mongoose casting.
  function inspect(value, depth=0){
    if(depth>8) fail(400,'Input nesting is too deep');
    if(Array.isArray(value)){if(value.length>200)fail(400,'Too many items');value.forEach(v=>inspect(v,depth+1));}
    else if(value&&typeof value==='object') for(const [k,v] of Object.entries(value)){
      if(k.startsWith('$')||k.includes('.')||['__proto__','constructor','prototype'].includes(k)) fail(400,'Invalid field');
      inspect(v,depth+1);
    }
  }
  inspect(body);
  return Object.fromEntries(keys.map(k=>[k,body[k]]));
}
module.exports={validate,validId,bodyFields};

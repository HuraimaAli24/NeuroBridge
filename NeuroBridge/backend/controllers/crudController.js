// All owned resources use the authenticated user's ID, never a client-provided owner.
const {validId,bodyFields}=require('../middleware/validate');
const {fail}=require('../middleware/errors');
function crud(Model,allowed,options={}){
  const filter=(req)=>({userId:req.user._id});
  const before=async(req,data,record)=>{if(options.before) await options.before(req,data,record);};
  return {
    async list(req,res){
      const rows=await Model.find(filter(req)).sort({createdAt:-1}).limit(200);
      res.json({success:true,data:rows});
    },
    async get(req,res){
      const doc=await Model.findOne({...filter(req),_id:validId(req.params.id)});
      if(!doc)fail(404,'Record not found');res.json({success:true,data:doc});
    },
    async create(req,res){
      const data=bodyFields(req.body,allowed);
      await before(req,data);
      const doc=await Model.create({...data,userId:req.user._id});
      res.status(201).json({success:true,data:doc});
    },
    async update(req,res){
      const data=bodyFields(req.body,allowed);
      const doc=await Model.findOne({...filter(req),_id:validId(req.params.id)});
      if(!doc)fail(404,'Record not found');
      await before(req,data,doc);
      doc.set(data);await doc.save();
      res.json({success:true,data:doc});
    },
    async remove(req,res){
      const doc=await Model.findOne({...filter(req),_id:validId(req.params.id)});
      if(!doc)fail(404,'Record not found');
      if(options.beforeDelete)await options.beforeDelete(req,doc);
      await doc.deleteOne();
      res.status(204).end();
    }
  };
}
module.exports=crud;

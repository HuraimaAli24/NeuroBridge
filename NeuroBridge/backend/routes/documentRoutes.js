const {Document,Transformation}=require('../models/definitions');
module.exports=require('./crudRouter')(Document,['title','content'],{
  beforeDelete:async(req,doc)=>Transformation.deleteMany({documentId:doc._id,userId:req.user._id})
});

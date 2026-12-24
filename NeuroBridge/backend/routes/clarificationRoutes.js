const Model=require('../models/ClarificationQuery');
module.exports=require('./crudRouter')(Model,['originalText', 'message', 'status']);

const Model=require('../models/BrainDumpEntry');
module.exports=require('./crudRouter')(Model,['content', 'done']);

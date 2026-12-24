const Model=require('../models/Feedback');
module.exports=require('./crudRouter')(Model,['category', 'message']);

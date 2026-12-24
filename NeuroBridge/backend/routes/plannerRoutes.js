const Model=require('../models/PersonalizedPlan');
module.exports=require('./crudRouter')(Model,['title', 'date', 'startTime', 'steps', 'source']);

const Model=require('../models/Routine');
module.exports=require('./crudRouter')(Model,['title', 'days', 'steps', 'enabled', 'reminders', 'completionDate']);

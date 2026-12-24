const Model=require('../models/Task');
module.exports=require('./crudRouter')(Model,['title', 'description', 'priority', 'dueDate', 'status', 'subtasks']);

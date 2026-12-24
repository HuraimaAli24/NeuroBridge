const Model=require('../models/JournalEntry');
module.exports=require('./crudRouter')(Model,['title', 'content', 'tags']);

const Model=require('../models/CommunicationCard');
module.exports=require('./crudRouter')(Model,['title', 'message', 'category', 'favorite']);

const express=require('express');
const {protect}=require('../middleware/auth');
const crud=require('../controllers/crudController');
module.exports=(Model,fields,options={})=>{
  const router=express.Router();
  const c=crud(Model,fields,options);
  router.use(protect);
  router.route('/').get(c.list).post(c.create);
  router.route('/:id').get(c.get).patch(c.update).put(c.update).delete(c.remove);
  return router;
};

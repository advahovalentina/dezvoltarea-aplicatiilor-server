const express = require('express');
const controller = require('../controllers/teacherController');
const { validateTeacher } = require('../middleware/validateData');

const router = express.Router();

router.get('/', controller.getTeachers);

// /new должен быть раньше /:id, иначе "new" будет принят за id
router.get('/new', controller.showCreateForm);
router.post('/', validateTeacher, controller.createTeacher);

router.get('/:id', controller.loadTeacher, controller.showTeacher);
router.get('/:id/edit', controller.loadTeacher, controller.showEditForm);
router.post('/:id/edit', controller.loadTeacher, validateTeacher, controller.updateTeacher);
router.post('/:id/delete', controller.loadTeacher, controller.deleteTeacher);

module.exports = router;

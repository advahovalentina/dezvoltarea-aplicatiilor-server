const express = require('express');
const controller = require('../controllers/courseController');
const { validateCourse } = require('../middleware/validateData');

const router = express.Router();

router.get('/', controller.getCourses);

// /new должен быть раньше /:id, иначе "new" будет принят за id
router.get('/new', controller.showCreateForm);
router.post('/', validateCourse, controller.createCourse);

router.get('/:id', controller.loadCourse, controller.showCourse);
router.get('/:id/edit', controller.loadCourse, controller.showEditForm);
router.post('/:id/edit', controller.loadCourse, validateCourse, controller.updateCourse);
router.post('/:id/delete', controller.loadCourse, controller.deleteCourse);

module.exports = router;

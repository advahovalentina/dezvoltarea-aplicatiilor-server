const express = require('express');
const router = express.Router();
const c = require('../controllers/courseController');
const { isAdmin } = require('../middleware/auth');
const { courseRules, handleCourseValidation } = require('../middleware/validation');

router.get('/', c.getCourses);                                   // все
router.get('/new', isAdmin, c.showCreateForm);                   // только admin (до '/:id')
router.post('/', isAdmin, courseRules, handleCourseValidation, c.createCourse);
router.get('/:id', c.loadCourse, c.showCourse);                  // все
router.get('/:id/edit', isAdmin, c.loadCourse, c.showEditForm);
router.post('/:id/edit', isAdmin, c.loadCourse, courseRules, handleCourseValidation, c.updateCourse);
router.post('/:id/delete', isAdmin, c.loadCourse, c.deleteCourse);

module.exports = router;

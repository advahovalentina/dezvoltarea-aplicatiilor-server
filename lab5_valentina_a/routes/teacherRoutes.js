const express = require('express');
const router = express.Router();
const t = require('../controllers/teacherController');
const { isAdmin } = require('../middleware/auth');
const { teacherRules, handleTeacherValidation } = require('../middleware/validation');

router.get('/', t.getTeachers);
router.get('/new', isAdmin, t.showCreateForm);
router.post('/', isAdmin, teacherRules, handleTeacherValidation, t.createTeacher);
router.get('/:id', t.loadTeacher, t.showTeacher);
router.get('/:id/edit', isAdmin, t.loadTeacher, t.showEditForm);
router.post('/:id/edit', isAdmin, t.loadTeacher, teacherRules, handleTeacherValidation, t.updateTeacher);
router.post('/:id/delete', isAdmin, t.loadTeacher, t.deleteTeacher);

module.exports = router;

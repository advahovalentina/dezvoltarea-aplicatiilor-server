const sequelize = require('../config/database');
const User = require('./User');
const Teacher = require('./Teacher');
const Course = require('./Course');

// Teacher 1 -> Many Courses
Teacher.hasMany(Course, {
    foreignKey: 'teacherId',
    as: 'courses',
    onDelete: 'RESTRICT' // на уровне БД нельзя удалить преподавателя с курсами
});

Course.belongsTo(Teacher, {
    foreignKey: 'teacherId',
    as: 'teacher'
});

module.exports = { sequelize, User, Teacher, Course };

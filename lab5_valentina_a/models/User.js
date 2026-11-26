const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, allowNull: false, validate: { len: [2, 100] } },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: { isEmail: true }
    },
    // здесь хранится ТОЛЬКО bcrypt-hash
    password: { type: DataTypes.STRING, allowNull: false },
    role: {
        type: DataTypes.ENUM('user', 'admin'),
        allowNull: false,
        defaultValue: 'user'
    },
    lastLogin: { type: DataTypes.DATE, allowNull: true }
}, {
    tableName: 'users',
    timestamps: true // createdAt, updatedAt
});

module.exports = User;

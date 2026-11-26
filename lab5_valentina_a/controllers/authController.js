const bcrypt = require('bcrypt');
const { validationResult } = require('express-validator');
const { User } = require('../models');
const { HttpError } = require('../middleware/errorHandler');

const ROUNDS = parseInt(process.env.BCRYPT_ROUNDS, 10) || 10;
// фиктивный hash: сравниваем с ним, если email не найден (одинаковое время ответа)
const DUMMY_HASH = bcrypt.hashSync('dummy-password', ROUNDS);

exports.showRegister = (req, res) => {
    if (req.session.user) return res.redirect('/profile');
    res.render('auth/register', { title: 'Регистрация' });
};

exports.register = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;
        const result = validationResult(req);

        if (!result.isEmpty()) {
            return res.status(400).render('auth/register', {
                title: 'Регистрация',
                errors: result.array({ onlyFirstError: true }).map((e) => e.msg),
                old: { name, email } // пароль обратно в форму не передаём
            });
        }

        const existing = await User.findOne({ where: { email } });
        if (existing) {
            return res.status(409).render('auth/register', {
                title: 'Регистрация',
                errors: ['Пользователь с таким email уже зарегистрирован'],
                old: { name, email }
            });
        }

        const hashedPassword = await bcrypt.hash(password, ROUNDS);

        // роль НЕ берётся из req.body — всегда 'user' (значение по умолчанию)
        await User.create({ name, email, password: hashedPassword });

        req.session.flash = { type: 'success', message: 'Регистрация прошла успешно. Теперь войдите.' };
        res.redirect('/login');
    } catch (error) {
        next(error);
    }
};

exports.showLogin = (req, res) => {
    if (req.session.user) return res.redirect('/profile');
    res.render('auth/login', { title: 'Вход' });
};

exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        const result = validationResult(req);

        if (!result.isEmpty()) {
            return res.status(400).render('auth/login', {
                title: 'Вход',
                errors: result.array({ onlyFirstError: true }).map((e) => e.msg),
                old: { email }
            });
        }

        const user = await User.findOne({ where: { email } });
        const passwordOk = await bcrypt.compare(password, user ? user.password : DUMMY_HASH);

        if (!user || !passwordOk) {
            // общее сообщение: не сообщаем, существует ли email
            return res.status(401).render('auth/login', {
                title: 'Вход',
                errors: ['Неверный email или пароль'],
                old: { email }
            });
        }

        user.lastLogin = new Date();
        await user.save();

        // новая сессия после входа (защита от session fixation)
        await new Promise((resolve, reject) => {
            req.session.regenerate((err) => (err ? reject(err) : resolve()));
        });

        req.session.user = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        }; // пароль в сессию не кладём

        req.session.save((err) => {
            if (err) return next(err);
            res.redirect('/profile');
        });
    } catch (error) {
        next(error);
    }
};

exports.logout = (req, res, next) => {
    req.session.destroy((err) => {
        if (err) return next(err);
        res.clearCookie('connect.sid');
        res.redirect('/login');
    });
};

exports.profile = async (req, res, next) => {
    try {
        const user = await User.findByPk(req.session.user.id, {
            attributes: ['id', 'name', 'email', 'role', 'createdAt', 'lastLogin'] // без password
        });
        if (!user) {
            return req.session.destroy(() => res.redirect('/login'));
        }
        res.render('profile', { title: 'Профиль', profile: user });
    } catch (error) {
        next(error);
    }
};

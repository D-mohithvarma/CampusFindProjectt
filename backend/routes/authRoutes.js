
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/user');

const router = express.Router();

// ==============================
// STUDENT REGISTRATION
// ==============================

router.post('/register', async (req, res) => {
    try {
        const { name, email, password } = req.body || {};

        if (!name || !email || !password) {
            return res.status(400).json({
                message: 'Please provide name, email and password.'
            });
        }

        if (typeof password !== 'string' || password.length < 8) {
            return res.status(400).json({
                message: 'Password must contain at least 8 characters.'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: 'This email is already registered.'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const newUser = new User({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role: 'student'
        });

        await newUser.save();

        return res.status(201).json({
            message: 'Registration successful!',
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role
            }
        });

    } catch (error) {
        console.error('REGISTRATION ERROR:', error);

        if (error.code === 11000) {
            return res.status(409).json({
                message: 'This email is already registered.'
            });
        }

        return res.status(500).json({
            message: 'Registration failed.'
        });
    }
});


// ==============================
// STUDENT AND ADMIN LOGIN
// ==============================

router.post('/login', async (req, res) => {
    console.log('NEW LOGIN ROUTE VERSION 123');

    try {
        const { email, password } = req.body || {};

        if (!email || !password) {
            return res.status(400).json({
                message: 'Please provide email and password.'
            });
        }

        if (typeof email !== 'string' ||
            typeof password !== 'string') {
            return res.status(400).json({
                message: 'Invalid login details.'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        console.log('Looking up login account...');

        const user = await User.findOne({
            email: normalizedEmail
        });

        if (!user) {
            console.log('LOGIN RESULT: Account not found');

            return res.status(401).json({
                message: 'Invalid email or password.'
            });
        }

        console.log('Account found. Checking password...');

        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatch) {
            console.log('LOGIN RESULT: Password mismatch');

            return res.status(401).json({
                message: 'Invalid email or password.'
            });
        }

        console.log('Password verified.');

        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET is missing from .env');
        }

        const token = jwt.sign(
            {
                userId: user._id.toString(),
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '1d'
            }
        );

        console.log('LOGIN SUCCESS:', user.role);

        return res.status(200).json({
            message: 'Login successful!',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error('LOGIN BACKEND ERROR:', error);

        return res.status(500).json({
            message: 'Login failed.',
            error: error.message
        });
    }
});

module.exports = router;

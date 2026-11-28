
require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const readline = require('readline/promises');
const User = require('../models/user');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

async function createAdmin() {
    try {
        const name = await rl.question('Enter admin name: ');
        const email = (await rl.question('Enter admin email: '))
            .trim()
            .toLowerCase();

        const password = await rl.question('Enter admin password: ');
        const confirmPassword = await rl.question('Confirm admin password: ');

        if (!name.trim() || !email || !password) {
            console.log('All fields are required.');
            return;
        }

        if (password.length < 8) {
            console.log('Password must contain at least 8 characters.');
            return;
        }

        if (password !== confirmPassword) {
            console.log('Passwords do not match.');
            return;
        }

        await mongoose.connect(process.env.MONGO_URI);

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            console.log('This email already has an account. No changes made.');
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const admin = new User({
            name: name.trim(),
            email,
            password: hashedPassword,
            role: 'admin'
        });

        await admin.save();

        console.log('\nAdmin account created successfully!');
        console.log('Name:', admin.name);
        console.log('Email:', admin.email);
        console.log('Role:', admin.role);

    } catch (error) {
        console.log('Error:', error.message);
    } finally {
        rl.close();
        await mongoose.disconnect().catch(() => {});
    }
}

createAdmin();


require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const readline = require('readline/promises');
const User = require('../models/user');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

async function resetAdminPassword() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to database:', mongoose.connection.name);

        const email = (
            await rl.question('Enter admin email: ')
        ).trim().toLowerCase();

        const password = await rl.question('Enter new password: ');
        const confirmPassword = await rl.question('Confirm new password: ');

        if (password.length < 8) {
            console.log('Password must contain at least 8 characters.');
            return;
        }

        if (password !== confirmPassword) {
            console.log('Passwords do not match.');
            return;
        }

        const admin = await User.findOne({
            email: email,
            role: 'admin'
        });

        if (!admin) {
            console.log('Admin account not found.');
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        admin.password = hashedPassword;
        await admin.save();

        const updatedAdmin = await User.findOne({
            email: email,
            role: 'admin'
        });

        const verified = await bcrypt.compare(
            password,
            updatedAdmin.password
        );

        console.log('Password saved successfully.');
        console.log('Password verification:', verified);

    } catch (error) {
        console.log('Error:', error.message);
    } finally {
        rl.close();
        await mongoose.disconnect().catch(() => {});
    }
}

resetAdminPassword();

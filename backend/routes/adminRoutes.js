
const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

const Item = require('../models/item');
const User = require('../models/user');
const authMiddleware = require('../middleware/authMiddleware');

const adminOnly = (req, res, next) => {
    if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
            message: 'Admin access required.'
        });
    }

    next();
};

router.use(authMiddleware, adminOnly);

router.get('/stats', async (req, res) => {
    try {
        const [
            totalItems,
            lostItems,
            foundItems,
            activeItems,
            claimedItems,
            returnedItems,
            totalUsers
        ] = await Promise.all([
            Item.countDocuments(),
            Item.countDocuments({ type: 'Lost' }),
            Item.countDocuments({ type: 'Found' }),
            Item.countDocuments({ status: 'Active' }),
            Item.countDocuments({ status: 'Claimed' }),
            Item.countDocuments({ status: 'Returned' }),
            User.countDocuments({ role: 'student' })
        ]);

        res.json({
            totalItems,
            lostItems,
            foundItems,
            activeItems,
            claimedItems,
            returnedItems,
            totalUsers
        });

    } catch (error) {
        console.error('Dashboard statistics error:', error);

        res.status(500).json({
            message: 'Unable to load dashboard statistics.'
        });
    }
});

router.get('/items', async (req, res) => {
    try {
        const items = await Item.find().sort({ createdAt: -1 });

        res.json(items);

    } catch (error) {
        console.error('Admin items error:', error);

        res.status(500).json({
            message: 'Unable to load items.'
        });
    }
});

router.patch('/items/:id', async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid item ID.'
            });
        }

        const { status } = req.body;

        if (!['Active', 'Claimed', 'Returned'].includes(status)) {
            return res.status(400).json({
                message: 'Invalid item status.'
            });
        }

        const item = await Item.findByIdAndUpdate(
            req.params.id,
            { status },
            {
                new: true,
                runValidators: true
            }
        );

        if (!item) {
            return res.status(404).json({
                message: 'Item not found.'
            });
        }

        res.json({
            message: 'Item status updated successfully.',
            item
        });

    } catch (error) {
        console.error('Update item error:', error);

        res.status(500).json({
            message: 'Unable to update item.'
        });
    }
});

router.delete('/items/:id', async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid item ID.'
            });
        }

        const item = await Item.findByIdAndDelete(req.params.id);

        if (!item) {
            return res.status(404).json({
                message: 'Item not found.'
            });
        }

        res.json({
            message: 'Item deleted successfully.'
        });

    } catch (error) {
        console.error('Delete item error:', error);

        res.status(500).json({
            message: 'Unable to delete item.'
        });
    }
});

router.get('/students', async (req, res) => {
    try {
        const students = await User.find({
            role: 'student'
        })
        .select('name email createdAt')
        .sort({ createdAt: -1 });

        res.json(students);

    } catch (error) {
        console.error('Students loading error:', error);

        res.status(500).json({
            message: 'Unable to load students.'
        });
    }
});

module.exports = router;

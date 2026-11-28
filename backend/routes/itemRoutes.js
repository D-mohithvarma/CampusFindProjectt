
const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

const Item = require('../models/item');
const authMiddleware = require('../middleware/authMiddleware');


router.post('/report', authMiddleware, async (req, res) => {
    try {
        const newItem = new Item(req.body);

        const savedItem = await newItem.save();

        res.status(201).json({
            message: 'Item reported successfully!',
            item: savedItem
        });

    } catch (error) {
        res.status(400).json({
            message: 'Failed to report item',
            error: error.message
        });
    }
});


router.get('/all', async (req, res) => {
    try {
        const { search, type, category, location } = req.query;

        const filter = {};

        if (type) {
            filter.type = type;
        }

        if (category) {
            filter.category = category;
        }

        if (location) {
            filter.location = {
                $regex: location,
                $options: 'i'
            };
        }

        if (search) {
            filter.$or = [
                {
                    itemName: {
                        $regex: search,
                        $options: 'i'
                    }
                },
                {
                    description: {
                        $regex: search,
                        $options: 'i'
                    }
                }
            ];
        }

        const items = await Item.find(filter)
            .sort({ createdAt: -1 });

        res.status(200).json(items);

    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch items',
            error: error.message
        });
    }
});


router.get('/:id', async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid item ID'
            });
        }

        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({
                message: 'Item not found'
            });
        }

        res.status(200).json(item);

    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch item',
            error: error.message
        });
    }
});



router.put('/:id', async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid item ID'
            });
        }

        const allowedFields = [
            'type',
            'itemName',
            'category',
            'description',
            'location',
            'date',
            'studentName',
            'contactEmail',
            'image',
            'status'
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        const updatedItem = await Item.findByIdAndUpdate(
            req.params.id,
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedItem) {
            return res.status(404).json({
                message: 'Item not found'
            });
        }

        res.status(200).json({
            message: 'Item updated successfully!',
            item: updatedItem
        });

    } catch (error) {
        res.status(400).json({
            message: 'Failed to update item',
            error: error.message
        });
    }
});


router.delete('/:id', async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid item ID'
            });
        }

        const deletedItem = await Item.findByIdAndDelete(
            req.params.id
        );

        if (!deletedItem) {
            return res.status(404).json({
                message: 'Item not found'
            });
        }

        res.status(200).json({
            message: 'Item deleted successfully!'
        });

    } catch (error) {
        res.status(500).json({
            message: 'Failed to delete item',
            error: error.message
        });
    }
});

module.exports = router;

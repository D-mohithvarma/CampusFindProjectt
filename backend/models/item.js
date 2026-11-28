
const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema(
    {
        type: {
            type: String,
            enum: ['Lost', 'Found'],
            required: true
        },

        itemName: {
            type: String,
            required: true,
            trim: true
        },

        category: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            required: true,
            trim: true
        },

        location: {
            type: String,
            required: true,
            trim: true
        },

        date: {
            type: Date,
            required: true
        },

        studentName: {
            type: String,
            required: true,
            trim: true
        },

        contactEmail: {
            type: String,
            required: true,
            trim: true,
            lowercase: true
        },

        image: {
            type: String,
            default: ''
        },

        status: {
            type: String,
            enum: ['Active', 'Claimed', 'Returned'],
            default: 'Active'
        }
    },
    {
        timestamps: true
    }
);

const Item = mongoose.model('Item', itemSchema);

module.exports = Item;

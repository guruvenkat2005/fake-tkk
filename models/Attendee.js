const mongoose = require('mongoose');

const attendeeSchema = new mongoose.Schema({
    code: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    status: {
        type: String,
        enum: ['pending', 'registered', 'redeemed'],
        default: 'pending'
    },
    registeredAt: {
        type: Date
    },
    redeemedAt: {
        type: Date
    },
    registeredBy: {
        type: String
    },
    redeemedBy: {
        type: String
    }
}, {
    timestamps: true
});
module.exports = mongoose.model('Attendee', attendeeSchema);

    
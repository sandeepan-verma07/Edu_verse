const mongoose = require('mongoose');

const FeedbackSchema = new mongoose.Schema({
    type: {
        type: String,
        required: true,
        enum: ['Course', 'Facilities', 'Events', 'Administration', 'Suggestion']
    },
    subject: {
        type: String,
        required: true
    },
    content: {
        type: String,
        required: true
    },
    anonymous: {
        type: Boolean,
        default: false
    },
    submittedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Feedback', FeedbackSchema);

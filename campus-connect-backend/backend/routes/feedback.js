const express = require('express');
const router = express.Router();
const Feedback = require('../models/Feedback');
const auth = require('../middleware/auth');

// @route   GET api/feedback
// @desc    Get all feedback for logged-in user
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        const feedback = await Feedback.find({ submittedBy: req.user.id })
            .sort({ createdAt: -1 });
        res.json(feedback);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET api/feedback/all
// @desc    Get all feedback (admin only)
// @access  Private
router.get('/all', auth, async (req, res) => {
    try {
        const feedback = await Feedback.find()
            .sort({ createdAt: -1 })
            .populate('submittedBy', 'name studentId email');
        res.json(feedback);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST api/feedback
// @desc    Submit new feedback
// @access  Private
router.post('/', auth, async (req, res) => {
    const { type, subject, content, anonymous } = req.body;

    try {
        const newFeedback = new Feedback({
            type,
            subject,
            content,
            anonymous,
            submittedBy: anonymous ? null : req.user.id
        });

        const feedback = await newFeedback.save();
        res.json(feedback);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   DELETE api/feedback/:id
// @desc    Delete feedback
// @access  Private
router.delete('/:id', auth, async (req, res) => {
    try {
        const feedback = await Feedback.findById(req.params.id);
        
        if (!feedback) {
            return res.status(404).json({ message: 'Feedback not found' });
        }

        // Check if user owns the feedback
        if (feedback.submittedBy && feedback.submittedBy.toString() !== req.user.id) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        await Feedback.findByIdAndDelete(req.params.id);
        res.json({ message: 'Feedback removed' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;

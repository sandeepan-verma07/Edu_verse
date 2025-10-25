const express = require('express');
const router = express.Router();
const Complaint = require('../models/Complaint');
const auth = require('../middleware/auth');

// @route   GET api/complaints
// @desc    Get all complaints for logged-in user
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        const complaints = await Complaint.find({ submittedBy: req.user.id })
            .sort({ createdAt: -1 });
        res.json(complaints);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET api/complaints/all
// @desc    Get all complaints (admin only)
// @access  Private
router.get('/all', auth, async (req, res) => {
    try {
        const complaints = await Complaint.find()
            .sort({ createdAt: -1 })
            .populate('submittedBy', 'name studentId email');
        res.json(complaints);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST api/complaints
// @desc    Create new complaint
// @access  Private
router.post('/', auth, async (req, res) => {
    const { category, subject, description, priority } = req.body;

    try {
        const newComplaint = new Complaint({
            category,
            subject,
            description,
            priority,
            submittedBy: req.user.id
        });

        const complaint = await newComplaint.save();
        res.json(complaint);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   PUT api/complaints/:id
// @desc    Update complaint status
// @access  Private
router.put('/:id', auth, async (req, res) => {
    const { status } = req.body;

    try {
        let complaint = await Complaint.findById(req.params.id);
        
        if (!complaint) {
            return res.status(404).json({ message: 'Complaint not found' });
        }

        complaint.status = status || complaint.status;
        complaint.updatedAt = Date.now();

        await complaint.save();
        res.json(complaint);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   DELETE api/complaints/:id
// @desc    Delete complaint
// @access  Private
router.delete('/:id', auth, async (req, res) => {
    try {
        const complaint = await Complaint.findById(req.params.id);
        
        if (!complaint) {
            return res.status(404).json({ message: 'Complaint not found' });
        }

        // Check if user owns the complaint
        if (complaint.submittedBy.toString() !== req.user.id) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        await Complaint.findByIdAndDelete(req.params.id);
        res.json({ message: 'Complaint removed' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;

const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const auth = require('../middleware/auth');

// @route   GET api/events
// @desc    Get all events and notices
// @access  Public
router.get('/', async (req, res) => {
    try {
        const events = await Event.find()
            .sort({ date: -1 })
            .populate('createdBy', 'name studentId');
        res.json(events);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET api/events/:id
// @desc    Get event by ID
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        const event = await Event.findById(req.params.id)
            .populate('createdBy', 'name studentId');
        
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }
        
        res.json(event);
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ message: 'Event not found' });
        }
        res.status(500).send('Server Error');
    }
});

// @route   POST api/events
// @desc    Create new event/notice
// @access  Private
router.post('/', auth, async (req, res) => {
    const { title, description, date, priority, type } = req.body;

    try {
        const newEvent = new Event({
            title,
            description,
            date,
            priority,
            type,
            createdBy: req.user.id
        });

        const event = await newEvent.save();
        res.json(event);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   PUT api/events/:id
// @desc    Update event
// @access  Private
router.put('/:id', auth, async (req, res) => {
    const { title, description, date, priority, type } = req.body;

    try {
        let event = await Event.findById(req.params.id);
        
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        // Update fields
        event.title = title || event.title;
        event.description = description || event.description;
        event.date = date || event.date;
        event.priority = priority || event.priority;
        event.type = type || event.type;

        await event.save();
        res.json(event);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   DELETE api/events/:id
// @desc    Delete event
// @access  Private
router.delete('/:id', auth, async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);
        
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        await Event.findByIdAndDelete(req.params.id);
        res.json({ message: 'Event removed' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;

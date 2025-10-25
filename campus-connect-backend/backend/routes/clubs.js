const express = require('express');
const router = express.Router();
const Club = require('../models/Club');
const User = require('../models/User');
const auth = require('../middleware/auth');

// @route   GET api/clubs
// @desc    Get all clubs
// @access  Public
router.get('/', async (req, res) => {
    try {
        const clubs = await Club.find()
            .select('-members')
            .sort({ memberCount: -1 });
        res.json(clubs);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET api/clubs/:id
// @desc    Get club by ID
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        const club = await Club.findById(req.params.id)
            .populate('members', 'name studentId email');
        
        if (!club) {
            return res.status(404).json({ message: 'Club not found' });
        }
        
        res.json(club);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST api/clubs
// @desc    Create new club
// @access  Private
router.post('/', auth, async (req, res) => {
    const { name, description } = req.body;

    try {
        // Check if club already exists
        let club = await Club.findOne({ name });
        if (club) {
            return res.status(400).json({ message: 'Club already exists' });
        }

        const newClub = new Club({
            name,
            description,
            members: [req.user.id],
            memberCount: 1
        });

        club = await newClub.save();
        res.json(club);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST api/clubs/:id/join
// @desc    Join a club
// @access  Private
router.post('/:id/join', auth, async (req, res) => {
    try {
        const club = await Club.findById(req.params.id);
        
        if (!club) {
            return res.status(404).json({ message: 'Club not found' });
        }

        // Check if already a member
        if (club.members.includes(req.user.id)) {
            return res.status(400).json({ message: 'Already a member' });
        }

        club.members.push(req.user.id);
        club.memberCount = club.members.length;
        
        await club.save();
        res.json(club);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST api/clubs/:id/leave
// @desc    Leave a club
// @access  Private
router.post('/:id/leave', auth, async (req, res) => {
    try {
        const club = await Club.findById(req.params.id);
        
        if (!club) {
            return res.status(404).json({ message: 'Club not found' });
        }

        // Remove user from members
        club.members = club.members.filter(
            member => member.toString() !== req.user.id
        );
        club.memberCount = club.members.length;
        
        await club.save();
        res.json(club);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST api/clubs/:id/projects
// @desc    Add project to club
// @access  Private
router.post('/:id/projects', auth, async (req, res) => {
    const { name, description } = req.body;

    try {
        const club = await Club.findById(req.params.id);
        
        if (!club) {
            return res.status(404).json({ message: 'Club not found' });
        }

        // Check if user is member
        if (!club.members.includes(req.user.id)) {
            return res.status(401).json({ message: 'Not a club member' });
        }

        const newProject = {
            name,
            description,
            status: 'In Progress',
            members: 1
        };

        club.projects.push(newProject);
        await club.save();
        
        res.json(club);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   DELETE api/clubs/:clubId/projects/:projectId
// @desc    Delete project from club
// @access  Private
router.delete('/:clubId/projects/:projectId', auth, async (req, res) => {
    try {
        const club = await Club.findById(req.params.clubId);
        
        if (!club) {
            return res.status(404).json({ message: 'Club not found' });
        }

        // Check if user is member
        if (!club.members.includes(req.user.id)) {
            return res.status(401).json({ message: 'Not a club member' });
        }

        club.projects = club.projects.filter(
            project => project._id.toString() !== req.params.projectId
        );
        
        await club.save();
        res.json(club);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;

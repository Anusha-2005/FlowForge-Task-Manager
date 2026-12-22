'use strict';

const express = require('express');
const { authenticate } = require('../middleware/auth');
const { getRecommendations } = require('../controllers/workloadCoachController');

const router = express.Router();

// Recommendations are private to the authenticated user.
router.use(authenticate);
router.get('/recommendations', getRecommendations);

module.exports = router;

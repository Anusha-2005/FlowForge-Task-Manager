'use strict';

const asyncHandler = require('../utils/asyncHandler');
const { getWorkloadRecommendations } = require('../services/workloadCoachService');

const getRecommendations = asyncHandler(async (req, res) => {
  const recommendations = await getWorkloadRecommendations(req.user.id);
  res.status(200).json(recommendations);
});

module.exports = { getRecommendations };

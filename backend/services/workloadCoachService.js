'use strict';

const issueModel = require('../models/issueModel');
const { recommendWorkload } = require('./workloadRecommendationService');

async function getWorkloadRecommendations(userId, options = {}) {
  if (!userId) {
    const error = new TypeError('A user ID is required to build workload recommendations.');
    error.statusCode = 400;
    throw error;
  }

  // The query is scoped to the authenticated user; clients cannot supply another user ID.
  const assignedIssues = await issueModel.findAssignedUnresolved(userId);
  return recommendWorkload(assignedIssues, options);
}

module.exports = { getWorkloadRecommendations };

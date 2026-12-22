'use strict';

const issueModel = require('../models/issueModel');
const { recommendWorkload } = require('./workloadRecommendationService');
const { requestAiRecommendation } = require('./workloadAiProvider');

async function getWorkloadRecommendations(userId, options = {}) {
  if (!userId) {
    const error = new TypeError('A user ID is required to build workload recommendations.');
    error.statusCode = 400;
    throw error;
  }

  // The query is scoped to the authenticated user; clients cannot supply another user ID.
  const assignedIssues = await issueModel.findAssignedUnresolved(userId);
  const baseline = recommendWorkload(assignedIssues, options);

  if (!baseline.pendingCount) return baseline;

  try {
    const aiResult = await (options.aiProvider || requestAiRecommendation)(baseline, options.aiOptions || {});
    return aiResult || baseline;
  } catch (error) {
    // Provider outages or invalid responses must never block the deterministic result.
    if (options.onAiError) options.onAiError(error);
    return {
      ...baseline,
      fallbackReason: 'AI provider unavailable or returned an invalid response; rule-based recommendations are shown.'
    };
  }
}

module.exports = { getWorkloadRecommendations };

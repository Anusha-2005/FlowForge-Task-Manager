'use strict';

const MAX_TASKS = 20;
const REQUEST_TIMEOUT_MS = 8000;

function getProviderConfig(config) {
  // Configuration is dependency-injected by the caller. This module never reads
  // process.env or any ambient environment variable.
  if (!config || typeof config !== 'object') return null;
  const { endpoint, apiKey, model } = config;
  if (typeof endpoint !== 'string' || typeof apiKey !== 'string' || typeof model !== 'string') return null;
  if (!endpoint.trim() || !apiKey.trim() || !model.trim()) return null;

  let parsed;
  try {
    parsed = new URL(endpoint);
  } catch {
    return null;
  }
  if (parsed.protocol !== 'https:' && parsed.hostname !== 'localhost' && parsed.hostname !== '127.0.0.1') {
    return null;
  }
  return { endpoint: parsed.toString(), apiKey, model };
}

function extractMessageContent(payload) {
  return payload?.choices?.[0]?.message?.content;
}

function parseProviderContent(content) {
  if (typeof content !== 'string') throw new Error('AI provider returned no message content.');
  const cleaned = content.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  return JSON.parse(cleaned);
}

function validateAiRecommendation(candidate, baseline) {
  if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) {
    throw new Error('AI response must be an object.');
  }
  const allowed = new Set(baseline.nextTasks.concat(baseline.recommendedTask || []).filter(Boolean).map(task => task.taskId));
  const { recommendedTaskId: recommendedId, nextTaskIds: nextIds } = candidate;
  if (recommendedId !== null && typeof recommendedId !== 'string') {
    throw new Error('AI response must include a string or null recommendedTaskId.');
  }
  if (recommendedId !== null && !allowed.has(recommendedId)) {
    throw new Error('AI response referenced a task outside the authenticated task list.');
  }
  if (!Array.isArray(nextIds) || nextIds.some(id => typeof id !== 'string' || !allowed.has(id)) ||
      new Set(nextIds).size !== nextIds.length) {
    throw new Error('AI response contains invalid next task IDs.');
  }
  if (recommendedId && nextIds.includes(recommendedId)) {
    throw new Error('Recommended task cannot also appear in the next task list.');
  }

  const byId = new Map(baseline.nextTasks.concat(baseline.recommendedTask || []).filter(Boolean).map(task => [task.taskId, task]));
  const recommendedTask = recommendedId ? byId.get(recommendedId) : null;
  const nextTasks = nextIds.slice(0, 3).map(id => byId.get(id));
  const explanation = typeof candidate.explanation === 'string'
    ? candidate.explanation.trim().slice(0, 500)
    : '';
  return {
    ...baseline,
    engine: 'ai-assisted',
    recommendedTask,
    nextTasks,
    explanation: explanation || 'AI-assisted prioritization based on the supplied task metadata.',
    limitations: baseline.limitations.concat('AI suggestions may be inaccurate; verify deadlines and priorities.')
  };
}

async function requestAiRecommendation(baseline, options = {}) {
  const config = getProviderConfig(options.config);
  if (!config) return null;

  const tasks = [baseline.recommendedTask, ...baseline.nextTasks]
    .filter(Boolean)
    .slice(0, MAX_TASKS)
    .map(({ taskId, title, priority, status, dueDate, estimatedEffort, reasonCodes }) => ({
      taskId, title, priority, status, dueDate, estimatedEffort, reasonCodes
    }));
  if (!tasks.length) return null;

  const fetchImpl = options.fetchImpl || fetch;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetchImpl(config.endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: config.model,
        temperature: 0,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content: 'You prioritize work tasks. Return JSON only with recommendedTaskId (string or null), nextTaskIds (array of strings), and explanation (short string). Select only IDs supplied by the user. Do not invent IDs or change task facts. Prioritize deadlines, urgency, and workflow state.'
          },
          { role: 'user', content: JSON.stringify({ tasks }) }
        ]
      }),
      signal: controller.signal
    });
    if (!response.ok) throw new Error(`AI provider request failed with status ${response.status}.`);
    const payload = await response.json();
    const candidate = parseProviderContent(extractMessageContent(payload));
    return validateAiRecommendation(candidate, baseline);
  } finally {
    clearTimeout(timeout);
  }
}

module.exports = {
  getProviderConfig,
  parseProviderContent,
  validateAiRecommendation,
  requestAiRecommendation
};

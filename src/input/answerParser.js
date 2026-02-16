import logger from '../utils/logger.js';

/**
 * Parses raw chat input into structured game commands.
 * Expects formats like: "2IN", "IN2" (case insensitive)
 */
export function parseAnswer(input) {
    if (!input || typeof input !== 'string') return null;

    const trimmed = input.trim().toUpperCase();

    // Regex for "2IN" or "IN2"
    // ^ beginning
    // (\d+)\s*IN or IN\s*(\d+)
    // $ end

    // Matches "2IN", "2 IN", "IN 2", "IN2"
    const match = trimmed.match(/^(\d+)\s*IN$/) || trimmed.match(/^IN\s*(\d+)$/);

    if (match) {
        const value = parseInt(match[1], 10);
        // Basic validation: must be positive integer
        if (value > 0) {
            return {
                type: 'ANSWER',
                value: value,
                raw: input
            };
        }
    }

    return null;
}

export function validateAnswer(answer, validRange = { min: 1, max: 99 }) {
    if (!answer || answer.type !== 'ANSWER') return false;
    return answer.value >= validRange.min && answer.value <= validRange.max;
}

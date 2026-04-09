// ============================================
// JavaScript Journey: Zero to Hero — Exercise Checker
// ============================================

import { getOutputText } from './runner.js';
import { markExerciseDone } from './progress.js';

/**
 * Validate an exercise result.
 * @param {Object} exercise - Exercise section data from JSON
 * @param {string} code - The user's code
 * @param {string} output - The console output
 * @param {number} lessonId
 * @param {number} exerciseIndex
 * @returns {{ passed: boolean, message: string }}
 */
export function validateExercise(exercise, code, output, lessonId, exerciseIndex) {
  let passed = false;
  let message = '';

  try {
    if (exercise.validation) {
      // Validation can be:
      // - "output.includes('hello')" — check output text
      // - "output.length > 0" — any output
      // - "code.includes('const')" — check code pattern
      // - Custom function string

      const validationFn = new Function('output', 'code', `return ${exercise.validation}`);
      passed = validationFn(output, code);
    } else if (exercise.expectedOutput) {
      // Simple exact-match on expected output
      const expected = exercise.expectedOutput.trim();
      const actual = output.trim();
      passed = actual === expected;
    } else {
      // No validation defined — accept any non-empty output
      passed = output.trim().length > 0;
    }
  } catch (e) {
    passed = false;
    message = `Validation error: ${e.message}`;
  }

  if (passed) {
    message = exercise.successMessage || '✓ Great work! Exercise completed.';
    markExerciseDone(lessonId, exerciseIndex);
  } else {
    message = exercise.failMessage || '✗ Not quite right. Try again or check the hints.';
  }

  return { passed, message };
}

/**
 * Show exercise result in the UI.
 */
export function showExerciseResult(index, passed, message) {
  const resultEl = document.getElementById(`exercise-result-${index}`);
  if (!resultEl) return;

  resultEl.className = `exercise__result ${passed ? 'success' : 'failure'}`;
  resultEl.textContent = message;
  resultEl.style.display = 'block';

  // Auto-scroll to result
  resultEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

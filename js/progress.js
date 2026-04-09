// ============================================
// JavaScript Journey: Zero to Hero — Progress Tracking
// ============================================

const STORAGE_KEY = 'jsjourney_progress';

const defaultProgress = {
  completed: [],
  quizScores: {},
  currentLesson: 1,
  exercisesDone: {}
};

/**
 * Get progress from localStorage.
 */
export function getProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...defaultProgress, ...JSON.parse(raw) } : { ...defaultProgress };
  } catch {
    return { ...defaultProgress };
  }
}

/**
 * Save progress to localStorage.
 */
export function saveProgress(progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch (e) {
    console.warn('Could not save progress:', e);
  }
}

/**
 * Mark a lesson as completed.
 */
export function completeLesson(lessonId) {
  const progress = getProgress();
  if (!progress.completed.includes(lessonId)) {
    progress.completed.push(lessonId);
    progress.completed.sort((a, b) => a - b);
  }
  saveProgress(progress);
  return progress;
}

/**
 * Check if a lesson is completed.
 */
export function isLessonCompleted(lessonId) {
  return getProgress().completed.includes(lessonId);
}

/**
 * Save quiz score for a lesson.
 */
export function saveQuizScore(lessonId, score) {
  const progress = getProgress();
  progress.quizScores[lessonId] = Math.max(score, progress.quizScores[lessonId] || 0);
  saveProgress(progress);
}

/**
 * Save current lesson position.
 */
export function setCurrentLesson(lessonId) {
  const progress = getProgress();
  progress.currentLesson = lessonId;
  saveProgress(progress);
}

/**
 * Track exercise completion within a lesson.
 */
export function markExerciseDone(lessonId, exerciseIndex) {
  const progress = getProgress();
  const key = `${lessonId}`;
  if (!progress.exercisesDone[key]) progress.exercisesDone[key] = [];
  if (!progress.exercisesDone[key].includes(exerciseIndex)) {
    progress.exercisesDone[key].push(exerciseIndex);
  }
  saveProgress(progress);
}

/**
 * Get completion percentage.
 */
export function getCompletionPercent() {
  const progress = getProgress();
  return Math.round((progress.completed.length / 50) * 100);
}

/**
 * Reset all progress.
 */
export function resetProgress() {
  localStorage.removeItem(STORAGE_KEY);
}

// ============================================
// JavaScript Journey: Zero to Hero — Main App (Lesson Shell)
// ============================================

import { initEditor, getCode, setCode, setStarterCode } from './editor.js';
import { initRunner, runCode, clearOutput } from './runner.js';
import { initNav, getLessonTitle } from './nav.js';
import { renderLesson } from './renderer.js';
import { completeLesson, setCurrentLesson, getProgress } from './progress.js';
import { padId, $ } from './utils.js';

// ── Get Lesson ID from URL ──────────────────
const params = new URLSearchParams(window.location.search);
const lessonId = parseInt(params.get('id') || '1', 10);

// ── State ───────────────────────────────────
let currentLesson = null;

// ── Initialize ──────────────────────────────
async function init() {
  // Track current lesson
  setCurrentLesson(lessonId);

  // Init sidebar nav
  initNav(lessonId);

  // Init code runner
  initRunner();

  // Update nav title
  const titleEl = document.getElementById('lessonTitle');
  if (titleEl) titleEl.textContent = `Lesson ${lessonId}: ${getLessonTitle(lessonId)}`;

  // Update page title
  document.title = `Lesson ${lessonId}: ${getLessonTitle(lessonId)} — JavaScript Journey: Zero to Hero`;

  // Setup prev/next buttons
  setupNavButtons();

  // Load lesson data
  try {
    const response = await fetch(`lessons/lesson-${padId(lessonId)}.json`);
    if (!response.ok) throw new Error(`Lesson ${lessonId} not found`);
    currentLesson = await response.json();
  } catch (e) {
    showLessonError(e.message);
    return;
  }

  // Render theory content
  const theoryContainer = document.getElementById('theoryContent');
  renderLesson(currentLesson, theoryContainer, handleTryCode);

  // Determine starter code
  const starterCode = getStarterCode(currentLesson);

  // Init Monaco editor
  try {
    await initEditor('editorContainer', starterCode);
  } catch (e) {
    console.error('Failed to init Monaco:', e);
    showEditorFallback(starterCode);
  }

  // Show preview tab for DOM lessons (21-30)
  if (lessonId >= 21 && lessonId <= 30) {
    const previewTab = document.getElementById('previewTab');
    if (previewTab) previewTab.style.display = '';
  }

  // Wire up buttons
  setupButtons();

  // Keyboard shortcuts
  setupKeyboardShortcuts();

  // Output panel resize
  setupResize();

  // Listen for lesson-complete event
  window.addEventListener('lesson-complete', (e) => {
    const id = e.detail.lessonId;
    completeLesson(id);
    // Navigate to next lesson
    if (currentLesson.nextLesson) {
      window.location.href = `lesson.html?id=${currentLesson.nextLesson}`;
    } else if (id < 50) {
      window.location.href = `lesson.html?id=${id + 1}`;
    } else {
      window.location.href = 'index.html';
    }
  });
}

// ── Get Starter Code from Lesson ────────────
function getStarterCode(lesson) {
  if (!lesson.sections) return '// Write your code here\n';

  // Find the first exercise or code example with starter code
  for (const section of lesson.sections) {
    if (section.starterCode) return section.starterCode;
    if (section.type === 'code-example' && section.code) return section.code;
  }

  return '// Write your code here\nconsole.log("Hello, JavaScript!");\n';
}

// ── Handle "Try in Editor" ──────────────────
function handleTryCode(code) {
  setCode(code);
  setStarterCode(code);

  // Switch to editor tab if on preview
  activateTab('editor');

  // Scroll code panel into view on mobile
  if (window.innerWidth <= 900) {
    document.getElementById('codePanel')?.scrollIntoView({ behavior: 'smooth' });
  }
}

// ── Setup Buttons ───────────────────────────
function setupButtons() {
  // Run button
  const runBtn = document.getElementById('runBtn');
  if (runBtn) {
    runBtn.addEventListener('click', () => {
      const code = getCode();
      const options = {};

      // For DOM lessons, pass lesson HTML
      if (currentLesson && currentLesson.previewHTML) {
        options.html = currentLesson.previewHTML;
        options.showPreview = true;
      }

      runCode(code, options);
    });
  }

  // Reset button
  const resetBtn = document.getElementById('resetBtn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      const starter = getStarterCode(currentLesson);
      setCode(starter);
      setStarterCode(starter);
      clearOutput();
    });
  }

  // Clear output
  const clearBtn = document.getElementById('clearBtn');
  if (clearBtn) {
    clearBtn.addEventListener('click', clearOutput);
  }

  // Tab switching
  const tabs = document.querySelectorAll('.code-panel__tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      activateTab(tab.dataset.tab);
    });
  });
}

// ── Tab Activation ──────────────────────────
function activateTab(tabName) {
  const tabs = document.querySelectorAll('.code-panel__tab');
  tabs.forEach(t => t.classList.toggle('active', t.dataset.tab === tabName));

  const editorContainer = document.getElementById('editorContainer');
  const previewPanel = document.getElementById('previewPanel');
  const outputPanel = document.getElementById('outputPanel');
  const resizeHandle = document.getElementById('resizeHandle');

  if (tabName === 'editor') {
    if (editorContainer) editorContainer.style.display = '';
    if (previewPanel) previewPanel.classList.remove('visible');
    if (outputPanel) outputPanel.style.display = '';
    if (resizeHandle) resizeHandle.style.display = '';
  } else if (tabName === 'preview') {
    if (editorContainer) editorContainer.style.display = 'none';
    if (previewPanel) previewPanel.classList.add('visible');
    if (outputPanel) outputPanel.style.display = 'none';
    if (resizeHandle) resizeHandle.style.display = 'none';
  }
}

// ── Prev/Next Navigation ────────────────────
function setupNavButtons() {
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');

  if (prevBtn) {
    if (lessonId > 1) {
      prevBtn.addEventListener('click', () => {
        window.location.href = `lesson.html?id=${lessonId - 1}`;
      });
    } else {
      prevBtn.disabled = true;
      prevBtn.style.opacity = '0.3';
    }
  }

  if (nextBtn) {
    if (lessonId < 50) {
      nextBtn.addEventListener('click', () => {
        window.location.href = `lesson.html?id=${lessonId + 1}`;
      });
    } else {
      nextBtn.disabled = true;
      nextBtn.style.opacity = '0.3';
    }
  }
}

// ── Keyboard Shortcuts ──────────────────────
function setupKeyboardShortcuts() {
  document.addEventListener('keydown', (e) => {
    // Left arrow: previous lesson (when not in editor)
    if (e.key === 'ArrowLeft' && e.altKey && lessonId > 1) {
      window.location.href = `lesson.html?id=${lessonId - 1}`;
    }
    // Right arrow: next lesson
    if (e.key === 'ArrowRight' && e.altKey && lessonId < 50) {
      window.location.href = `lesson.html?id=${lessonId + 1}`;
    }
  });
}

// ── Output Panel Resize ─────────────────────
function setupResize() {
  const handle = document.getElementById('resizeHandle');
  const outputPanel = document.getElementById('outputPanel');
  const editorContainer = document.getElementById('editorContainer');

  if (!handle || !outputPanel || !editorContainer) return;

  let isResizing = false;
  let startY = 0;
  let startHeight = 0;

  handle.addEventListener('mousedown', (e) => {
    isResizing = true;
    startY = e.clientY;
    startHeight = outputPanel.offsetHeight;
    document.body.style.cursor = 'row-resize';
    document.body.style.userSelect = 'none';
  });

  document.addEventListener('mousemove', (e) => {
    if (!isResizing) return;
    const diff = startY - e.clientY;
    const newHeight = Math.max(100, Math.min(600, startHeight + diff));
    outputPanel.style.height = `${newHeight}px`;
  });

  document.addEventListener('mouseup', () => {
    if (isResizing) {
      isResizing = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    }
  });
}

// ── Error Display ───────────────────────────
function showLessonError(message) {
  const container = document.getElementById('theoryContent');
  if (container) {
    container.innerHTML = `
      <div style="text-align:center; padding: 4rem 2rem;">
        <div style="font-size:3rem; margin-bottom:1rem;">📚</div>
        <h2 style="margin-bottom:0.5rem;">Lesson Not Found</h2>
        <p style="color:var(--text-muted); margin-bottom:2rem;">${message}</p>
        <a href="index.html" class="btn btn--primary">← Back to Course Map</a>
      </div>
    `;
  }
}

// ── Editor Fallback (textarea) ──────────────
function showEditorFallback(code) {
  const container = document.getElementById('editorContainer');
  const loading = document.getElementById('editorLoading');
  if (loading) loading.style.display = 'none';

  if (container) {
    container.innerHTML = `
      <textarea id="fallbackEditor" style="
        width:100%; height:100%; background:var(--code-bg); color:var(--code-text);
        border:none; padding:16px; font-family:var(--font-code); font-size:15px;
        line-height:1.6; resize:none; outline:none;
      ">${code}</textarea>
    `;

    // Override getCode to use textarea
    window.__getCode = () => document.getElementById('fallbackEditor')?.value || '';
  }
}

// ── Start ───────────────────────────────────
init().catch(e => {
  console.error('Failed to initialize:', e);
  showLessonError(e.message);
});

// ============================================
// JavaScript Journey: Zero to Hero — Sidebar Navigation
// ============================================

import { getProgress } from './progress.js';
import { $ } from './utils.js';

const PHASES = [
  {
    num: 1, title: "Foundations & Primitives",
    lessons: [
      { id: 1,  title: "Welcome to JavaScript" },
      { id: 2,  title: "Variables & Constants" },
      { id: 3,  title: "Data Types & Type Coercion" },
      { id: 4,  title: "Operators & Expressions" },
      { id: 5,  title: "Strings & Template Literals" },
      { id: 6,  title: "Date & Time" },
      { id: 7,  title: "Conditionals" },
      { id: 8,  title: "Loops" },
      { id: 9,  title: "Practice: Foundations" },
      { id: 10, title: "Milestone: Quiz Game" },
    ]
  },
  {
    num: 2, title: "Functions & Data Structures",
    lessons: [
      { id: 11, title: "Functions: Declaration & Expression" },
      { id: 12, title: "Scope & Closures" },
      { id: 13, title: "Arrays" },
      { id: 14, title: "Array Methods: map, filter, reduce" },
      { id: 15, title: "Objects" },
      { id: 16, title: "Destructuring & Spread" },
      { id: 17, title: "JSON & Data Exchange" },
      { id: 18, title: "Regular Expressions" },
      { id: 19, title: "Practice: Functions & Data" },
      { id: 20, title: "Milestone: Data Dashboard" },
    ]
  },
  {
    num: 3, title: "The DOM & Interactivity",
    lessons: [
      { id: 21, title: "DOM: Selecting Elements" },
      { id: 22, title: "DOM: Events" },
      { id: 23, title: "DOM: Creating & Modifying Elements" },
      { id: 24, title: "Forms & Validation" },
      { id: 25, title: "Higher-Order Functions" },
      { id: 26, title: "Recursion" },
      { id: 27, title: "Error Handling" },
      { id: 28, title: "Local Storage & State" },
      { id: 29, title: "Practice: DOM & Interactivity" },
      { id: 30, title: "Milestone: Interactive App" },
    ]
  },
  {
    num: 4, title: "Async & OOP",
    lessons: [
      { id: 31, title: "Prototypes & Inheritance" },
      { id: 32, title: "Classes" },
      { id: 33, title: "Modules" },
      { id: 34, title: "Asynchronous JavaScript" },
      { id: 35, title: "Promises" },
      { id: 36, title: "Async/Await" },
      { id: 37, title: "The Event Loop Deep Dive" },
      { id: 38, title: "Fetch & HTTP" },
      { id: 39, title: "Practice: Async & OOP" },
      { id: 40, title: "Milestone: API Explorer" },
    ]
  },
  {
    num: 5, title: "Advanced Patterns & APIs",
    lessons: [
      { id: 41, title: "Iterators & Generators" },
      { id: 42, title: "Symbols, Map & Set" },
      { id: 43, title: "Proxies & Reflect" },
      { id: 44, title: "Functional Programming Patterns" },
      { id: 45, title: "Design Patterns" },
      { id: 46, title: "Web APIs" },
      { id: 47, title: "Web Components" },
      { id: 48, title: "Canvas Basics" },
      { id: 49, title: "Testing Fundamentals" },
      { id: 50, title: "Capstone: Library Project" },
    ]
  }
];

/**
 * Build sidebar nav.
 */
export function initNav(currentLessonId) {
  const container = document.getElementById('sidebarContent');
  if (!container) return;

  const progress = getProgress();
  const completed = new Set(progress.completed);

  container.innerHTML = '';

  PHASES.forEach(phase => {
    const phaseEl = document.createElement('div');
    phaseEl.className = 'sidebar__phase';

    // Phase header
    const header = document.createElement('div');
    header.className = 'sidebar__phase-header';
    const phaseCompleted = phase.lessons.filter(l => completed.has(l.id)).length;
    header.innerHTML = `
      <svg class="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M6 9l6 6 6-6"/>
      </svg>
      <span>Phase ${phase.num}: ${phase.title}</span>
      <span style="margin-left:auto; font-size:11px; opacity:0.6;">${phaseCompleted}/${phase.lessons.length}</span>
    `;
    header.addEventListener('click', () => {
      phaseEl.classList.toggle('collapsed');
    });
    phaseEl.appendChild(header);

    // Lessons list
    const lessonsEl = document.createElement('div');
    lessonsEl.className = 'sidebar__lessons';

    phase.lessons.forEach(lesson => {
      const isActive = lesson.id === currentLessonId;
      const isDone = completed.has(lesson.id);

      const lessonEl = document.createElement('a');
      lessonEl.href = `lesson.html?id=${lesson.id}`;
      lessonEl.className = [
        'sidebar__lesson',
        isActive ? 'active' : '',
        isDone ? 'completed' : ''
      ].filter(Boolean).join(' ');

      const icon = isDone
        ? `<svg class="sidebar__lesson-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>`
        : `<div class="sidebar__lesson-num">${lesson.id}</div>`;

      lessonEl.innerHTML = `${icon}<span>${lesson.title}</span>`;
      lessonsEl.appendChild(lessonEl);
    });

    phaseEl.appendChild(lessonsEl);

    // Auto-collapse phases that don't contain the current lesson
    const phaseHasCurrent = phase.lessons.some(l => l.id === currentLessonId);
    if (!phaseHasCurrent) {
      phaseEl.classList.add('collapsed');
    }

    container.appendChild(phaseEl);
  });

  // Sidebar toggle
  const toggleBtn = document.getElementById('sidebarToggle');
  const overlay = document.getElementById('sidebarOverlay');
  const sidebar = document.getElementById('sidebar');

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const isMobile = window.innerWidth <= 600;
      if (isMobile) {
        sidebar.classList.toggle('open');
        overlay.classList.toggle('visible');
      } else {
        document.getElementById('lessonPage').classList.toggle('sidebar-collapsed');
      }
    });
  }

  if (overlay) {
    overlay.addEventListener('click', () => {
      sidebar.classList.remove('open');
      overlay.classList.remove('visible');
    });
  }
}

/**
 * Get lesson title by ID.
 */
export function getLessonTitle(lessonId) {
  for (const phase of PHASES) {
    const lesson = phase.lessons.find(l => l.id === lessonId);
    if (lesson) return lesson.title;
  }
  return `Lesson ${lessonId}`;
}

/**
 * Get total lessons count.
 */
export function getTotalLessons() {
  return 50;
}

export { PHASES };

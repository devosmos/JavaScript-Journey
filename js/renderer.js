// ============================================
// JavaScript Journey: Zero to Hero — Content Renderer
// ============================================
// Renders lesson JSON sections into the theory panel DOM.

import { el, escapeHtml, highlightCode } from './utils.js';

/**
 * Render a full lesson into the theory panel.
 * @param {Object} lesson - The lesson JSON data
 * @param {HTMLElement} container - The theory content container
 * @param {Function} onTryCode - Callback when user clicks "Try in Editor"
 */
export function renderLesson(lesson, container, onTryCode) {
  container.innerHTML = '';

  // ── Lesson Header ─────────────────────────
  const header = el('div', { className: 'lesson-header' });

  // Bloom badge
  if (lesson.bloomLevel) {
    const bloom = el('span', {
      className: `bloom-badge ${lesson.bloomLevel.toLowerCase()}`,
      textContent: lesson.bloomLevel,
    });
    header.appendChild(bloom);
  }

  // Phase & estimated time
  const meta = el('div', {
    style: { display: 'flex', gap: '16px', alignItems: 'center', margin: '8px 0 4px', fontSize: '0.875rem', color: 'var(--text-muted)' }
  });
  if (lesson.phase) {
    meta.appendChild(el('span', { textContent: `Phase ${lesson.phase} · ${lesson.group || ''}` }));
  }
  if (lesson.estimatedMinutes) {
    meta.appendChild(el('span', { textContent: `⏱ ~${lesson.estimatedMinutes} min` }));
  }
  header.appendChild(meta);

  // Title
  header.appendChild(el('h1', {
    textContent: `${lesson.id}. ${lesson.title}`,
    style: { fontSize: 'var(--text-3xl)', margin: '8px 0 16px', lineHeight: '1.2' }
  }));

  container.appendChild(header);

  // ── Quick Review Box ──────────────────────
  if (lesson.review && lesson.review.length > 0) {
    const reviewBox = el('div', { className: 'review-box' });
    reviewBox.appendChild(el('div', { className: 'review-box__title', innerHTML: '🔄 Quick Review' }));
    const items = el('div', { className: 'review-box__items' });
    lesson.review.forEach(item => {
      items.appendChild(el('span', { className: 'review-tag', textContent: item }));
    });
    reviewBox.appendChild(items);
    container.appendChild(reviewBox);
  }

  // ── Learning Objectives ───────────────────
  if (lesson.objectives && lesson.objectives.length > 0) {
    const objBox = el('div', { className: 'objectives' });
    objBox.appendChild(el('div', { className: 'objectives__title', innerHTML: '🎯 Learning Objectives' }));
    const list = el('div', { className: 'objectives__list' });
    lesson.objectives.forEach(obj => {
      const item = el('div', { className: 'objectives__item' });
      item.appendChild(el('div', { className: 'objectives__check', innerHTML: '' }));
      item.appendChild(el('span', { textContent: obj }));
      list.appendChild(item);
    });
    objBox.appendChild(list);
    container.appendChild(objBox);
  }

  // ── Sections ──────────────────────────────
  const theoryDiv = el('div', { className: 'theory-content' });

  if (lesson.sections) {
    lesson.sections.forEach((section, idx) => {
      const sectionEl = renderSection(section, idx, onTryCode);
      if (sectionEl) theoryDiv.appendChild(sectionEl);
    });
  }

  container.appendChild(theoryDiv);

  // ── Summary ───────────────────────────────
  if (lesson.summary) {
    const summary = el('div', { className: 'lesson-summary' });
    summary.appendChild(el('div', { className: 'lesson-summary__title', innerHTML: '📝 Summary' }));
    summary.appendChild(el('p', { className: 'lesson-summary__text', textContent: lesson.summary }));

    // Navigation
    const nav = el('div', { className: 'lesson-summary__nav' });
    if (lesson.id > 1) {
      const prevBtn = el('a', {
        className: 'btn btn--secondary',
        href: `lesson.html?id=${lesson.id - 1}`,
        textContent: `← Lesson ${lesson.id - 1}`
      });
      nav.appendChild(prevBtn);
    }

    const completeBtn = el('button', {
      className: 'btn btn--primary',
      innerHTML: '✓ Mark Complete & Continue',
      onClick: () => {
        // Dispatch custom event for app.js to handle
        window.dispatchEvent(new CustomEvent('lesson-complete', { detail: { lessonId: lesson.id } }));
      }
    });
    nav.appendChild(completeBtn);

    if (lesson.nextLesson) {
      const nextBtn = el('a', {
        className: 'btn btn--secondary',
        href: `lesson.html?id=${lesson.nextLesson}`,
        textContent: `Lesson ${lesson.nextLesson} →`
      });
      nav.appendChild(nextBtn);
    }

    summary.appendChild(nav);
    container.appendChild(summary);
  }
}

/**
 * Render a single section based on its type.
 */
function renderSection(section, index, onTryCode) {
  switch (section.type) {
    case 'text':      return renderText(section);
    case 'code-example': return renderCodeExample(section, onTryCode);
    case 'callout':   return renderCallout(section);
    case 'diagram':   return renderDiagram(section);
    case 'exercise':  return renderExercise(section, index, onTryCode);
    case 'quiz':      return renderQuiz(section, index);
    case 'predict':   return renderPredict(section, index);
    case 'fill-blank': return renderFillBlank(section, index, onTryCode);
    case 'fix-bug':   return renderFixBug(section, index, onTryCode);
    default:          return renderText(section);
  }
}

/**
 * Text section — rich HTML content.
 */
function renderText(section) {
  const div = el('div', { className: 'section-text' });
  if (section.title) {
    div.appendChild(el('h2', { textContent: section.title }));
  }
  if (section.content) {
    const content = el('div', { innerHTML: section.content });
    div.appendChild(content);
  }
  return div;
}

/**
 * Code example with "Try in Editor" button.
 */
function renderCodeExample(section, onTryCode) {
  const wrapper = el('div', { className: 'code-example' });

  // Header
  const header = el('div', { className: 'code-example__header' });
  header.appendChild(el('span', { textContent: section.title || 'Example' }));

  if (section.runnable !== false && onTryCode) {
    const tryBtn = el('button', {
      className: 'code-example__try-btn',
      textContent: '▶ Try in Editor',
      onClick: () => onTryCode(section.code)
    });
    header.appendChild(tryBtn);
  }
  wrapper.appendChild(header);

  // Code body
  const body = el('div', { className: 'code-example__body' });
  const pre = el('pre', {});
  const code = el('code', { innerHTML: highlightCode(escapeHtml(section.code)) });
  pre.appendChild(code);
  body.appendChild(pre);
  wrapper.appendChild(body);

  // Explanation
  if (section.explanation) {
    wrapper.appendChild(el('div', {
      className: 'code-example__explanation',
      innerHTML: section.explanation
    }));
  }

  return wrapper;
}

/**
 * Callout box (tip, warn, danger, info, key, best-practice).
 */
function renderCallout(section) {
  const style = section.style || 'info';
  const icons = {
    tip: '💡', warn: '⚠️', danger: '🐛', info: 'ℹ️',
    key: '🔑', 'best-practice': '📐'
  };
  const titles = {
    tip: 'Tip', warn: 'Warning', danger: 'Common Bug', info: 'Note',
    key: 'Key Concept', 'best-practice': 'Best Practice'
  };

  const div = el('div', { className: `callout ${style}` });
  div.appendChild(el('div', {
    className: 'callout__title',
    textContent: `${icons[style] || 'ℹ️'} ${section.title || titles[style] || 'Note'}`
  }));
  div.appendChild(el('div', { innerHTML: section.content }));
  return div;
}

/**
 * SVG diagram.
 */
function renderDiagram(section) {
  const div = el('div', { className: 'diagram' });
  if (section.svg) {
    div.innerHTML = section.svg;
  } else if (section.src) {
    const img = el('img', { src: section.src, alt: section.title || 'Diagram' });
    div.appendChild(img);
  }
  if (section.caption) {
    div.appendChild(el('div', { className: 'diagram__caption', textContent: section.caption }));
  }
  return div;
}

/**
 * Exercise block (write from scratch).
 */
function renderExercise(section, index, onTryCode) {
  const wrapper = el('div', { className: 'exercise' });

  // Header
  const header = el('div', { className: 'exercise__header' });
  header.appendChild(el('span', { className: 'exercise__type-badge', textContent: section.exerciseType || 'Exercise' }));
  header.appendChild(el('span', { className: 'exercise__title', textContent: section.title || `Exercise ${index + 1}` }));
  wrapper.appendChild(header);

  // Body
  const body = el('div', { className: 'exercise__body' });
  body.appendChild(el('div', { className: 'exercise__prompt', innerHTML: section.prompt }));

  // Load code button
  if (section.starterCode && onTryCode) {
    const loadBtn = el('button', {
      className: 'btn btn--primary btn--sm',
      textContent: '📝 Load in Editor',
      onClick: () => onTryCode(section.starterCode)
    });
    body.appendChild(loadBtn);
  }

  // Result placeholder
  body.appendChild(el('div', { className: 'exercise__result', id: `exercise-result-${index}` }));

  // Hints
  if (section.hints && section.hints.length > 0) {
    const hints = el('div', { className: 'hints' });
    let revealedCount = 0;

    const toggleBtn = el('button', {
      className: 'hints__toggle',
      textContent: `💡 Show Hint (${section.hints.length} available)`,
      onClick: () => {
        if (revealedCount < section.hints.length) {
          const hintEl = hints.querySelectorAll('.hint')[revealedCount];
          if (hintEl) hintEl.classList.add('revealed');
          revealedCount++;
          if (revealedCount >= section.hints.length) {
            toggleBtn.textContent = '💡 All hints revealed';
            toggleBtn.style.opacity = '0.5';
          } else {
            toggleBtn.textContent = `💡 Show Hint (${section.hints.length - revealedCount} remaining)`;
          }
        }
      }
    });
    hints.appendChild(toggleBtn);

    section.hints.forEach((hintText, i) => {
      hints.appendChild(el('div', {
        className: 'hint',
        innerHTML: `<strong>Hint ${i + 1}:</strong> ${hintText}`
      }));
    });

    body.appendChild(hints);
  }

  wrapper.appendChild(body);
  return wrapper;
}

/**
 * Quiz component.
 */
function renderQuiz(section, sectionIndex) {
  const wrapper = el('div', { className: 'quiz' });
  wrapper.appendChild(el('div', { className: 'quiz__header', innerHTML: '📋 Quick Quiz' }));

  let correctCount = 0;
  const totalQuestions = section.questions.length;

  section.questions.forEach((q, qIdx) => {
    const questionDiv = el('div', { className: 'quiz__question' });
    questionDiv.appendChild(el('div', {
      className: 'quiz__question-text',
      textContent: `${qIdx + 1}. ${q.question}`
    }));

    const optionsDiv = el('div', { className: 'quiz__options' });
    let answered = false;

    q.options.forEach((opt, optIdx) => {
      const optEl = el('div', {
        className: 'quiz__option',
        onClick: () => {
          if (answered) return;
          answered = true;

          if (optIdx === q.correct) {
            optEl.classList.add('correct');
            correctCount++;
          } else {
            optEl.classList.add('incorrect');
            // Highlight the correct answer
            optionsDiv.children[q.correct].classList.add('correct');
          }
          // Disable all options
          [...optionsDiv.children].forEach(o => o.style.pointerEvents = 'none');

          // Show score if last question
          checkQuizComplete();
        }
      });

      optEl.appendChild(el('div', { className: 'quiz__option-radio' }));
      optEl.appendChild(el('span', { textContent: opt }));
      optionsDiv.appendChild(optEl);
    });

    questionDiv.appendChild(optionsDiv);
    wrapper.appendChild(questionDiv);
  });

  // Score
  const scoreEl = el('div', {
    className: 'quiz__score',
    id: `quiz-score-${sectionIndex}`
  });
  wrapper.appendChild(scoreEl);

  function checkQuizComplete() {
    const allAnswered = wrapper.querySelectorAll('.quiz__question').length ===
      wrapper.querySelectorAll('.quiz__option[style*="pointer-events"]').length / 4 * 1; // rough check

    // Simple: show score after each answer
    scoreEl.textContent = `Score: ${correctCount} / ${totalQuestions} correct`;
    scoreEl.classList.add('visible');
  }

  return wrapper;
}

/**
 * Predict-the-output exercise.
 */
function renderPredict(section, index) {
  const wrapper = el('div', { className: 'predict' });

  // Code
  const codeDiv = el('div', { className: 'predict__code' });
  const pre = el('pre', { style: { margin: 0, background: 'none', border: 'none', padding: 0 } });
  pre.appendChild(el('code', { innerHTML: highlightCode(escapeHtml(section.code)) }));
  codeDiv.appendChild(pre);
  wrapper.appendChild(codeDiv);

  // Input
  const inputDiv = el('div', { className: 'predict__input' });
  inputDiv.appendChild(el('label', { textContent: '🤔 What will this output?', htmlFor: `predict-${index}` }));

  const row = el('div', { style: { display: 'flex', gap: '8px' } });
  const input = el('input', { type: 'text', id: `predict-${index}`, placeholder: 'Type your prediction…' });
  row.appendChild(input);

  const checkBtn = el('button', {
    className: 'btn btn--primary btn--sm',
    textContent: 'Check',
    onClick: () => {
      answerDiv.classList.add('revealed');
      const userAnswer = input.value.trim();
      const correct = String(section.answer).trim();
      if (userAnswer.toLowerCase() === correct.toLowerCase()) {
        answerDiv.innerHTML = `<div style="color:var(--success); font-weight:600;">✓ Correct! The output is: <code>${escapeHtml(correct)}</code></div>`;
      } else {
        answerDiv.innerHTML = `<div style="color:var(--error); font-weight:600;">✗ Not quite.</div><div style="margin-top:4px;">The actual output is: <code>${escapeHtml(correct)}</code></div>` +
          (section.explanation ? `<div style="margin-top:8px; color:var(--text-muted); font-size:0.875rem;">${section.explanation}</div>` : '');
      }
    }
  });
  row.appendChild(checkBtn);
  inputDiv.appendChild(row);
  wrapper.appendChild(inputDiv);

  // Answer (hidden until revealed)
  const answerDiv = el('div', { className: 'predict__answer' });
  wrapper.appendChild(answerDiv);

  return wrapper;
}

/**
 * Fill-in-the-blank exercise.
 */
function renderFillBlank(section, index, onTryCode) {
  const wrapper = el('div', { className: 'exercise' });

  const header = el('div', { className: 'exercise__header' });
  header.appendChild(el('span', { className: 'exercise__type-badge', textContent: 'Fill the Blank' }));
  header.appendChild(el('span', { className: 'exercise__title', textContent: section.title || 'Complete the Code' }));
  wrapper.appendChild(header);

  const body = el('div', { className: 'exercise__body' });
  if (section.prompt) {
    body.appendChild(el('div', { className: 'exercise__prompt', innerHTML: section.prompt }));
  }

  // Show code with blanks
  const codeDiv = el('div', {
    className: 'code-example__body',
    style: { borderRadius: 'var(--radius)', marginBottom: '12px' }
  });
  const pre = el('pre', { style: { margin: 0, background: 'none', border: 'none', padding: 0 } });
  const highlighted = highlightCode(escapeHtml(section.code));
  pre.appendChild(el('code', {
    innerHTML: highlighted.replace(/___/g, '<span style="background:var(--warning);color:var(--text);padding:2px 12px;border-radius:4px;">___</span>')
  }));
  codeDiv.appendChild(pre);
  body.appendChild(codeDiv);

  // Load button
  if (section.starterCode && onTryCode) {
    body.appendChild(el('button', {
      className: 'btn btn--primary btn--sm',
      textContent: '📝 Load in Editor',
      onClick: () => onTryCode(section.starterCode)
    }));
  }

  // Hints
  if (section.hints && section.hints.length > 0) {
    const hints = el('div', { className: 'hints', style: { marginTop: '12px' } });
    let revealedCount = 0;
    const toggleBtn = el('button', {
      className: 'hints__toggle',
      textContent: `💡 Show Hint`,
      onClick: () => {
        if (revealedCount < section.hints.length) {
          hints.querySelectorAll('.hint')[revealedCount].classList.add('revealed');
          revealedCount++;
        }
      }
    });
    hints.appendChild(toggleBtn);
    section.hints.forEach((h, i) => {
      hints.appendChild(el('div', { className: 'hint', innerHTML: `<strong>Hint ${i + 1}:</strong> ${h}` }));
    });
    body.appendChild(hints);
  }

  wrapper.appendChild(body);
  return wrapper;
}

/**
 * Fix-the-bug exercise.
 */
function renderFixBug(section, index, onTryCode) {
  const wrapper = el('div', { className: 'exercise' });

  const header = el('div', { className: 'exercise__header' });
  header.appendChild(el('span', {
    className: 'exercise__type-badge',
    textContent: '🐛 Fix the Bug',
    style: { background: 'var(--error)' }
  }));
  header.appendChild(el('span', { className: 'exercise__title', textContent: section.title || 'Debug This Code' }));
  wrapper.appendChild(header);

  const body = el('div', { className: 'exercise__body' });
  if (section.prompt) {
    body.appendChild(el('div', { className: 'exercise__prompt', innerHTML: section.prompt }));
  }

  // Buggy code
  const codeDiv = el('div', {
    className: 'code-example__body',
    style: { borderRadius: 'var(--radius)', marginBottom: '12px', borderLeft: '3px solid var(--error)' }
  });
  const pre = el('pre', { style: { margin: 0, background: 'none', border: 'none', padding: 0 } });
  pre.appendChild(el('code', { innerHTML: highlightCode(escapeHtml(section.buggyCode)) }));
  codeDiv.appendChild(pre);
  body.appendChild(codeDiv);

  // Load buggy code
  if (section.buggyCode && onTryCode) {
    body.appendChild(el('button', {
      className: 'btn btn--primary btn--sm',
      textContent: '🐛 Load Buggy Code in Editor',
      onClick: () => onTryCode(section.buggyCode)
    }));
  }

  // Expected output
  if (section.expectedOutput) {
    body.appendChild(el('div', {
      style: { marginTop: '12px', fontSize: '0.875rem', color: 'var(--text-muted)' },
      innerHTML: `<strong>Expected output:</strong> <code>${escapeHtml(section.expectedOutput)}</code>`
    }));
  }

  // Hints
  if (section.hints && section.hints.length > 0) {
    const hints = el('div', { className: 'hints', style: { marginTop: '12px' } });
    let revealedCount = 0;
    const toggleBtn = el('button', {
      className: 'hints__toggle',
      textContent: `💡 Show Hint`,
      onClick: () => {
        if (revealedCount < section.hints.length) {
          hints.querySelectorAll('.hint')[revealedCount].classList.add('revealed');
          revealedCount++;
        }
      }
    });
    hints.appendChild(toggleBtn);
    section.hints.forEach((h, i) => {
      hints.appendChild(el('div', { className: 'hint', innerHTML: `<strong>Hint ${i + 1}:</strong> ${h}` }));
    });
    body.appendChild(hints);
  }

  wrapper.appendChild(body);
  return wrapper;
}

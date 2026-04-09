// ============================================
// JavaScript Journey: Zero to Hero — Utility Helpers
// ============================================

/**
 * Create a DOM element with attributes and children.
 */
export function el(tag, attrs = {}, ...children) {
  const element = document.createElement(tag);
  for (const [key, val] of Object.entries(attrs)) {
    if (key === 'className') element.className = val;
    else if (key === 'innerHTML') element.innerHTML = val;
    else if (key === 'textContent') element.textContent = val;
    else if (key === 'style' && typeof val === 'object') Object.assign(element.style, val);
    else if (key.startsWith('on')) element.addEventListener(key.slice(2).toLowerCase(), val);
    else if (key === 'dataset') Object.assign(element.dataset, val);
    else element.setAttribute(key, val);
  }
  for (const child of children) {
    if (typeof child === 'string') element.appendChild(document.createTextNode(child));
    else if (child instanceof Node) element.appendChild(child);
  }
  return element;
}

/**
 * Shortcut for querySelector.
 */
export function $(selector, parent = document) {
  return parent.querySelector(selector);
}

/**
 * Shortcut for querySelectorAll (returns real array).
 */
export function $$(selector, parent = document) {
  return [...parent.querySelectorAll(selector)];
}

/**
 * Escape HTML entities.
 */
export function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/**
 * Format a value for console output display.
 */
export function formatValue(val) {
  if (val === undefined) return '<span class="null">undefined</span>';
  if (val === null) return '<span class="null">null</span>';
  if (typeof val === 'string') return `<span class="string">"${escapeHtml(val)}"</span>`;
  if (typeof val === 'number') return `<span class="number">${val}</span>`;
  if (typeof val === 'boolean') return `<span class="boolean">${val}</span>`;
  if (typeof val === 'object') {
    try {
      return `<span class="object">${escapeHtml(JSON.stringify(val, null, 2))}</span>`;
    } catch {
      return `<span class="object">[Object]</span>`;
    }
  }
  return escapeHtml(String(val));
}

/**
 * Debounce a function.
 */
export function debounce(fn, ms = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

/**
 * Pad lesson ID to 2 digits.
 */
export function padId(id) {
  return String(id).padStart(2, '0');
}

/**
 * Simple syntax highlight for code blocks in theory.
 * Highlight JS keywords, strings, comments, numbers.
 */
export function highlightCode(code) {
  return code
    // Comments (single-line)
    .replace(/(\/\/.*$)/gm, '<span style="color:#6B7280;font-style:italic">$1</span>')
    // Strings (double-quoted)
    .replace(/("(?:[^"\\]|\\.)*")/g, '<span style="color:#86EFAC">$1</span>')
    // Strings (single-quoted)
    .replace(/('(?:[^'\\]|\\.)*')/g, '<span style="color:#86EFAC">$1</span>')
    // Template literals (basic)
    .replace(/(`(?:[^`\\]|\\.)*`)/g, '<span style="color:#86EFAC">$1</span>')
    // Numbers
    .replace(/\b(\d+\.?\d*)\b/g, '<span style="color:#FCD34D">$1</span>')
    // Keywords
    .replace(/\b(const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|class|extends|super|new|this|typeof|instanceof|import|export|from|default|async|await|try|catch|finally|throw|yield|of|in|true|false|null|undefined|void|delete|static|get|set)\b/g,
      '<span style="color:#C084FC">$1</span>')
    // Built-in objects/methods
    .replace(/\b(console|Math|Date|JSON|Object|Array|String|Number|Boolean|Promise|Map|Set|Symbol|Proxy|Reflect|Error|RegExp|parseInt|parseFloat|isNaN|isFinite|setTimeout|setInterval|clearTimeout|clearInterval|fetch|document|window|alert|prompt)\b/g,
      '<span style="color:#67E8F9">$1</span>')
    // Methods after dot
    .replace(/\.(\w+)\s*\(/g, '.<span style="color:#67E8F9">$1</span>(');
}

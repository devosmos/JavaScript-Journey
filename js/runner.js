// ============================================
// JavaScript Journey: Zero to Hero — Code Runner (iframe Sandbox)
// ============================================

import { escapeHtml } from './utils.js';

let outputBody = null;

/**
 * Initialize the runner — sets up message listener.
 */
export function initRunner() {
  outputBody = document.getElementById('outputBody');

  window.addEventListener('message', (e) => {
    if (e.data && e.data.type === 'console') {
      displayLogs(e.data.logs);
    }
    if (e.data && e.data.type === 'error') {
      appendLine(e.data.message, 'error');
    }
    if (e.data && e.data.type === 'done') {
      // Execution finished
    }
  });
}

/**
 * Run JavaScript code in a sandboxed iframe.
 * @param {string} code - The JS code to execute
 * @param {object} options - { html: string (for DOM lessons), showPreview: bool }
 */
export function runCode(code, options = {}) {
  clearOutput();

  const sandbox = document.getElementById('sandbox');
  const previewPanel = document.getElementById('previewPanel');
  const previewFrame = document.getElementById('previewFrame');

  if (options.showPreview && options.html) {
    // DOM lesson: show preview with HTML + JS
    previewPanel.classList.add('visible');
    const srcdoc = buildPreviewDoc(options.html, code);
    previewFrame.srcdoc = srcdoc;
  } else {
    // Console-only lesson
    previewPanel.classList.remove('visible');
    const srcdoc = buildConsoleSandbox(code);
    sandbox.srcdoc = srcdoc;
  }
}

/**
 * Build a sandboxed HTML document that captures console output.
 */
function buildConsoleSandbox(code) {
  return `<!DOCTYPE html>
<html><head><meta charset="UTF-8"></head><body>
<script>
(function() {
  var __logs = [];
  var __origLog = console.log;
  var __origWarn = console.warn;
  var __origError = console.error;
  var __origInfo = console.info;

  function serialize(val) {
    if (val === undefined) return 'undefined';
    if (val === null) return 'null';
    if (typeof val === 'object') {
      try { return JSON.stringify(val, null, 2); }
      catch(e) { return String(val); }
    }
    return String(val);
  }

  console.log = function() {
    var args = Array.prototype.slice.call(arguments);
    __logs.push({ level: 'log', text: args.map(serialize).join(' ') });
    __origLog.apply(console, arguments);
  };
  console.warn = function() {
    var args = Array.prototype.slice.call(arguments);
    __logs.push({ level: 'warn', text: args.map(serialize).join(' ') });
    __origWarn.apply(console, arguments);
  };
  console.error = function() {
    var args = Array.prototype.slice.call(arguments);
    __logs.push({ level: 'error', text: args.map(serialize).join(' ') });
    __origError.apply(console, arguments);
  };
  console.info = function() {
    var args = Array.prototype.slice.call(arguments);
    __logs.push({ level: 'info', text: args.map(serialize).join(' ') });
    __origInfo.apply(console, arguments);
  };

  // Override alert
  window.alert = function(msg) {
    __logs.push({ level: 'log', text: 'alert: ' + String(msg) });
  };

  // Override prompt
  window.prompt = function(msg) {
    __logs.push({ level: 'log', text: 'prompt: ' + String(msg) + ' (returns null in sandbox)' });
    return null;
  };

  try {
    ${escapeScriptContent(code)}
  } catch(e) {
    __logs.push({ level: 'error', text: 'Error: ' + e.message });
  }

  parent.postMessage({ type: 'console', logs: __logs }, '*');
  parent.postMessage({ type: 'done' }, '*');
})();
<\/script>
</body></html>`;
}

/**
 * Build a preview document for DOM lessons.
 */
function buildPreviewDoc(html, code) {
  return `<!DOCTYPE html>
<html><head>
<meta charset="UTF-8">
<style>
  body {
    font-family: 'Source Sans 3', system-ui, sans-serif;
    padding: 16px;
    color: #1E1B2E;
    font-size: 15px;
    line-height: 1.6;
  }
  * { box-sizing: border-box; }
  button {
    padding: 6px 16px;
    background: #7C3AED;
    color: white;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    font-size: 14px;
  }
  button:hover { background: #5B21B6; }
  input, select, textarea {
    padding: 6px 12px;
    border: 1px solid #D4C8F0;
    border-radius: 6px;
    font-size: 14px;
  }
  ul, ol { padding-left: 20px; }
  .output { padding: 8px; background: #F3F0FF; border-radius: 6px; margin-top: 8px; }
</style>
</head><body>
${html}
<script>
(function() {
  var __logs = [];
  var __origLog = console.log;

  function serialize(val) {
    if (val === undefined) return 'undefined';
    if (val === null) return 'null';
    if (typeof val === 'object') {
      try { return JSON.stringify(val, null, 2); }
      catch(e) { return String(val); }
    }
    return String(val);
  }

  console.log = function() {
    var args = Array.prototype.slice.call(arguments);
    __logs.push({ level: 'log', text: args.map(serialize).join(' ') });
    __origLog.apply(console, arguments);
    parent.postMessage({ type: 'console', logs: __logs }, '*');
  };
  console.error = function() {
    var args = Array.prototype.slice.call(arguments);
    __logs.push({ level: 'error', text: args.map(serialize).join(' ') });
    parent.postMessage({ type: 'console', logs: __logs }, '*');
  };

  try {
    ${escapeScriptContent(code)}
  } catch(e) {
    __logs.push({ level: 'error', text: 'Error: ' + e.message });
    parent.postMessage({ type: 'console', logs: __logs }, '*');
  }
})();
<\/script>
</body></html>`;
}

/**
 * Escape </script> in user code to prevent premature closing.
 */
function escapeScriptContent(code) {
  return code.replace(/<\/script>/gi, '<\\/script>');
}

/**
 * Display log entries in the output panel.
 */
function displayLogs(logs) {
  if (!outputBody) return;
  outputBody.innerHTML = '';
  if (logs.length === 0) {
    outputBody.innerHTML = '<div class="output-line log" style="opacity:0.4;">No output. Try using console.log()</div>';
    return;
  }
  logs.forEach(entry => {
    appendLine(entry.text, entry.level);
  });
  // Auto-scroll to bottom
  outputBody.scrollTop = outputBody.scrollHeight;
}

/**
 * Append a single line to the output.
 */
function appendLine(text, level = 'log') {
  if (!outputBody) return;
  // Remove placeholder
  const placeholder = outputBody.querySelector('.output-line[style]');
  if (placeholder && placeholder.style.opacity === '0.4') {
    placeholder.remove();
  }
  const line = document.createElement('div');
  line.className = `output-line ${level}`;
  line.textContent = text;
  outputBody.appendChild(line);
  outputBody.scrollTop = outputBody.scrollHeight;
}

/**
 * Clear the output panel.
 */
export function clearOutput() {
  if (!outputBody) return;
  outputBody.innerHTML = '';
}

/**
 * Get all output lines as text (for validation).
 */
export function getOutputText() {
  if (!outputBody) return '';
  return [...outputBody.querySelectorAll('.output-line')]
    .map(el => el.textContent)
    .join('\n');
}

// ============================================
// JavaScript Journey: Zero to Hero — Monaco Editor Setup
// ============================================

let editor = null;
let starterCode = '';

// Custom purple dark theme for Monaco
const JS101_THEME = {
  base: 'vs-dark',
  inherit: true,
  rules: [
    { token: 'comment',        foreground: '6B7280', fontStyle: 'italic' },
    { token: 'keyword',        foreground: 'C084FC' },
    { token: 'keyword.control',foreground: 'C084FC' },
    { token: 'string',         foreground: '86EFAC' },
    { token: 'string.escape',  foreground: '6EE7B7' },
    { token: 'number',         foreground: 'FCD34D' },
    { token: 'number.float',   foreground: 'FCD34D' },
    { token: 'delimiter',      foreground: 'E2D9F3' },
    { token: 'delimiter.bracket', foreground: 'E2D9F3' },
    { token: 'operator',       foreground: 'F9A8D4' },
    { token: 'identifier',     foreground: 'E2D9F3' },
    { token: 'type',           foreground: '67E8F9' },
    { token: 'type.identifier',foreground: '67E8F9' },
    { token: 'function',       foreground: '67E8F9' },
    { token: 'variable',       foreground: 'E2D9F3' },
    { token: 'constant',       foreground: 'FCD34D' },
    { token: 'regexp',         foreground: 'FCA5A5' },
    { token: 'tag',            foreground: 'C084FC' },
    { token: 'attribute.name', foreground: '67E8F9' },
    { token: 'attribute.value',foreground: '86EFAC' },
  ],
  colors: {
    'editor.background':                '#1E1035',
    'editor.foreground':                '#E2D9F3',
    'editor.lineHighlightBackground':   '#281845',
    'editor.selectionBackground':       '#5B21B640',
    'editor.inactiveSelectionBackground':'#5B21B620',
    'editorCursor.foreground':          '#A78BFA',
    'editorLineNumber.foreground':      '#4C3A6E',
    'editorLineNumber.activeForeground':'#A78BFA',
    'editorIndentGuide.background1':    '#2D2250',
    'editorIndentGuide.activeBackground1':'#5B21B6',
    'editor.selectionHighlightBackground':'#7C3AED20',
    'editorBracketMatch.background':    '#7C3AED30',
    'editorBracketMatch.border':        '#7C3AED',
    'scrollbarSlider.background':       '#5B21B640',
    'scrollbarSlider.hoverBackground':  '#5B21B660',
    'scrollbarSlider.activeBackground': '#5B21B680',
    'editorWidget.background':          '#1E1035',
    'editorWidget.border':              '#3D2860',
    'editorSuggestWidget.background':   '#1E1035',
    'editorSuggestWidget.border':       '#3D2860',
    'editorSuggestWidget.foreground':   '#E2D9F3',
    'editorSuggestWidget.selectedBackground': '#281845',
    'input.background':                 '#281845',
    'input.border':                     '#3D2860',
    'input.foreground':                 '#E2D9F3',
    'focusBorder':                      '#7C3AED',
  }
};

/**
 * Initialize Monaco editor.
 * Returns a Promise that resolves with the editor instance.
 */
export function initEditor(containerId = 'editorContainer', initialCode = '') {
  starterCode = initialCode;

  return new Promise((resolve, reject) => {
    // Configure Monaco AMD loader
    require.config({
      paths: { vs: 'https://cdn.jsdelivr.net/npm/monaco-editor@0.45.0/min/vs' }
    });

    require(['vs/editor/editor.main'], function () {
      // Register custom theme
      monaco.editor.defineTheme('js101', JS101_THEME);

      // Hide loading indicator
      const loadingEl = document.getElementById('editorLoading');
      if (loadingEl) loadingEl.style.display = 'none';

      // Create editor
      editor = monaco.editor.create(document.getElementById(containerId), {
        value: initialCode,
        language: 'javascript',
        theme: 'js101',
        fontSize: 15,
        fontFamily: "'Fira Code', 'Cascadia Code', 'JetBrains Mono', 'Courier New', monospace",
        fontLigatures: true,
        lineNumbers: 'on',
        minimap: { enabled: false },
        wordWrap: 'on',
        wrappingStrategy: 'advanced',
        scrollBeyondLastLine: false,
        automaticLayout: true,
        tabSize: 2,
        insertSpaces: true,
        renderWhitespace: 'selection',
        bracketPairColorization: { enabled: true },
        guides: { bracketPairs: true, indentation: true },
        padding: { top: 16, bottom: 16 },
        suggest: {
          showKeywords: true,
          showSnippets: true,
        },
        quickSuggestions: true,
        parameterHints: { enabled: true },
        folding: true,
        lineDecorationsWidth: 10,
        renderLineHighlight: 'line',
        cursorBlinking: 'smooth',
        cursorSmoothCaretAnimation: 'on',
        smoothScrolling: true,
        contextmenu: true,
      });

      // Ctrl+Enter to run
      editor.addAction({
        id: 'run-code',
        label: 'Run Code',
        keybindings: [monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter],
        run: () => {
          document.getElementById('runBtn')?.click();
        }
      });

      resolve(editor);
    });
  });
}

/**
 * Get current code from editor.
 */
export function getCode() {
  return editor ? editor.getValue() : '';
}

/**
 * Set code in editor.
 */
export function setCode(code) {
  if (editor) {
    editor.setValue(code);
  }
}

/**
 * Reset editor to starter code.
 */
export function resetCode() {
  if (editor) {
    editor.setValue(starterCode);
  }
}

/**
 * Update starter code (when loading a new exercise).
 */
export function setStarterCode(code) {
  starterCode = code;
}

/**
 * Get the editor instance.
 */
export function getEditor() {
  return editor;
}

/**
 * Dispose editor (cleanup).
 */
export function disposeEditor() {
  if (editor) {
    editor.dispose();
    editor = null;
  }
}

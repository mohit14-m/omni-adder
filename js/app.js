// --- STATE MANAGEMENT ---
let activeTab = 'number';
let history = [];

// DOM Elements
const appTitle = document.getElementById('app-title');
const appDescription = document.getElementById('app-description');
const themeToggleBtn = document.getElementById('theme-toggle');
const fuseBtn = document.getElementById('fuse-btn');
const plusOperator = document.getElementById('plus-operator');
const resultCard = document.getElementById('result-card');
const resultTextValue = document.getElementById('result-text-value');
const resultBadgeContainer = document.getElementById('result-badge-container');
const resultVisualContainer = document.getElementById('result-visual-container');
const resultMeta = document.getElementById('result-meta');
const copyBtn = document.getElementById('copy-btn');
const shareBtn = document.getElementById('share-btn');
const clearHistoryBtn = document.getElementById('clear-history-btn');
const historyList = document.getElementById('history-items-list');
const historyEmptyMsg = document.getElementById('history-empty-msg');
const toastBanner = document.getElementById('toast-banner');
const toastMessage = document.getElementById('toast-message');
const toastIcon = document.getElementById('toast-icon');

// Slot Elements
const slotA = document.getElementById('slot-a');
const slotB = document.getElementById('slot-b');

// NAVIGATION & CONTENT MAP
const TAB_CONFIGS = {
  number: {
    title: 'Numbers & Math',
    desc: 'Sum decimal values, compute custom base numbers, or add complex numbers.',
    optId: 'opt-number',
    inputA: 'inputs-number-a',
    inputB: 'inputs-number-b'
  },
  text: {
    title: 'Text & Words',
    desc: 'Join words, interleave sentences, or consolidate bullet lists.',
    optId: 'opt-text',
    inputA: 'inputs-text-a',
    inputB: 'inputs-text-b'
  },
  list: {
    title: 'Lists & Sets',
    desc: 'Perform set union, intersection, concatenation, or element-wise list arithmetic.',
    optId: 'opt-list',
    inputA: 'inputs-list-a',
    inputB: 'inputs-list-b'
  },
  color: {
    title: 'Color Blending',
    desc: 'Blend hex, rgb, or named colors using average, additive, subtractive, or screen blends.',
    optId: 'opt-color',
    inputA: 'inputs-color-a',
    inputB: 'inputs-color-b'
  },
  date: {
    title: 'Date & Time',
    desc: 'Add durations to timestamps or calculate cumulative lists of durations.',
    optId: 'opt-date',
    inputA: 'inputs-date-a',
    inputB: 'inputs-date-b'
  },
  alchemy: {
    title: 'Elemental Alchemy',
    desc: 'Fuse basic ingredients to discover new compounds, objects, concepts, or jokes.',
    optId: 'opt-alchemy',
    inputA: 'inputs-alchemy-a',
    inputB: 'inputs-alchemy-b'
  }
};

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initNav();
  initColorPickers();
  initDatePickers();
  initHistory();
  initSuggestions();
  
  // Set up event listeners
  fuseBtn.addEventListener('click', handleFuse);
  copyBtn.addEventListener('click', handleCopy);
  shareBtn.addEventListener('click', handleShare);
  clearHistoryBtn.addEventListener('click', clearHistory);
  
  // Dynamic Option Triggers
  document.getElementById('num-mode').addEventListener('change', toggleNumModeOptions);
  document.getElementById('date-mode').addEventListener('change', toggleDateModeOptions);
});

// --- THEME MANAGEMENT ---
function initTheme() {
  const savedTheme = localStorage.getItem('omni-theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);
  
  themeToggleBtn.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('omni-theme', newTheme);
    showToast(`Switched to ${newTheme} theme`, 'info');
  });
}

// --- NAVIGATION SYSTEM ---
function initNav() {
  const navLinks = document.querySelectorAll('.nav-link');
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      const type = link.getAttribute('data-type');
      if (type === activeTab) return;
      
      // Update UI active links
      navLinks.forEach(l => l.classList.remove('active'));
      link.classList.add('active');
      
      switchTab(type);
    });
  });
  
  // Switch to default tab
  switchTab('number');
}

function switchTab(tabName) {
  activeTab = tabName;
  const config = TAB_CONFIGS[tabName];
  
  // Update texts
  appTitle.textContent = config.title;
  appDescription.textContent = config.desc;
  
  // Hide all option panels and show active one
  document.querySelectorAll('.adder-sub-options').forEach(opt => opt.style.display = 'none');
  document.getElementById(config.optId).style.display = 'flex';
  
  // Hide all input panels inside slots and show active ones
  document.querySelectorAll('.inputs-panel').forEach(panel => panel.style.display = 'none');
  document.getElementById(config.inputA).style.display = 'flex';
  document.getElementById(config.inputB).style.display = 'flex';
  
  // Custom updates per tab
  if (tabName === 'color') {
    syncColorSwatch('a');
    syncColorSwatch('b');
  }
  
  // Reset Result
  resultCard.classList.remove('visible');
}

// --- COLOR SYNCING ---
function initColorPickers() {
  ['a', 'b'].forEach(suffix => {
    const picker = document.getElementById(`color-picker-${suffix}`);
    const hexInput = document.getElementById(`color-hex-${suffix}`);
    
    picker.addEventListener('input', (e) => {
      hexInput.value = e.target.value.toUpperCase();
      syncColorSwatch(suffix);
    });
    
    hexInput.addEventListener('change', (e) => {
      let val = e.target.value.trim();
      if (!val.startsWith('#') && val.length === 6) {
        val = '#' + val;
      }
      try {
        picker.value = val;
        hexInput.value = val.toUpperCase();
      } catch (err) {
        // Quiet parse fail if color is named/rgb
      }
      syncColorSwatch(suffix);
    });
  });
}

function syncColorSwatch(suffix) {
  const swatch = document.getElementById(`color-swatch-${suffix}`);
  const textVal = swatch.querySelector('.color-preview-value');
  const hexInput = document.getElementById(`color-hex-${suffix}`);
  
  swatch.style.backgroundColor = hexInput.value;
  textVal.textContent = hexInput.value.toUpperCase();
}

// --- DATE INITIALIZATION ---
function initDatePickers() {
  const picker = document.getElementById('date-picker-a');
  // Set default date picker to current local time
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  const localISOTime = (new Date(now - offset)).toISOString().slice(0, 16);
  picker.value = localISOTime;
}

function toggleNumModeOptions(e) {
  const baseSelector = document.getElementById('base-selector-group');
  if (e.target.value === 'base') {
    baseSelector.style.display = 'flex';
  } else {
    baseSelector.style.display = 'none';
  }
}

function toggleDateModeOptions(e) {
  const picker = document.getElementById('date-picker-a');
  const textInput = document.getElementById('date-val-a');
  const label = document.getElementById('date-label-a');
  const labelB = document.getElementById('date-label-b');
  const inputB = document.getElementById('date-val-b');

  if (e.target.value === 'durations') {
    picker.style.display = 'none';
    textInput.style.display = 'block';
    label.textContent = 'Duration 1 (e.g. 2h 30m)';
    labelB.textContent = 'Duration 2 (e.g. 15m)';
    textInput.placeholder = 'e.g. 2h 30m';
    inputB.placeholder = 'e.g. 15m';
  } else {
    picker.style.display = 'block';
    textInput.style.display = 'none';
    label.textContent = 'Base Date & Time';
    labelB.textContent = 'Duration to Add';
    inputB.placeholder = 'e.g. 2d 5h 30m';
  }
}

// --- SUGGESTIONS & ALCHEMY TAGS ---
function initSuggestions() {
  const tags = document.querySelectorAll('.btn-tag');
  tags.forEach(tag => {
    tag.addEventListener('click', () => {
      const targetId = tag.getAttribute('data-target');
      const input = document.getElementById(targetId);
      input.value = tag.textContent;
      
      // Pulse animation on the slot
      const slot = tag.closest('.fusion-slot');
      slot.style.borderColor = 'var(--secondary-color)';
      setTimeout(() => {
        slot.style.borderColor = '';
      }, 300);
    });
  });
}

// --- FUSION CHAMBER PARTICLES & COLLISION ---
function triggerCollisionEffect(callback) {
  // Add collision class to slot containers
  slotA.classList.add('collision-left');
  slotB.classList.add('collision-right');
  plusOperator.classList.add('pulsing');
  fuseBtn.classList.add('animating');

  // Trigger sound effect or device haptic if supported
  if (navigator.vibrate) {
    navigator.vibrate([10, 50, 10]);
  }

  setTimeout(() => {
    // Collision impact point reached (around 450ms)
    spawnExplosionParticles();
  }, 450);

  setTimeout(() => {
    // Cleanup classes
    slotA.classList.remove('collision-left');
    slotB.classList.remove('collision-right');
    plusOperator.classList.remove('pulsing');
    fuseBtn.classList.remove('animating');
    
    // Process calculation callback
    callback();
  }, 600);
}

function spawnExplosionParticles() {
  const rect = plusOperator.getBoundingClientRect();
  const fusionContainer = document.getElementById('fusion-container');
  const containerRect = fusionContainer.getBoundingClientRect();
  
  // Calculate relative center coordinates
  const centerX = (rect.left + rect.right) / 2 - containerRect.left;
  const centerY = (rect.top + rect.bottom) / 2 - containerRect.top;
  
  const particleCount = 30;
  
  // Determine particle colors based on active tab or custom colors
  let colors = ['#8b5cf6', '#06b6d4', '#ec4899', '#3b82f6', '#10b981'];
  if (activeTab === 'color') {
    const colA = document.getElementById('color-hex-a').value;
    const colB = document.getElementById('color-hex-b').value;
    colors = [colA, colB, '#ffffff'];
  }

  for (let i = 0; i < particleCount; i++) {
    const p = document.createElement('div');
    p.classList.add('particle');
    
    // Custom size
    const size = Math.random() * 12 + 4;
    p.style.width = `${size}px`;
    p.style.height = `${size}px`;
    
    // Choose color
    const color = colors[Math.floor(Math.random() * colors.length)];
    p.style.backgroundColor = color;
    p.style.boxShadow = `0 0 10px ${color}`;
    
    // Random vector coordinates for flight
    const angle = Math.random() * Math.PI * 2;
    const distance = Math.random() * 140 + 40;
    const tx = Math.cos(angle) * distance;
    const ty = Math.sin(angle) * distance;
    
    p.style.setProperty('--tx', `${tx}px`);
    p.style.setProperty('--ty', `${ty}px`);
    
    // Absolute position relative to container
    p.style.left = `${centerX - size/2}px`;
    p.style.top = `${centerY - size/2}px`;
    
    fusionContainer.appendChild(p);
    
    // Cleanup particle
    setTimeout(() => {
      p.remove();
    }, 850);
  }
}

// --- FUSION / CALCULATION PROCESSING ---
function handleFuse() {
  triggerCollisionEffect(() => {
    try {
      let calcResult = null;
      let displayResult = '';
      let detailsText = '';
      let displayVisual = null; // Callback or object
      let badgeLabel = '';
      
      switch (activeTab) {
        case 'number': {
          const valA = document.getElementById('num-val-a').value;
          const valB = document.getElementById('num-val-b').value;
          const mode = document.getElementById('num-mode').value;
          const base = document.getElementById('num-base').value;
          
          calcResult = addNumbers(valA, valB, { mode, base });
          displayResult = calcResult.result;
          detailsText = calcResult.details;
          badgeLabel = mode === 'decimal' ? 'Decimal' : mode === 'base' ? `Base ${base}` : 'Complex';
          break;
        }
        case 'text': {
          const valA = document.getElementById('text-val-a').value;
          const valB = document.getElementById('text-val-b').value;
          const mode = document.getElementById('text-mode').value;
          const separator = document.getElementById('text-sep').value;
          
          calcResult = addText(valA, valB, { mode, separator });
          displayResult = calcResult.result;
          detailsText = calcResult.details;
          badgeLabel = mode === 'concat' ? 'Concat' : mode === 'interleave' ? 'Interleave' : 'List Merge';
          break;
        }
        case 'list': {
          const valA = document.getElementById('list-val-a').value;
          const valB = document.getElementById('list-val-b').value;
          const mode = document.getElementById('list-mode').value;
          
          calcResult = addLists(valA, valB, { mode });
          displayResult = calcResult.result;
          detailsText = calcResult.details;
          
          const labels = {
            union: 'Set Union',
            concat: 'Concatenation',
            intersection: 'Intersection',
            elementwise: 'Element-wise'
          };
          badgeLabel = labels[mode] || 'List';
          break;
        }
        case 'color': {
          const valA = document.getElementById('color-hex-a').value;
          const valB = document.getElementById('color-hex-b').value;
          const mode = document.getElementById('color-mode').value;
          
          calcResult = addColors(valA, valB, { mode });
          displayResult = calcResult.result;
          detailsText = calcResult.details;
          
          const labels = {
            average: 'Average Blend',
            additive: 'Additive Mix',
            subtractive: 'Subtractive Paint',
            screen: 'Screen Blend'
          };
          badgeLabel = labels[mode] || 'Color';
          
          // Color visualization
          displayVisual = () => {
            const visual = document.getElementById('result-visual-container');
            visual.innerHTML = `
              <div style="display: flex; gap: 1rem; width: 100%; justify-content: center; align-items: center;">
                <div style="display:flex; flex-direction:column; align-items:center;">
                  <div style="width: 50px; height: 50px; border-radius: 50%; background: ${calcResult.extra.color1}; border: 2px solid white; box-shadow: 0 4px 10px rgba(0,0,0,0.3);"></div>
                  <span style="font-size: 0.75rem; color: var(--text-secondary); margin-top: 4px;">Input A</span>
                </div>
                <div style="font-size: 1.5rem; color: var(--text-secondary);">+</div>
                <div style="display:flex; flex-direction:column; align-items:center;">
                  <div style="width: 50px; height: 50px; border-radius: 50%; background: ${calcResult.extra.color2}; border: 2px solid white; box-shadow: 0 4px 10px rgba(0,0,0,0.3);"></div>
                  <span style="font-size: 0.75rem; color: var(--text-secondary); margin-top: 4px;">Input B</span>
                </div>
                <div style="font-size: 1.5rem; color: var(--text-secondary);">=</div>
                <div style="display:flex; flex-direction:column; align-items:center;">
                  <div style="width: 70px; height: 70px; border-radius: 50%; background: ${calcResult.extra.resultColor}; border: 3px solid white; box-shadow: 0 8px 20px ${calcResult.extra.resultColor};"></div>
                  <span style="font-size: 0.85rem; font-weight: 700; color: var(--text-primary); margin-top: 4px;">${calcResult.result}</span>
                </div>
              </div>
            `;
          };
          break;
        }
        case 'date': {
          const mode = document.getElementById('date-mode').value;
          let valA, valB;
          
          if (mode === 'durations') {
            valA = document.getElementById('date-val-a').value;
          } else {
            valA = document.getElementById('date-picker-a').value;
          }
          valB = document.getElementById('date-val-b').value;
          
          calcResult = addDates(valA, valB, { mode });
          displayResult = calcResult.result;
          detailsText = calcResult.details;
          badgeLabel = mode === 'dateDuration' ? 'Date + Duration' : 'Duration Sum';
          break;
        }
        case 'alchemy': {
          const valA = document.getElementById('alchemy-val-a').value;
          const valB = document.getElementById('alchemy-val-b').value;
          
          calcResult = addAlchemy(valA, valB);
          displayResult = calcResult.result;
          detailsText = calcResult.details;
          badgeLabel = calcResult.extra.success ? 'Alchemy Match' : 'Synthetic Blend';
          
          displayVisual = () => {
            const visual = document.getElementById('result-visual-container');
            visual.innerHTML = `
              <div style="display: flex; flex-direction: column; align-items: center; gap: 0.5rem;">
                <div style="font-size: 3.5rem; text-shadow: 0 0 20px rgba(255,255,255,0.4);" class="alchemy-visual-svg">
                  ${calcResult.extra.emoji}
                </div>
                <div style="font-weight: 600; color: var(--secondary-color); font-family: var(--font-mono);">${calcResult.result}</div>
                <div style="font-size: 0.85rem; color: var(--text-secondary); max-width: 320px; text-align: center; font-style: italic;">
                  "${calcResult.extra.description}"
                </div>
              </div>
            `;
          };
          break;
        }
      }

      // Render Results to UI
      resultTextValue.innerHTML = displayResult;
      resultBadgeContainer.innerHTML = `<span class="result-badge">${badgeLabel}</span>`;
      resultMeta.innerHTML = detailsText;

      // Handle custom visualization
      if (displayVisual) {
        resultVisualContainer.style.display = 'flex';
        displayVisual();
      } else {
        resultVisualContainer.innerHTML = '';
        resultVisualContainer.style.display = 'none';
      }

      // Show Result Card
      resultCard.classList.add('visible');
      resultCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      
      // Save to History
      addHistoryItem({
        type: activeTab,
        badge: badgeLabel,
        expr: `${getInputsSummary()}`,
        result: displayResult,
        timestamp: Date.now(),
        // Raw values to restore
        inputs: grabInputState()
      });
      
      showToast('Fusion successful!', 'success');
      
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Verification failed. Review input formats.', 'error');
    }
  });
}

// --- HELPER GRABBING STATE FOR HISTORY ---
function grabInputState() {
  const tab = activeTab;
  const state = { tab };
  
  if (tab === 'number') {
    state.valA = document.getElementById('num-val-a').value;
    state.valB = document.getElementById('num-val-b').value;
    state.mode = document.getElementById('num-mode').value;
    state.base = document.getElementById('num-base').value;
  } else if (tab === 'text') {
    state.valA = document.getElementById('text-val-a').value;
    state.valB = document.getElementById('text-val-b').value;
    state.mode = document.getElementById('text-mode').value;
    state.separator = document.getElementById('text-sep').value;
  } else if (tab === 'list') {
    state.valA = document.getElementById('list-val-a').value;
    state.valB = document.getElementById('list-val-b').value;
    state.mode = document.getElementById('list-mode').value;
  } else if (tab === 'color') {
    state.valA = document.getElementById('color-hex-a').value;
    state.valB = document.getElementById('color-hex-b').value;
    state.mode = document.getElementById('color-mode').value;
  } else if (tab === 'date') {
    state.mode = document.getElementById('date-mode').value;
    state.valA = (state.mode === 'durations') ? document.getElementById('date-val-a').value : document.getElementById('date-picker-a').value;
    state.valB = document.getElementById('date-val-b').value;
  } else if (tab === 'alchemy') {
    state.valA = document.getElementById('alchemy-val-a').value;
    state.valB = document.getElementById('alchemy-val-b').value;
  }
  return state;
}

function restoreInputState(state) {
  switchTab(state.tab);
  
  const tabBtn = document.querySelector(`.nav-link[data-type="${state.tab}"]`);
  if (tabBtn) {
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
    tabBtn.classList.add('active');
  }

  const tab = state.tab;
  if (tab === 'number') {
    document.getElementById('num-val-a').value = state.valA;
    document.getElementById('num-val-b').value = state.valB;
    document.getElementById('num-mode').value = state.mode;
    document.getElementById('num-base').value = state.base;
    toggleNumModeOptions({ target: { value: state.mode } });
  } else if (tab === 'text') {
    document.getElementById('text-val-a').value = state.valA;
    document.getElementById('text-val-b').value = state.valB;
    document.getElementById('text-mode').value = state.mode;
    document.getElementById('text-sep').value = state.separator;
  } else if (tab === 'list') {
    document.getElementById('list-val-a').value = state.valA;
    document.getElementById('list-val-b').value = state.valB;
    document.getElementById('list-mode').value = state.mode;
  } else if (tab === 'color') {
    document.getElementById('color-hex-a').value = state.valA;
    document.getElementById('color-hex-b').value = state.valB;
    document.getElementById('color-mode').value = state.mode;
    document.getElementById('color-picker-a').value = state.valA;
    document.getElementById('color-picker-b').value = state.valB;
    syncColorSwatch('a');
    syncColorSwatch('b');
  } else if (tab === 'date') {
    document.getElementById('date-mode').value = state.mode;
    toggleDateModeOptions({ target: { value: state.mode } });
    if (state.mode === 'durations') {
      document.getElementById('date-val-a').value = state.valA;
    } else {
      document.getElementById('date-picker-a').value = state.valA;
    }
    document.getElementById('date-val-b').value = state.valB;
  } else if (tab === 'alchemy') {
    document.getElementById('alchemy-val-a').value = state.valA;
    document.getElementById('alchemy-val-b').value = state.valB;
  }
}

function getInputsSummary() {
  const tab = activeTab;
  if (tab === 'number') {
    const mode = document.getElementById('num-mode').value;
    const symbol = mode === 'base' ? `[base ${document.getElementById('num-base').value}]` : '';
    return `${document.getElementById('num-val-a').value} + ${document.getElementById('num-val-b').value} ${symbol}`;
  }
  if (tab === 'text') {
    const a = truncateString(document.getElementById('text-val-a').value, 15);
    const b = truncateString(document.getElementById('text-val-b').value, 15);
    return `"${a}" + "${b}"`;
  }
  if (tab === 'list') {
    const a = truncateString(document.getElementById('list-val-a').value, 15);
    const b = truncateString(document.getElementById('list-val-b').value, 15);
    return `List[${a}] + List[${b}]`;
  }
  if (tab === 'color') {
    return `${document.getElementById('color-hex-a').value} + ${document.getElementById('color-hex-b').value}`;
  }
  if (tab === 'date') {
    const mode = document.getElementById('date-mode').value;
    if (mode === 'durations') {
      return `${document.getElementById('date-val-a').value} + ${document.getElementById('date-val-b').value}`;
    }
    // Date formatting
    const d = new Date(document.getElementById('date-picker-a').value);
    const dateStr = isNaN(d.getTime()) ? 'Invalid Date' : d.toLocaleDateString();
    return `${dateStr} + "${document.getElementById('date-val-b').value}"`;
  }
  if (tab === 'alchemy') {
    return `${document.getElementById('alchemy-val-a').value} + ${document.getElementById('alchemy-val-b').value}`;
  }
  return 'Addition';
}

function truncateString(str, num) {
  if (str.length <= num) return str;
  return str.slice(0, num) + '...';
}

// --- HISTORY LOG HANDLING ---
function initHistory() {
  const saved = localStorage.getItem('omni-history');
  if (saved) {
    try {
      history = JSON.parse(saved);
      renderHistory();
    } catch (e) {
      history = [];
    }
  }
}

function addHistoryItem(item) {
  // Push to front
  history.unshift(item);
  // Cap at 15 items
  if (history.length > 15) history.pop();
  
  localStorage.setItem('omni-history', JSON.stringify(history));
  renderHistory();
}

function renderHistory() {
  if (history.length === 0) {
    historyEmptyMsg.style.display = 'block';
    // Clear list
    const items = historyList.querySelectorAll('.history-item');
    items.forEach(el => el.remove());
    return;
  }
  
  historyEmptyMsg.style.display = 'none';
  
  // Clear old items
  const items = historyList.querySelectorAll('.history-item');
  items.forEach(el => el.remove());

  history.forEach(item => {
    const li = document.createElement('li');
    li.classList.add('history-item');
    li.innerHTML = `
      <span class="history-type-badge">${item.badge}</span>
      <span class="history-expr">${item.expr}</span>
      <span class="history-res">${truncateString(item.result, 30)}</span>
    `;
    
    li.addEventListener('click', () => {
      restoreInputState(item.inputs);
      showToast('Restored calculation from history', 'info');
    });
    
    historyList.appendChild(li);
  });
}

function clearHistory() {
  history = [];
  localStorage.removeItem('omni-history');
  renderHistory();
  showToast('History cleared', 'info');
}

// --- UTILITY ACTION HANDLERS ---
function handleCopy() {
  const text = resultTextValue.innerText;
  navigator.clipboard.writeText(text)
    .then(() => showToast('Result copied to clipboard!', 'success'))
    .catch(() => showToast('Failed to copy text', 'error'));
}

function handleShare() {
  const shareText = `OmniAdder fused: ${getInputsSummary()} = ${resultTextValue.innerText}`;
  if (navigator.share) {
    navigator.share({
      title: 'OmniAdder Fusion Result',
      text: shareText,
      url: window.location.href
    })
    .then(() => showToast('Shared successfully!', 'success'))
    .catch((err) => {
      // User cancelled sharing or error
    });
  } else {
    // Fallback: copy shareable text
    navigator.clipboard.writeText(shareText)
      .then(() => showToast('Share details copied to clipboard!', 'success'))
      .catch(() => showToast('Failed to copy share text', 'error'));
  }
}

// --- TOAST NOTIFICATIONS ---
let toastTimeout;
function showToast(message, type = 'info') {
  clearTimeout(toastTimeout);
  
  toastMessage.textContent = message;
  toastBanner.className = 'toast show';
  
  if (type === 'success') {
    toastBanner.classList.add('toast-success');
    toastIcon.innerHTML = `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />`;
  } else if (type === 'error') {
    toastBanner.classList.add('toast-error');
    toastIcon.innerHTML = `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />`;
  } else {
    toastBanner.classList.add('toast-info');
    toastIcon.innerHTML = `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />`;
  }
  
  toastTimeout = setTimeout(() => {
    toastBanner.classList.remove('show');
  }, 3500);
}

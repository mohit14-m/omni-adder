/**
 * OmniAdder core addition utilities
 */

// --- 1. NUMBER ADDER ---
function addNumbers(val1, val2, options = {}) {
  const { mode = 'decimal', base = 10 } = options;

  if (mode === 'decimal') {
    const num1 = parseFloat(val1);
    const num2 = parseFloat(val2);
    if (isNaN(num1) || isNaN(num2)) {
      throw new Error('Please enter valid decimal numbers.');
    }
    const result = num1 + num2;
    // Format nicely to avoid floating point issues (e.g., 0.1 + 0.2 = 0.3000000000004)
    return {
      result: Number(result.toFixed(10)).toString(),
      details: `${num1} + ${num2} = ${Number(result.toFixed(10))}`
    };
  }

  if (mode === 'base') {
    const parsedBase = parseInt(base, 10);
    if (isNaN(parsedBase) || parsedBase < 2 || parsedBase > 36) {
      throw new Error('Base must be between 2 and 36.');
    }
    const num1 = parseInt(val1.trim(), parsedBase);
    const num2 = parseInt(val2.trim(), parsedBase);
    if (isNaN(num1) || isNaN(num2)) {
      throw new Error(`Please enter valid numbers in Base-${parsedBase}.`);
    }
    const sum = num1 + num2;
    const resultString = sum.toString(parsedBase).toUpperCase();
    return {
      result: resultString,
      details: `(${val1})<sub>${parsedBase}</sub> + (${val2})<sub>${parsedBase}</sub> = (${resultString})<sub>${parsedBase}</sub><br>In base 10: ${num1} + ${num2} = ${sum}`
    };
  }

  if (mode === 'complex') {
    // Parse complex number: optional sign, float real part, optional sign, float imag part with 'i'
    // Format: a+bi, a-bi, bi, a
    const parseComplex = (str) => {
      str = str.replace(/\s+/g, '');
      if (!str) return { r: 0, i: 0 };
      
      // Check if it's just imaginary, e.g. 3i, -2i, i, -i
      const pureImagMatch = str.match(/^([+-]?\d*\.?\d*)i$/);
      if (pureImagMatch) {
        let imagVal = pureImagMatch[1];
        if (imagVal === '' || imagVal === '+') imagVal = '1';
        if (imagVal === '-') imagVal = '-1';
        return { r: 0, i: parseFloat(imagVal) };
      }

      // Match a + bi or a - bi
      const complexMatch = str.match(/^([+-]?\d*\.?\d*)([+-]\d*\.?\d*)i$/);
      if (complexMatch) {
        const realVal = parseFloat(complexMatch[1]);
        let imagVal = complexMatch[2];
        if (imagVal === '+') imagVal = '1';
        if (imagVal === '-') imagVal = '-1';
        return { r: realVal, i: parseFloat(imagVal) };
      }

      // Match just real
      const realMatch = str.match(/^([+-]?\d*\.?\d*)$/);
      if (realMatch) {
        return { r: parseFloat(realMatch[1]), i: 0 };
      }

      throw new Error(`Failed to parse complex number: "${str}". Use format "a+bi" or "a-bi".`);
    };

    try {
      const c1 = parseComplex(val1);
      const c2 = parseComplex(val2);
      
      if (isNaN(c1.r) || isNaN(c1.i) || isNaN(c2.r) || isNaN(c2.i)) {
        throw new Error('Parsing returned NaN. Double check formats.');
      }

      const sumR = c1.r + c2.r;
      const sumI = c1.i + c2.i;

      // Format result
      let resultStr = '';
      if (sumR !== 0 || sumI === 0) {
        resultStr += sumR;
      }
      if (sumI !== 0) {
        if (sumI > 0 && sumR !== 0) resultStr += '+';
        if (sumI === 1) resultStr += 'i';
        else if (sumI === -1) resultStr += '-i';
        else resultStr += sumI + 'i';
      }

      const c1Str = `(${c1.r}${c1.i >= 0 ? '+' : ''}${c1.i}i)`;
      const c2Str = `(${c2.r}${c2.i >= 0 ? '+' : ''}${c2.i}i)`;
      return {
        result: resultStr,
        details: `${c1Str} + ${c2Str} = ${resultStr}`
      };
    } catch (err) {
      throw new Error(err.message || 'Invalid complex number format. E.g. "3+4i", "-2-i", "5".');
    }
  }

  throw new Error('Unsupported number addition mode.');
}

// --- 2. TEXT ADDER ---
function addText(val1, val2, options = {}) {
  const { mode = 'concat', separator = '' } = options;

  if (mode === 'concat') {
    const sep = separator === '\\n' ? '\n' : separator === '\\t' ? '\t' : separator;
    const result = val1 + sep + val2;
    return {
      result,
      details: `Merged text size: ${result.length} characters.`
    };
  }

  if (mode === 'interleave') {
    const words1 = val1.split(/\s+/).filter(Boolean);
    const words2 = val2.split(/\s+/).filter(Boolean);
    const merged = [];
    const maxLen = Math.max(words1.length, words2.length);

    for (let i = 0; i < maxLen; i++) {
      if (i < words1.length) merged.push(words1[i]);
      if (i < words2.length) merged.push(words2[i]);
    }

    const result = merged.join(' ');
    return {
      result,
      details: `Interleaved word list. Total words: ${merged.length}.`
    };
  }

  if (mode === 'bullets') {
    // Treat inputs as bullet lists, combine them
    const parseBullets = (str) => {
      return str
        .split('\n')
        .map(line => line.trim().replace(/^[-*•\d+.]\s*/, ''))
        .filter(Boolean);
    };

    const b1 = parseBullets(val1);
    const b2 = parseBullets(val2);
    const combined = [...b1, ...b2];

    const result = combined.map(item => `• ${item}`).join('\n');
    return {
      result,
      details: `Combined lists. Total points: ${combined.length}.`
    };
  }

  throw new Error('Unsupported text addition mode.');
}

// --- 3. LIST ADDER ---
function addLists(val1, val2, options = {}) {
  const { mode = 'union' } = options;

  const parseList = (str) => {
    str = str.trim();
    if (!str) return [];
    
    // Try parsing as JSON array
    if (str.startsWith('[') && str.endsWith(']')) {
      try {
        const parsed = JSON.parse(str);
        if (Array.isArray(parsed)) return parsed.map(String);
      } catch (e) {
        // Fallback if JSON parse failed
      }
    }
    
    // Split by comma or newline
    return str.split(/[,\n]+/).map(item => item.trim()).filter(Boolean);
  };

  const list1 = parseList(val1);
  const list2 = parseList(val2);

  if (mode === 'union') {
    const unionSet = new Set([...list1, ...list2]);
    const result = Array.from(unionSet);
    return {
      result: JSON.stringify(result),
      details: `Union set. Added unique elements. Size: ${result.length} items.`
    };
  }

  if (mode === 'concat') {
    const result = [...list1, ...list2];
    return {
      result: JSON.stringify(result),
      details: `Concatenated list. Size: ${result.length} items.`
    };
  }

  if (mode === 'intersection') {
    const set2 = new Set(list2);
    const result = list1.filter(item => set2.has(item));
    // Unique list of intersection
    const uniqueResult = Array.from(new Set(result));
    return {
      result: JSON.stringify(uniqueResult),
      details: `Intersected list (common elements). Size: ${uniqueResult.length} items.`
    };
  }

  if (mode === 'elementwise') {
    // Parse elements to float numbers
    const numList1 = list1.map(x => parseFloat(x) || 0);
    const numList2 = list2.map(x => parseFloat(x) || 0);
    const maxLen = Math.max(numList1.length, numList2.length);
    const result = [];

    for (let i = 0; i < maxLen; i++) {
      const n1 = numList1[i] || 0;
      const n2 = numList2[i] || 0;
      result.push(Number((n1 + n2).toFixed(6)));
    }

    return {
      result: JSON.stringify(result),
      details: `Element-wise numerical sum. Padded shorter list with zeros.`
    };
  }

  throw new Error('Unsupported list addition mode.');
}

// --- 4. COLOR ADDER ---
function parseColor(str) {
  str = str.trim().toLowerCase();
  
  // Hex format: #fff, #ffffff, fff, ffffff
  const hexMatch = str.match(/^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/);
  if (hexMatch) {
    return {
      r: parseInt(hexMatch[1], 16),
      g: parseInt(hexMatch[2], 16),
      b: parseInt(hexMatch[3], 16)
    };
  }

  const shortHexMatch = str.match(/^#?([a-f\d])([a-f\d])([a-f\d])$/);
  if (shortHexMatch) {
    return {
      r: parseInt(shortHexMatch[1] + shortHexMatch[1], 16),
      g: parseInt(shortHexMatch[2] + shortHexMatch[2], 16),
      b: parseInt(shortHexMatch[3] + shortHexMatch[3], 16)
    };
  }

  // RGB format: rgb(255, 255, 255) or rgb(255 255 255)
  const rgbMatch = str.match(/^rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*[\d.]+)?\)$/) || 
                   str.match(/^rgba?\((\d+)\s+(\d+)\s+(\d+)(?:\s+[\d.]+)?\)$/);
  if (rgbMatch) {
    return {
      r: Math.min(255, parseInt(rgbMatch[1], 10)),
      g: Math.min(255, parseInt(rgbMatch[2], 10)),
      b: Math.min(255, parseInt(rgbMatch[3], 10))
    };
  }

  // Let the browser parse it (e.g. named colors)
  const dummy = document.createElement('div');
  dummy.style.color = str;
  document.body.appendChild(dummy);
  const computed = window.getComputedStyle(dummy).color;
  document.body.removeChild(dummy);
  
  const compMatch = computed.match(/^rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
  if (compMatch) {
    return {
      r: parseInt(compMatch[1], 10),
      g: parseInt(compMatch[2], 10),
      b: parseInt(compMatch[3], 10)
    };
  }

  throw new Error(`Could not parse color: "${str}"`);
}

function rgbToHex(r, g, b) {
  const componentToHex = (c) => {
    const hex = c.toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  return '#' + componentToHex(r) + componentToHex(g) + componentToHex(b);
}

function addColors(val1, val2, options = {}) {
  const { mode = 'average' } = options;

  let c1, c2;
  try {
    c1 = parseColor(val1);
    c2 = parseColor(val2);
  } catch (err) {
    throw new Error(err.message || 'Invalid color format. Use Hex (#ff0000), RGB (255,0,0) or named colors.');
  }

  let r = 0, g = 0, b = 0;

  if (mode === 'average') {
    r = Math.round((c1.r + c2.r) / 2);
    g = Math.round((c1.g + c2.g) / 2);
    b = Math.round((c1.b + c2.b) / 2);
  } else if (mode === 'additive') {
    // Optical light addition: clamp at 255
    r = Math.min(255, c1.r + c2.r);
    g = Math.min(255, c1.g + c2.g);
    b = Math.min(255, c1.b + c2.b);
  } else if (mode === 'subtractive') {
    // CMY/Pigment style mix: multiply normalized values
    r = Math.round((c1.r * c2.r) / 255);
    g = Math.round((c1.g * c2.g) / 255);
    b = Math.round((c1.b * c2.b) / 255);
  } else if (mode === 'screen') {
    // Screen blend mode: 1 - (1-a)*(1-b)
    r = Math.round(255 * (1 - (1 - c1.r/255) * (1 - c2.r/255)));
    g = Math.round(255 * (1 - (1 - c1.g/255) * (1 - c2.g/255)));
    b = Math.round(255 * (1 - (1 - c1.b/255) * (1 - c2.b/255)));
  }

  const hexResult = rgbToHex(r, g, b);
  const rgbResult = `rgb(${r}, ${g}, ${b})`;

  return {
    result: hexResult.toUpperCase(),
    details: `Combined colors:<br>Color 1: RGB(${c1.r}, ${c1.g}, ${c1.b})<br>Color 2: RGB(${c2.r}, ${c2.g}, ${c2.b})<br>Mixed Result: ${rgbResult}`,
    extra: {
      color1: rgbToHex(c1.r, c1.g, c1.b),
      color2: rgbToHex(c2.r, c2.g, c2.b),
      resultColor: hexResult
    }
  };
}

// --- 5. DATE & TIME ADDER ---
function addDates(val1, val2, options = {}) {
  const { mode = 'dateDuration' } = options;

  if (mode === 'dateDuration') {
    const date = new Date(val1);
    if (isNaN(date.getTime())) {
      throw new Error('Please enter a valid base date/time (e.g. 2026-06-02 or now).');
    }

    // Parse duration string: e.g. "2d 4h 30m" or "5 days, 3 hours"
    const durationStr = val2.toLowerCase().trim();
    if (!durationStr) {
      throw new Error('Please specify a duration (e.g. "3d 4h").');
    }

    // Regexes for days, hours, minutes, seconds, weeks, months, years
    const years = (durationStr.match(/(\d+)\s*(y|year)/) || [])[1];
    const months = (durationStr.match(/(\d+)\s*(mo|month)/) || [])[1];
    const weeks = (durationStr.match(/(\d+)\s*(w|week)/) || [])[1];
    const days = (durationStr.match(/(\d+)\s*(d|day)/) || [])[1];
    const hours = (durationStr.match(/(\d+)\s*(h|hour)/) || [])[1];
    const minutes = (durationStr.match(/(\d+)\s*(m(?!o)|min|minute)/) || [])[1];
    const seconds = (durationStr.match(/(\d+)\s*(s|sec|second)/) || [])[1];

    if (!years && !months && !weeks && !days && !hours && !minutes && !seconds) {
      // Try to parse as single number (defaulting to days)
      const numericVal = parseFloat(durationStr);
      if (isNaN(numericVal)) {
        throw new Error('Could not parse duration. Use format like "2d 4h" or "10m".');
      }
      date.setDate(date.getDate() + numericVal);
    } else {
      if (years) date.setFullYear(date.getFullYear() + parseInt(years, 10));
      if (months) date.setMonth(date.getMonth() + parseInt(months, 10));
      if (weeks) date.setDate(date.getDate() + (parseInt(weeks, 10) * 7));
      if (days) date.setDate(date.getDate() + parseInt(days, 10));
      if (hours) date.setHours(date.getHours() + parseInt(hours, 10));
      if (minutes) date.setMinutes(date.getMinutes() + parseInt(minutes, 10));
      if (seconds) date.setSeconds(date.getSeconds() + parseInt(seconds, 10));
    }

    return {
      result: date.toLocaleString(),
      details: `Added duration to date.<br>Base Date: ${new Date(val1).toLocaleString()}<br>Added: ${durationStr}`
    };
  }

  if (mode === 'durations') {
    // Sum list of durations: e.g. "2h 30m" + "1h 45m" + "15m"
    // Parse duration helper returns total seconds
    const parseDurationToSeconds = (str) => {
      str = str.toLowerCase().trim();
      if (!str) return 0;
      
      const hours = (str.match(/(\d+)\s*(h|hour)/) || [])[1];
      const minutes = (str.match(/(\d+)\s*(m|min|minute)/) || [])[1];
      const seconds = (str.match(/(\d+)\s*(s|sec|second)/) || [])[1];
      
      let total = 0;
      if (hours) total += parseInt(hours, 10) * 3600;
      if (minutes) total += parseInt(minutes, 10) * 60;
      if (seconds) total += parseInt(seconds, 10);
      
      if (!hours && !minutes && !seconds) {
        // Fallback: try parsing format like MM:SS or HH:MM:SS
        const parts = str.split(':').map(Number);
        if (parts.every(x => !isNaN(x))) {
          if (parts.length === 2) {
            return parts[0] * 60 + parts[1]; // MM:SS
          } else if (parts.length === 3) {
            return parts[0] * 3600 + parts[1] * 60 + parts[2]; // HH:MM:SS
          }
        }
        throw new Error(`Could not parse duration: "${str}". Use format "2h 30m" or "02:30".`);
      }
      return total;
    };

    try {
      const s1 = parseDurationToSeconds(val1);
      const s2 = parseDurationToSeconds(val2);
      const totalSec = s1 + s2;

      // Convert back to format
      const h = Math.floor(totalSec / 3600);
      const m = Math.floor((totalSec % 3600) / 60);
      const s = totalSec % 60;

      let resultStr = '';
      if (h > 0) resultStr += `${h}h `;
      if (m > 0 || h > 0) resultStr += `${m}m `;
      resultStr += `${s}s`;

      return {
        result: resultStr.trim(),
        details: `Summed durations.<br>Duration 1: ${val1} (${s1}s)<br>Duration 2: ${val2} (${s2}s)<br>Total: ${totalSec}s`
      };
    } catch (err) {
      throw new Error(err.message || 'Error parsing durations. Format e.g., "1h 20m" or "05:30".');
    }
  }

  throw new Error('Unsupported date addition mode.');
}

// --- 6. ALCHEMY (FUN LOGIC) ADDER ---
const ALCHEMY_RECIPES = {
  // Elemental Basics
  'fire+water': { result: 'Steam', emoji: '💨', desc: 'Water heated to its vapor state.' },
  'earth+water': { result: 'Mud', emoji: '💩', desc: 'Wet soil. Messy but useful.' },
  'air+fire': { result: 'Energy', emoji: '⚡', desc: 'Oxygen feeding the combustion.' },
  'earth+fire': { result: 'Lava', emoji: '🌋', desc: 'Superheated molten rock.' },
  'energy+earth': { result: 'Earthquake', emoji: '🫨', desc: 'Tectonic plates releasing raw energy.' },
  'lava+water': { result: 'Obsidian', emoji: '💎', desc: 'Volcanic glass, cooled rapidly by water.' },
  'fire+metal': { result: 'Liquid Metal', emoji: '🫠', desc: 'Melting point surpassed.' },
  'water+water': { result: 'Ocean', emoji: '🌊', desc: 'An endless body of water.' },
  'earth+earth': { result: 'Mountain', emoji: '⛰️', desc: 'A giant heap of dirt.' },
  'air+air': { result: 'Wind', emoji: '💨', desc: 'Moving air current.' },
  'fire+fire': { result: 'Plasma', emoji: '🔥', desc: 'Super-excited matter.' },
  
  // Tech & Coding
  'developer+coffee': { result: 'Code', emoji: '💻', desc: 'Syntactic expressions of thoughts.' },
  'code+bugs': { result: 'Headache', emoji: '🤕', desc: 'Debugging session lasting past midnight.' },
  'developer+antigravity': { result: 'Magic', emoji: '🪄', desc: 'Coding at the speed of thought without boundaries!' },
  'life+earth': { result: 'Human', emoji: '🧑', desc: 'Self-conscious carbon-based biped.' },
  'human+metal': { result: 'Cyborg', emoji: '🤖', desc: 'Part organic, part machine.' },
  'cyborg+coding': { result: 'AI', emoji: '🧠', desc: 'Artificial General Intelligence has arrived.' },
  'ai+magic': { result: 'Singularity', emoji: '🌌', desc: 'Technology self-evolving beyond human comprehension.' },
  'sun+rain': { result: 'Rainbow', emoji: '🌈', desc: 'Refraction of sunlight in water droplets.' },
  'time+human': { result: 'Old Age', emoji: '👴', desc: 'The inevitable flow of entropy.' },
  'time+seed': { result: 'Tree', emoji: '🌳', desc: 'A seed, nurtured over seasons, reaches for the sky.' },
  'tree+fire': { result: 'Charcoal', emoji: '🪵', desc: 'Carbon left behind after slow burning.' },
  'sand+fire': { result: 'Glass', emoji: '🍸', desc: 'Melted silica, perfectly transparent.' },
  'glass+light': { result: 'Prism', emoji: '💎', desc: 'Splitting light into its constituent wavelengths.' },
  'love+love': { result: 'Family', emoji: '👨‍👩‍👧‍👦', desc: 'A bound of deep care and affection.' },
  'music+dance': { result: 'Party', emoji: '🎉', desc: 'A collection of happy beats and movements.' },
  'ice+fire': { result: 'Water', emoji: '💧', desc: 'Melted back to liquid phase.' },
  'storm+energy': { result: 'Lightning', emoji: '⚡', desc: 'Electrostatic discharge of high voltage.' },
  'gold+silver': { result: 'Electrum', emoji: '🪙', desc: 'A natural, highly prized alloy.' },
  'plant+water': { result: 'Swamp', emoji: '🐊', desc: 'Bogs, muddy terrain, and wetlands.' },
  'swamp+life': { result: 'Monster', emoji: '👾', desc: 'Something lurking in the dark waters.' },
  'keyboard+cat': { result: 'Meme', emoji: '😹', desc: 'Internet viral sensation.' },
  'money+time': { result: 'Wealth', emoji: '📈', desc: 'Compound interest at work.' },
  'space+time': { result: 'Gravity', emoji: '🪐', desc: 'The curvature of spacetime.' },
  'gravity+light': { result: 'Black Hole', emoji: '🕳️', desc: 'Not even light can escape this curvature.' }
};

function addAlchemy(val1, val2) {
  const item1 = val1.trim().toLowerCase();
  const item2 = val2.trim().toLowerCase();
  
  if (!item1 || !item2) {
    throw new Error('Please enter two items to combine.');
  }

  // Sort them alphabetically to handle "fire+water" same as "water+fire"
  const key = [item1, item2].sort().join('+');

  if (ALCHEMY_RECIPES[key]) {
    const match = ALCHEMY_RECIPES[key];
    return {
      result: match.result,
      details: `${val1} + ${val2} = <strong>${match.result}</strong> ${match.emoji}`,
      extra: {
        emoji: match.emoji,
        description: match.desc,
        success: true
      }
    };
  }

  // Fallback procedural portmanteau blending if recipe not found
  const clean1 = val1.trim();
  const clean2 = val2.trim();

  // Create Portmanteau
  const mid1 = Math.ceil(clean1.length / 2);
  const mid2 = Math.floor(clean2.length / 2);
  const portmanteau = clean1.substring(0, mid1) + clean2.substring(mid2);

  // Generate a fun pseudo-random description
  const funDesc = [
    `A volatile mixture of ${clean1} and ${clean2}.`,
    `A hybrid compound. High entropy detected!`,
    `A state of matter never seen before.`,
    `Not in standard periodic tables yet.`
  ];
  const descIndex = (clean1.length + clean2.length) % funDesc.length;

  // Let's create a dynamic emoji based on character codes
  const emojiList = ['🧪', '🔬', '💥', '✨', '🌪️', '🧊', '🔮', '🌀', '🛸'];
  const emojiIndex = (clean1.charCodeAt(0) + clean2.charCodeAt(clean2.length - 1)) % emojiList.length;
  const emoji = emojiList[emojiIndex];

  return {
    result: portmanteau,
    details: `${clean1} + ${clean2} = <strong>${portmanteau}</strong> ${emoji}`,
    extra: {
      emoji: emoji,
      description: `${funDesc[descIndex]} It appears to have custom properties.`,
      success: false
    }
  };
}

/**
 * AI TravelMate - String Utilities
 * Vietnamese text processing helpers
 */

/**
 * Remove Vietnamese diacritics (bỏ dấu tiếng Việt)
 * @param {string} str - Input string
 * @returns {string} String without diacritics
 */
function removeVietnameseTones(str) {
  if (!str) return '';
  
  str = str.toLowerCase();
  
  // Remove tone marks
  str = str.replace(/à|á|ạ|ả|ã|â|ầ|ấ|ậ|ẩ|ẫ|ă|ằ|ắ|ặ|ẳ|ẵ/g, 'a');
  str = str.replace(/è|é|ẹ|ẻ|ẽ|ê|ề|ế|ệ|ể|ễ/g, 'e');
  str = str.replace(/ì|í|ị|ỉ|ĩ/g, 'i');
  str = str.replace(/ò|ó|ọ|ỏ|õ|ô|ồ|ố|ộ|ổ|ỗ|ơ|ờ|ớ|ợ|ở|ỡ/g, 'o');
  str = str.replace(/ù|ú|ụ|ủ|ũ|ư|ừ|ứ|ự|ử|ữ/g, 'u');
  str = str.replace(/ỳ|ý|ỵ|ỷ|ỹ/g, 'y');
  str = str.replace(/đ/g, 'd');
  
  // Remove extra spaces
  str = str.replace(/\s+/g, ' ');
  str = str.trim();
  
  return str;
}

/**
 * Smart search - matches both with and without diacritics
 * @param {string} text - Text to search in
 * @param {string} query - Search query
 * @returns {boolean} True if matches
 */
function vietnameseSearch(text, query) {
  if (!text || !query) return false;
  
  const normalizedText = removeVietnameseTones(text);
  const normalizedQuery = removeVietnameseTones(query);
  
  return normalizedText.includes(normalizedQuery);
}

/**
 * Highlight search matches in text
 * @param {string} text - Original text
 * @param {string} query - Search query
 * @returns {string} HTML with highlighted matches
 */
function highlightSearchMatch(text, query) {
  if (!query) return text;
  
  const normalizedText = removeVietnameseTones(text);
  const normalizedQuery = removeVietnameseTones(query);
  
  if (!normalizedText.includes(normalizedQuery)) return text;
  
  // Find all matches (case insensitive)
  const regex = new RegExp(query.split('').map(c => {
    // Escape special regex characters
    const escaped = c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // Match both with and without diacritics
    return `[${escaped}${getVietnameseVariants(c).join('')}]`;
  }).join(''), 'gi');
  
  return text.replace(regex, match => `<mark style="background:#fef08a;color:#854d0e;padding:0 2px;border-radius:2px;">${match}</mark>`);
}

/**
 * Get all Vietnamese variants of a character
 * @param {string} char - Base character
 * @returns {string[]} Array of variants
 */
function getVietnameseVariants(char) {
  const variants = {
    'a': ['a', 'à', 'á', 'ạ', 'ả', 'ã', 'â', 'ầ', 'ấ', 'ậ', 'ẩ', 'ẫ', 'ă', 'ằ', 'ắ', 'ặ', 'ẳ', 'ẵ'],
    'e': ['e', 'è', 'é', 'ẹ', 'ẻ', 'ẽ', 'ê', 'ề', 'ế', 'ệ', 'ể', 'ễ'],
    'i': ['i', 'ì', 'í', 'ị', 'ỉ', 'ĩ'],
    'o': ['o', 'ò', 'ó', 'ọ', 'ỏ', 'õ', 'ô', 'ồ', 'ố', 'ộ', 'ổ', 'ỗ', 'ơ', 'ờ', 'ớ', 'ợ', 'ở', 'ỡ'],
    'u': ['u', 'ù', 'ú', 'ụ', 'ủ', 'ũ', 'ư', 'ừ', 'ứ', 'ự', 'ử', 'ữ'],
    'y': ['y', 'ỳ', 'ý', 'ỵ', 'ỷ', 'ỹ'],
    'd': ['d', 'đ']
  };
  
  const lower = char.toLowerCase();
  return variants[lower] || [char];
}

/**
 * Sort Vietnamese strings alphabetically
 * @param {string} a - First string
 * @param {string} b - Second string
 * @returns {number} Comparison result
 */
function vietnameseSort(a, b) {
  return removeVietnameseTones(a).localeCompare(removeVietnameseTones(b));
}

// Export to window
if (typeof window !== 'undefined') {
  window.StringUtils = {
    removeVietnameseTones,
    vietnameseSearch,
    highlightSearchMatch,
    vietnameseSort
  };
}

// Export for modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    removeVietnameseTones,
    vietnameseSearch,
    highlightSearchMatch,
    vietnameseSort
  };
}

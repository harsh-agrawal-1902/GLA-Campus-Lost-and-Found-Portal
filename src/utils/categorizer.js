const CATEGORY_KEYWORDS = [
  {
    category: 'ID Card',
    keywords: [
      'id card',
      'id-card',
      'identity card',
      'student id',
      'smart card',
      'smartcard',
      'bus pass',
      'library card',
      'admit card',
      'hall ticket',
      'card',
      'id',
    ],
  },
  {
    category: 'Electronics',
    keywords: [
      'phone',
      'smartphone',
      'iphone',
      'android',
      'earbuds',
      'airpods',
      'earphones',
      'headphones',
      'headset',
      'charger',
      'adapter',
      'cable',
      'usb',
      'pendrive',
      'pen drive',
      'flash drive',
      'laptop',
      'macbook',
      'tablet',
      'ipad',
      'smartwatch',
      'watch',
      'powerbank',
      'power bank',
      'mouse',
      'keyboard',
      'bluetooth',
      'speaker',
    ],
  },
  {
    category: 'Stationery',
    keywords: [
      'pen',
      'pencil',
      'calculator',
      'casio',
      'notebook',
      'pouch',
      'geometry',
      'scale',
      'ruler',
      'eraser',
      'sharpener',
      'marker',
      'highlighter',
      'stapler',
      'compass',
      'stationery',
      'file',
      'folder',
    ],
  },
  {
    category: 'Books',
    keywords: [
      'book',
      'books',
      'textbook',
      'novel',
      'manual',
      'dictionary',
      'module',
      'guide',
      'notes',
      'register',
      'workbook',
      'reference',
    ],
  },
];

/**
 * Mock AI-assisted keyword categorizer.
 * Uses deterministic keyword matching against the item description.
 */
export function autoCategorizeDescription(description) {
  const normalized = (description || '').toLowerCase().trim();
  if (!normalized) {
    return {
      category: null,
      matchedKeyword: null,
      message: 'Please enter an item description first so the categorizer can analyze it.',
    };
  }

  for (const group of CATEGORY_KEYWORDS) {
    for (const keyword of group.keywords) {
      const pattern = new RegExp(`\\b${keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
      if (pattern.test(normalized)) {
        return {
          category: group.category,
          matchedKeyword: keyword,
          message: `Matched keyword "${keyword}" — auto-selected "${group.category}" (Labelled Mock).`,
        };
      }
    }
  }

  return {
    category: 'Other',
    matchedKeyword: null,
    message: 'No specific category keyword matched — selected "Other" (Labelled Mock). You can adjust manually.',
  };
}

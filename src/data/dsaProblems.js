// Curated 150 LeetCode Questions (Currently Questions 001 - 060 from provided screenshots)
// Exact problem titles and categories extracted directly from source sheets.

export const dsaCategories = [
  'All Topics',
  'Arrays & Hashing',
  'Matrix',
  'Two Pointers',
  'Sliding Window',
  'Strings',
  'Stack & Queue',
  'Linked List'
];

export const dsaProblems = [
  // --- PART 01: Arrays, Two Pointers & Sliding Window (001 - 030) ---
  // Arrays & Hashing
  {
    serial: '001',
    id: 1,
    title: 'Two Sum',
    category: 'Arrays & Hashing',
    difficulty: 'Easy',
    url: 'https://leetcode.com/problems/two-sum/'
  },
  {
    serial: '002',
    id: 217,
    title: 'Contains Duplicate',
    category: 'Arrays & Hashing',
    difficulty: 'Easy',
    url: 'https://leetcode.com/problems/contains-duplicate/'
  },
  {
    serial: '003',
    id: 121,
    title: 'Best Time to Buy and Sell Stock',
    category: 'Arrays & Hashing',
    difficulty: 'Easy',
    url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/'
  },
  {
    serial: '004',
    id: 238,
    title: 'Product of Array Except Self',
    category: 'Arrays & Hashing',
    difficulty: 'Medium',
    url: 'https://leetcode.com/problems/product-of-array-except-self/'
  },
  {
    serial: '005',
    id: 53,
    title: 'Maximum Subarray (Kadane)',
    category: 'Arrays & Hashing',
    difficulty: 'Medium',
    url: 'https://leetcode.com/problems/maximum-subarray/'
  },
  {
    serial: '006',
    id: 152,
    title: 'Maximum Product Subarray',
    category: 'Arrays & Hashing',
    difficulty: 'Medium',
    url: 'https://leetcode.com/problems/maximum-product-subarray/'
  },
  {
    serial: '007',
    id: 169,
    title: 'Majority Element',
    category: 'Arrays & Hashing',
    difficulty: 'Easy',
    url: 'https://leetcode.com/problems/majority-element/'
  },
  {
    serial: '008',
    id: 283,
    title: 'Move Zeroes',
    category: 'Arrays & Hashing',
    difficulty: 'Easy',
    url: 'https://leetcode.com/problems/move-zeroes/'
  },
  {
    serial: '009',
    id: 75,
    title: 'Sort Colors',
    category: 'Arrays & Hashing',
    difficulty: 'Medium',
    url: 'https://leetcode.com/problems/sort-colors/'
  },
  {
    serial: '010',
    id: 31,
    title: 'Next Permutation',
    category: 'Arrays & Hashing',
    difficulty: 'Medium',
    url: 'https://leetcode.com/problems/next-permutation/'
  },
  {
    serial: '011',
    id: 189,
    title: 'Rotate Array',
    category: 'Arrays & Hashing',
    difficulty: 'Medium',
    url: 'https://leetcode.com/problems/rotate-array/'
  },
  {
    serial: '012',
    id: 49,
    title: 'Group Anagrams',
    category: 'Arrays & Hashing',
    difficulty: 'Medium',
    url: 'https://leetcode.com/problems/group-anagrams/'
  },
  {
    serial: '013',
    id: 347,
    title: 'Top K Frequent Elements',
    category: 'Arrays & Hashing',
    difficulty: 'Medium',
    url: 'https://leetcode.com/problems/top-k-frequent-elements/'
  },
  {
    serial: '014',
    id: 128,
    title: 'Longest Consecutive Sequence',
    category: 'Arrays & Hashing',
    difficulty: 'Medium',
    url: 'https://leetcode.com/problems/longest-consecutive-sequence/'
  },
  {
    serial: '015',
    id: 560,
    title: 'Subarray Sum Equals K',
    category: 'Arrays & Hashing',
    difficulty: 'Medium',
    url: 'https://leetcode.com/problems/subarray-sum-equals-k/'
  },

  // Matrix
  {
    serial: '016',
    id: 73,
    title: 'Set Matrix Zeroes',
    category: 'Matrix',
    difficulty: 'Medium',
    url: 'https://leetcode.com/problems/set-matrix-zeroes/'
  },
  {
    serial: '017',
    id: 54,
    title: 'Spiral Matrix',
    category: 'Matrix',
    difficulty: 'Medium',
    url: 'https://leetcode.com/problems/spiral-matrix/'
  },
  {
    serial: '018',
    id: 48,
    title: 'Rotate Image',
    category: 'Matrix',
    difficulty: 'Medium',
    url: 'https://leetcode.com/problems/rotate-image/'
  },
  {
    serial: '019',
    id: 36,
    title: 'Valid Sudoku',
    category: 'Matrix',
    difficulty: 'Medium',
    url: 'https://leetcode.com/problems/valid-sudoku/'
  },

  // Two Pointers
  {
    serial: '020',
    id: 15,
    title: '3Sum',
    category: 'Two Pointers',
    difficulty: 'Medium',
    url: 'https://leetcode.com/problems/3sum/'
  },
  {
    serial: '021',
    id: 18,
    title: '4Sum',
    category: 'Two Pointers',
    difficulty: 'Medium',
    url: 'https://leetcode.com/problems/4sum/'
  },
  {
    serial: '022',
    id: 11,
    title: 'Container With Most Water',
    category: 'Two Pointers',
    difficulty: 'Medium',
    url: 'https://leetcode.com/problems/container-with-most-water/'
  },
  {
    serial: '023',
    id: 42,
    title: 'Trapping Rain Water',
    category: 'Two Pointers',
    difficulty: 'Hard',
    url: 'https://leetcode.com/problems/trapping-rain-water/'
  },
  {
    serial: '024',
    id: 26,
    title: 'Remove Duplicates from Sorted Array',
    category: 'Two Pointers',
    difficulty: 'Easy',
    url: 'https://leetcode.com/problems/remove-duplicates-from-sorted-array/'
  },
  {
    serial: '025',
    id: 88,
    title: 'Merge Sorted Array',
    category: 'Two Pointers',
    difficulty: 'Easy',
    url: 'https://leetcode.com/problems/merge-sorted-array/'
  },

  // Sliding Window
  {
    serial: '026',
    id: 3,
    title: 'Longest Substring Without Repeating Characters',
    category: 'Sliding Window',
    difficulty: 'Medium',
    url: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/'
  },
  {
    serial: '027',
    id: 424,
    title: 'Longest Repeating Character Replacement',
    category: 'Sliding Window',
    difficulty: 'Medium',
    url: 'https://leetcode.com/problems/longest-repeating-character-replacement/'
  },
  {
    serial: '028',
    id: 567,
    title: 'Permutation in String',
    category: 'Sliding Window',
    difficulty: 'Medium',
    url: 'https://leetcode.com/problems/permutation-in-string/'
  },
  {
    serial: '029',
    id: 76,
    title: 'Minimum Window Substring',
    category: 'Sliding Window',
    difficulty: 'Hard',
    url: 'https://leetcode.com/problems/minimum-window-substring/'
  },
  {
    serial: '030',
    id: 239,
    title: 'Sliding Window Maximum',
    category: 'Sliding Window',
    difficulty: 'Hard',
    url: 'https://leetcode.com/problems/sliding-window-maximum/'
  },

  // --- PART 02: Strings, Stacks & Linked Lists (031 - 060) ---
  // Strings
  {
    serial: '031',
    id: 242,
    title: 'Valid Anagram',
    category: 'Strings',
    difficulty: 'Easy',
    url: 'https://leetcode.com/problems/valid-anagram/'
  },
  {
    serial: '032',
    id: 125,
    title: 'Valid Palindrome',
    category: 'Strings',
    difficulty: 'Easy',
    url: 'https://leetcode.com/problems/valid-palindrome/'
  },
  {
    serial: '033',
    id: 5,
    title: 'Longest Palindromic Substring',
    category: 'Strings',
    difficulty: 'Medium',
    url: 'https://leetcode.com/problems/longest-palindromic-substring/'
  },
  {
    serial: '034',
    id: 647,
    title: 'Palindromic Substrings',
    category: 'Strings',
    difficulty: 'Medium',
    url: 'https://leetcode.com/problems/palindromic-substrings/'
  },
  {
    serial: '035',
    id: 8,
    title: 'String to Integer (atoi)',
    category: 'Strings',
    difficulty: 'Medium',
    url: 'https://leetcode.com/problems/string-to-integer-atoi/'
  },
  {
    serial: '036',
    id: 14,
    title: 'Longest Common Prefix',
    category: 'Strings',
    difficulty: 'Easy',
    url: 'https://leetcode.com/problems/longest-common-prefix/'
  },
  {
    serial: '037',
    id: 271,
    title: 'Encode and Decode Strings',
    category: 'Strings',
    difficulty: 'Medium',
    url: 'https://leetcode.com/problems/encode-and-decode-strings/'
  },
  {
    serial: '038',
    id: 438,
    title: 'Find All Anagrams in a String',
    category: 'Strings',
    difficulty: 'Medium',
    url: 'https://leetcode.com/problems/find-all-anagrams-in-a-string/'
  },

  // Stack & Queue
  {
    serial: '039',
    id: 20,
    title: 'Valid Parentheses',
    category: 'Stack & Queue',
    difficulty: 'Easy',
    url: 'https://leetcode.com/problems/valid-parentheses/'
  },
  {
    serial: '040',
    id: 155,
    title: 'Min Stack',
    category: 'Stack & Queue',
    difficulty: 'Medium',
    url: 'https://leetcode.com/problems/min-stack/'
  },
  {
    serial: '041',
    id: 150,
    title: 'Evaluate Reverse Polish Notation',
    category: 'Stack & Queue',
    difficulty: 'Medium',
    url: 'https://leetcode.com/problems/evaluate-reverse-polish-notation/'
  },
  {
    serial: '042',
    id: 739,
    title: 'Daily Temperatures',
    category: 'Stack & Queue',
    difficulty: 'Medium',
    url: 'https://leetcode.com/problems/daily-temperatures/'
  },
  {
    serial: '043',
    id: 496,
    title: 'Next Greater Element',
    category: 'Stack & Queue',
    difficulty: 'Easy',
    url: 'https://leetcode.com/problems/next-greater-element-i/'
  },
  {
    serial: '044',
    id: 84,
    title: 'Largest Rectangle in Histogram',
    category: 'Stack & Queue',
    difficulty: 'Hard',
    url: 'https://leetcode.com/problems/largest-rectangle-in-histogram/'
  },
  {
    serial: '045',
    id: 232,
    title: 'Implement Queue using Stacks',
    category: 'Stack & Queue',
    difficulty: 'Easy',
    url: 'https://leetcode.com/problems/implement-queue-using-stacks/'
  },
  {
    serial: '046',
    id: 735,
    title: 'Asteroid Collision',
    category: 'Stack & Queue',
    difficulty: 'Medium',
    url: 'https://leetcode.com/problems/asteroid-collision/'
  },

  // Linked List
  {
    serial: '047',
    id: 206,
    title: 'Reverse Linked List',
    category: 'Linked List',
    difficulty: 'Easy',
    url: 'https://leetcode.com/problems/reverse-linked-list/'
  },
  {
    serial: '048',
    id: 21,
    title: 'Merge Two Sorted Lists',
    category: 'Linked List',
    difficulty: 'Easy',
    url: 'https://leetcode.com/problems/merge-two-sorted-lists/'
  },
  {
    serial: '049',
    id: 141,
    title: 'Linked List Cycle',
    category: 'Linked List',
    difficulty: 'Easy',
    url: 'https://leetcode.com/problems/linked-list-cycle/'
  },
  {
    serial: '050',
    id: 142,
    title: 'Linked List Cycle II',
    category: 'Linked List',
    difficulty: 'Medium',
    url: 'https://leetcode.com/problems/linked-list-cycle-ii/'
  },
  {
    serial: '051',
    id: 876,
    title: 'Middle of the Linked List',
    category: 'Linked List',
    difficulty: 'Easy',
    url: 'https://leetcode.com/problems/middle-of-the-linked-list/'
  },
  {
    serial: '052',
    id: 19,
    title: 'Remove Nth Node From End of List',
    category: 'Linked List',
    difficulty: 'Medium',
    url: 'https://leetcode.com/problems/remove-nth-node-from-end-of-list/'
  },
  {
    serial: '053',
    id: 143,
    title: 'Reorder List',
    category: 'Linked List',
    difficulty: 'Medium',
    url: 'https://leetcode.com/problems/reorder-list/'
  },
  {
    serial: '054',
    id: 234,
    title: 'Palindrome Linked List',
    category: 'Linked List',
    difficulty: 'Easy',
    url: 'https://leetcode.com/problems/palindrome-linked-list/'
  },
  {
    serial: '055',
    id: 160,
    title: 'Intersection of Two Linked Lists',
    category: 'Linked List',
    difficulty: 'Easy',
    url: 'https://leetcode.com/problems/intersection-of-two-linked-lists/'
  },
  {
    serial: '056',
    id: 2,
    title: 'Add Two Numbers',
    category: 'Linked List',
    difficulty: 'Medium',
    url: 'https://leetcode.com/problems/add-two-numbers/'
  },
  {
    serial: '057',
    id: 138,
    title: 'Copy List with Random Pointer',
    category: 'Linked List',
    difficulty: 'Medium',
    url: 'https://leetcode.com/problems/copy-list-with-random-pointer/'
  },
  {
    serial: '058',
    id: 146,
    title: 'LRU Cache',
    category: 'Linked List',
    difficulty: 'Medium',
    url: 'https://leetcode.com/problems/lru-cache/'
  },
  {
    serial: '059',
    id: 25,
    title: 'Reverse Nodes in k-Group',
    category: 'Linked List',
    difficulty: 'Hard',
    url: 'https://leetcode.com/problems/reverse-nodes-in-k-group/'
  },
  {
    serial: '060',
    id: 23,
    title: 'Merge k Sorted Lists',
    category: 'Linked List',
    difficulty: 'Hard',
    url: 'https://leetcode.com/problems/merge-k-sorted-lists/'
  }
];

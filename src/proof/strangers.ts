import type { Rules } from '../core/rules.ts';
// Glossary methods absent from the observed tests. Never candidates for a reading.
export const strangers: { id: string; rules: Rules }[] = [
  { id: 's-adds-takes-carry', rules: { whole: 'addTakeCarry' } },
  { id: 's-adds-one-instead', rules: { take: [{ if: '', do: 'plusOneCarry' }] } },
  { id: 's-adds-one-no-carry', rules: { take: [{ if: '', do: 'plusOne' }] } },
  { id: 's-always-borrows', rules: { column: [{ if: '!last', do: 'borrow' }] } },
  { id: 's-zero-to-one', rules: { take: [{ if: 'topZero', do: 'set1' }] } },
  { id: 's-changes-to-ten', rules: { add: [{ if: '', do: 'set10' }] } },
  { id: 's-from-bottom', rules: { take: [{ if: '', do: 'bottomBorrow' }] } },
  { id: 's-from-larger', rules: { take: [{ if: 'bottomLarger', do: 'reduceBottom' }] } },
  { id: 's-ten-plus-next', rules: { add: [{ if: 'topZero', do: 'tenPlusNext' }] } },
  { id: 's-stops-at-zero-gives-up', rules: { take: [{ if: 'topZero', do: 'stop' }] } },
  { id: 's-copies-last', rules: { column: [{ if: 'last changed', do: 'writeTop' }] } },
  { id: 's-extra-per-zero', rules: { whole: 'extraPerZero' } },
  { id: 's-two-over-two', rules: { take: [{ if: 'bottomTwo !topZero', do: 'reduceByTwo' }] } },
  { id: 's-first-borrow-nine', rules: { add: [{ if: '!borrowedBefore', do: 'nine' }] } },
  { id: 's-one-n-one', rules: { column: [{ if: 'less topOne', do: 'writeTop' }] } },
  { id: 's-stops-at-borrow', rules: { column: [{ if: 'less', do: 'stop' }] } },
  { id: 's-second-zero-ten', rules: { take: [{ if: 'topZero causeZero', do: 'left set10' }] } },
  { id: 's-skip-zero-over-zero', rules: { take: [{ if: 'topZero bottomZero', do: 'skip' }] } },
  { id: 's-raises-smaller', rules: { take: [{ if: 'less', do: 'plusOne' }] } },
  { id: 's-raises-zero-over-blank', rules: { take: [{ if: 'topZero bottomBlank', do: 'plusOne' }] } },
  { id: 's-once-then-always', rules: { column: [{ if: 'borrowedBefore !last', do: 'borrow' }] } },
  {
    id: 's-smaller-from-larger-with-take',
    rules: { column: [{ if: 'less', do: 'writeDifference takeNext' }] },
  },
  { id: 's-stops-at-second-zero', rules: { take: [{ if: 'topZero', do: 'set9 leftIfNotZero' }] } },
  { id: 's-top-zero-as-nine', rules: { column: [{ if: 'less topZero', do: 'writeNineLessBottom' }] } },
  { id: 's-zero-after-borrow', rules: { column: [{ if: 'less', do: 'writeZero takeNext' }] } },
  { id: 's-zero-instead-of-zero', rules: { column: [{ if: 'less nextTopZero', do: 'writeZero' }] } },
  { id: 's-from-zero-nine-left-blank-ok', rules: { take: [{ if: 'topZero !nextBottomBlank', do: 'set9' }] } },
];
// What each one does, in the words the Proof page shows. Written from the 1982 glossary, pp. 36–42.
export const strangerWords: Record<string, { en: string; hi: string }> = {
  's-adds-takes-carry': {
    en: 'adding instead of subtracting, but taking the carried one away instead of adding it',
    hi: 'घटाने की जगह जोड़ना, पर हासिल का एक जोड़ने की जगह घटा देना',
  },
  's-adds-one-instead': {
    en: 'adding one to the next digit instead of making it one less, and carrying if needed',
    hi: 'पड़ोस के अंक को एक कम करने की जगह एक बढ़ा देना, ज़रूरत हो तो हासिल के साथ',
  },
  's-adds-one-no-carry': {
    en: 'adding one to the next digit instead of making it one less, without carrying',
    hi: 'पड़ोस के अंक को एक कम करने की जगह एक बढ़ा देना, बिना हासिल के',
  },
  's-always-borrows': {
    en: 'borrowing in every column, needed or not',
    hi: 'हर कॉलम में उधार लेना, चाहे ज़रूरत हो या नहीं',
  },
  's-zero-to-one': {
    en: 'turning a 0 into 1 instead of borrowing across it, and lowering no digit beyond it',
    hi: '0 के पार उधार लेने की जगह उसे 1 बना देना, और आगे के किसी अंक को कम न करना',
  },
  's-changes-to-ten': {
    en: 'changing the top digit to 10 when borrowing, instead of adding 10 to it',
    hi: 'उधार लेते समय ऊपर के अंक में 10 जोड़ने की जगह उसे 10 ही बना देना',
  },
  's-from-bottom': {
    en: 'taking the borrowed one from the bottom digit of the next column',
    hi: 'उधार का एक अगले कॉलम के नीचे वाले अंक से कम करना',
  },
  's-from-larger': {
    en: 'taking the borrowed one from whichever digit of the next column is larger, top or bottom',
    hi: 'उधार का एक अगले कॉलम के बड़े अंक से कम करना, चाहे वह ऊपर हो या नीचे',
  },
  's-ten-plus-next': {
    en: 'adding ten plus the next digit to a 0 when borrowing, instead of ten',
    hi: '0 के लिए उधार लेते समय दस की जगह दस और पड़ोस का अंक जोड़ देना',
  },
  's-stops-at-zero-gives-up': {
    en: 'stopping the sum instead of borrowing across a 0',
    hi: '0 के पार उधार लेना पड़े तो सवाल वहीं छोड़ देना',
  },
  's-copies-last': {
    en: 'copying the top digit as the answer in the last column after borrowing from it',
    hi: 'आख़िरी कॉलम से उधार लेने के बाद उसमें ऊपर का अंक ही उत्तर में लिख देना',
  },
  's-extra-per-zero': {
    en: 'taking one extra from the digit beyond for every 0 borrowed across',
    hi: 'जितने 0 के पार उधार लिया, आगे के अंक से उतने और कम कर देना',
  },
  's-two-over-two': {
    en: 'making the next digit two less instead of one when the digit below it is 2',
    hi: 'पड़ोस के अंक के नीचे 2 हो तो उसे एक की जगह दो कम करना',
  },
  's-first-borrow-nine': {
    en: 'in the first column that needs a borrow, making its own top digit one less before subtracting',
    hi: 'जिस पहले कॉलम में उधार लेना पड़े, उसमें घटाने से पहले ऊपर के अंक को ही एक कम कर देना',
  },
  's-one-n-one': {
    en: 'writing 1 when a 1 is over a larger digit',
    hi: 'ऊपर 1 और नीचे उससे बड़ा अंक हो तो 1 ही लिख देना',
  },
  's-stops-at-borrow': {
    en: 'stopping the sum at the first column that needs borrowing',
    hi: 'जिस कॉलम में उधार लेना पड़े, वहीं सवाल छोड़ देना',
  },
  's-second-zero-ten': {
    en: 'when a 0 has to borrow across another 0, turning that 0 into 10 instead of 9',
    hi: '0 के लिए दूसरे 0 के पार उधार लेते समय उस 0 को 9 की जगह 10 बना देना',
  },
  's-skip-zero-over-zero': {
    en: 'not borrowing from a 0 that has a 0 below it',
    hi: 'जिस 0 के नीचे भी 0 हो, उससे उधार न लेना',
  },
  's-raises-smaller': {
    en: 'making the next digit one more instead of one less when it is smaller than the digit below it',
    hi: 'पड़ोस का अंक अपने नीचे के अंक से छोटा हो तो उसे एक कम करने की जगह एक बढ़ा देना',
  },
  's-raises-zero-over-blank': {
    en: 'making a 0 with nothing below it one more when borrowing across it',
    hi: 'जिस 0 के नीचे कुछ न लिखा हो, उसके पार उधार लेते समय उसे एक बढ़ा देना',
  },
  's-once-then-always': {
    en: 'borrowing in every remaining column once one borrow has been made',
    hi: 'एक बार उधार लेने के बाद बाक़ी हर कॉलम में उधार लेना',
  },
  's-smaller-from-larger-with-take': {
    en: 'making the next digit one less, then taking the smaller digit from the larger as if nothing had been borrowed',
    hi: 'पड़ोस के अंक को एक कम करना, फिर भी बड़े अंक में से छोटा अंक घटाना, जैसे उधार लिया ही न हो',
  },
  's-stops-at-second-zero': {
    en: 'turning the first 0 into 9 when borrowing across several, and leaving the others as they were',
    hi: 'कई 0 के पार उधार लेते समय पहले 0 को 9 बनाना और बाक़ी को वैसे ही छोड़ देना',
  },
  's-top-zero-as-nine': {
    en: 'treating a 0 on top as a 9 instead of borrowing',
    hi: 'उधार लेने की जगह ऊपर के 0 को 9 मान लेना',
  },
  's-zero-after-borrow': {
    en: 'making the next digit one less, then writing 0 in the column that needed the borrow',
    hi: 'पड़ोस के अंक को एक कम करना, पर जिस कॉलम के लिए उधार लिया उसमें 0 लिख देना',
  },
  's-zero-instead-of-zero': {
    en: 'writing 0 in a column whose borrow would have to cross a 0',
    hi: 'जिस कॉलम का उधार 0 के पार से लेना पड़े, उसमें 0 लिख देना',
  },
  's-from-zero-nine-left-blank-ok': {
    en: 'turning a 0 into 9 without going on to the next digit, unless nothing is written below that digit',
    hi: '0 से उधार लेते समय उसे 9 बनाना और आगे के अंक को कम न करना, सिवाय तब जब आगे के अंक के नीचे कुछ न लिखा हो',
  },
};
// Checks that follow a rule written for one printed answer only.
export const otherWords: Record<string, { en: string; hi: string }> = {
  correct: { en: 'subtracting correctly', hi: 'सही तरीके से घटाना' },
  'cannot-subtract': { en: 'leaving the whole sum unanswered', hi: 'पूरा सवाल ख़ाली छोड़ देना' },
  'ones-right': {
    en: 'borrowing in the ones column only, and taking the smaller digit from the larger in every other column',
    hi: 'सिर्फ़ इकाई के कॉलम में उधार लेना, और बाक़ी हर कॉलम में बड़े अंक में से छोटा अंक घटाना',
  },
  'misread-nine': {
    en: 'reading the 9 as a 6, then subtracting correctly',
    hi: '9 को 6 पढ़ना, फिर सही तरीके से घटाना',
  },
  'one-place-left': {
    en: 'writing the lower number one place to the left, then subtracting correctly',
    hi: 'नीचे की संख्या एक जगह बाईं ओर लिखना, फिर सही तरीके से घटाना',
  },
};

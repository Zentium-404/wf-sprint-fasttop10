const fs = require('node:fs');

const filename = fs.readdirSync('/input').find((name) => name.endsWith('.in'));
const input = fs.readFileSync('/input/' + filename);
const inputLength = input.length;

let capacity = 1 << 16;
let mask = capacity - 1;
let offsets = new Uint32Array(capacity);
let lengths = new Uint32Array(capacity);
let hashes = new Uint32Array(capacity);
let counts = new Int32Array(capacity);
let distinct = 0;

function grow() {
  const oldOffsets = offsets;
  const oldLengths = lengths;
  const oldHashes = hashes;
  const oldCounts = counts;
  const oldCapacity = capacity;
  capacity *= 2;
  mask = capacity - 1;
  offsets = new Uint32Array(capacity);
  lengths = new Uint32Array(capacity);
  hashes = new Uint32Array(capacity);
  counts = new Int32Array(capacity);

  for (let i = 0; i < oldCapacity; i++) {
    if (oldLengths[i] === 0) continue;
    let slot = oldHashes[i] & mask;
    while (lengths[slot] !== 0) slot = (slot + 1) & mask;
    offsets[slot] = oldOffsets[i];
    lengths[slot] = oldLengths[i];
    hashes[slot] = oldHashes[i];
    counts[slot] = oldCounts[i];
  }
}

let position = 0;
while (position < inputLength) {
  let byte = input[position];
  if (byte < 97 || byte > 122) {
    position++;
    continue;
  }

  const start = position;
  let hash = 2166136261;
  while (position < inputLength && (byte = input[position]) >= 97 && byte <= 122) {
    hash = Math.imul(hash ^ byte, 16777619) >>> 0;
    position++;
  }

  const length = position - start;
  let slot = hash & mask;
  for (;;) {
    if (lengths[slot] === 0) {
      offsets[slot] = start;
      lengths[slot] = length;
      hashes[slot] = hash;
      counts[slot] = 1;
      distinct++;
      if (distinct * 2 > capacity) grow();
      break;
    }

    if (hashes[slot] === hash && lengths[slot] === length) {
      const storedStart = offsets[slot];
      let i = 0;
      while (i < length && input[storedStart + i] === input[start + i]) i++;
      if (i === length) {
        counts[slot]++;
        break;
      }
    }
    slot = (slot + 1) & mask;
  }
}

// True when a belongs earlier than b in the final output.
function better(a, b) {
  if (counts[a] !== counts[b]) return counts[a] > counts[b];
  const aStart = offsets[a];
  const bStart = offsets[b];
  const aLength = lengths[a];
  const bLength = lengths[b];
  const limit = Math.min(aLength, bLength);
  for (let i = 0; i < limit; i++) {
    const aByte = input[aStart + i];
    const bByte = input[bStart + i];
    if (aByte !== bByte) return aByte < bByte;
  }
  return aLength < bLength;
}

// The root is the worst retained word: minimum count, then greatest word.
const heap = new Uint32Array(10);
let heapSize = 0;
let worstCount = 0;
for (let slot = 0; slot < capacity; slot++) {
  if (lengths[slot] === 0) continue;
  if (heapSize === 10 && counts[slot] < worstCount) continue;
  if (heapSize < 10) {
    let child = heapSize++;
    while (child > 0) {
      const parent = (child - 1) >>> 1;
      if (!better(heap[parent], slot)) break;
      heap[child] = heap[parent];
      child = parent;
    }
    heap[child] = slot;
    if (heapSize === 10) worstCount = counts[heap[0]];
  } else if (better(slot, heap[0])) {
    // Evict the worst retained word, then sift its replacement down.
    heap[0] = slot;
    let parent = 0;
    while (parent * 2 + 1 < heapSize) {
      let child = parent * 2 + 1;
      if (child + 1 < heapSize && better(heap[child], heap[child + 1])) child++;
      if (!better(slot, heap[child])) break;
      heap[parent] = heap[child];
      parent = child;
    }
    heap[parent] = slot;
    worstCount = counts[heap[0]];
  }
}

const winners = heap.subarray(0, heapSize);
winners.sort((a, b) => better(a, b) ? -1 : better(b, a) ? 1 : 0);

function decimalLength(value) {
  let digits = 1;
  while (value >= 10) {
    value = Math.floor(value / 10);
    digits++;
  }
  return digits;
}

let outputLength = 0;
for (let i = 0; i < heapSize; i++) {
  const slot = winners[i];
  outputLength += lengths[slot] + decimalLength(counts[slot]) + 2;
}

const output = Buffer.allocUnsafe(outputLength);
let cursor = 0;
for (let i = 0; i < heapSize; i++) {
  const slot = winners[i];
  const length = lengths[slot];
  input.copy(output, cursor, offsets[slot], offsets[slot] + length);
  cursor += length;
  output[cursor++] = 32;
  let value = counts[slot];
  const digits = decimalLength(value);
  let digitCursor = cursor + digits;
  cursor = digitCursor;
  do {
    const quotient = Math.floor(value / 10);
    output[--digitCursor] = 48 + value - quotient * 10;
    value = quotient;
  } while (value !== 0);
  output[cursor++] = 10;
}

fs.writeFileSync('/output/' + filename.slice(0, -3) + '.out', output);

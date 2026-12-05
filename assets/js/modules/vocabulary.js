/** Vocabulary persistence format validation and serialization. */
const requiredFields = ['id', 'term', 'meaning', 'context', 'source', 'createdAt', 'updatedAt'];

export function parseVocabulary(raw) {
  const rows = JSON.parse(raw);
  if (!Array.isArray(rows) ||
      rows.some(row => !row || requiredFields.some(key => typeof row[key] !== 'string') ||
        !row.id || !row.term.trim() || !row.meaning.trim()) ||
      new Set(rows.map(row => row.id)).size !== rows.length) {
    throw new Error('Dữ liệu sổ từ vựng không hợp lệ. Hãy khôi phục từ bản sao lưu.');
  }
  return rows;
}

export function serializeVocabulary(rows) {
  return JSON.stringify(parseVocabulary(JSON.stringify(rows)));
}

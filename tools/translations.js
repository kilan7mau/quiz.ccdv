#!/usr/bin/env node
/* Quản lý bản dịch tiếng Việt dựng sẵn (assets/js/data/translations/vi/<bộ đề>.json).
 *
 *   node tools/translations.js status
 *       Liệt kê các câu thiếu bản dịch hoặc đã sửa đề/đáp án sau khi dịch (mã băm lệch).
 *   node tools/translations.js export <bộ đề> <file.json> [--all]
 *       Xuất các câu cần dịch (hoặc cả bộ với --all) thành [{i, q, o}] để dịch.
 *   node tools/translations.js import <bộ đề> <file.json>
 *       Ghép bản dịch [{i, q, o}] vào file của bộ đề, kiểm tra cấu trúc và tính lại mã băm.
 *
 * Bộ đề: base, ccdv-f, ccar-f, ccao-f, ccdv-p. i là chỉ số từ 0 (Câu = i + 1).
 * Quy tắc dịch: xem tools/README.md.
 */
const fs = require('fs'), path = require('path'), vm = require('vm');

const root = path.join(__dirname, '..');
const dataDir = path.join(root, 'assets/js/data');
const destDir = path.join(dataDir, 'translations/vi');

// Dùng đúng hàm hashText của ứng dụng để mã băm khớp với trình duyệt.
const hashContext = {};
vm.createContext(hashContext);
vm.runInContext(fs.readFileSync(path.join(root, 'assets/js/modules/sync.js'), 'utf8').replace(/export\s+/g, '') + ';this.hashText=hashText;', hashContext);

function loadSets() {
  const context = {};
  vm.createContext(context);
  for (const file of ['questions.js', 'sets.js'])
    vm.runInContext(fs.readFileSync(path.join(dataDir, file), 'utf8') +
      ';this.cards=typeof cards!=="undefined"?cards:this.cards;this.bundledSets=typeof bundledSets!=="undefined"?bundledSets:this.bundledSets;', context);
  return new Map([['base', context.cards], ...Object.entries(context.bundledSets).map(([id, set]) => [id, set.questions])]);
}

const source = question => ({q: [].concat(question.question).map(part => typeof part === 'string' ? part : null), o: question.options});
const hashOf = question => { const {q, o} = source(question); return hashContext.hashText(JSON.stringify([q, o])); };

function readTranslations(id, count) {
  const file = path.join(destDir, id + '.json');
  const items = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')).items || [] : [];
  return Array.from({length: count}, (_, i) => items[i] || null);
}

function problems(question, value) {
  const {q, o} = source(question), list = [];
  if (!value || !Array.isArray(value.q) || value.q.length !== q.length) return ['q phải có ' + q.length + ' phần'];
  if (!Array.isArray(value.o) || value.o.length !== o.length) return ['o phải có ' + o.length + ' đáp án, đúng thứ tự gốc'];
  q.forEach((part, k) => {
    if (part === null && value.q[k] !== null) list.push('q[' + k + '] là hình, phải để null');
    if (part !== null && (typeof value.q[k] !== 'string' || !value.q[k].trim())) list.push('q[' + k + '] trống');
  });
  value.o.forEach((text, k) => { if (typeof text !== 'string' || !text.trim()) list.push('o[' + k + '] trống'); });
  // Chặn ghép nhầm file vừa xuất (còn nguyên tiếng Anh) vào bản dịch.
  if (!list.length && JSON.stringify([value.q, value.o]) === JSON.stringify([q, o])) list.push('chưa dịch (giống hệt bản tiếng Anh)');
  return list;
}

const [command, id, file, flag] = process.argv.slice(2);
const sets = loadSets();
const pick = () => {
  if (!sets.has(id)) { console.error('Bộ đề không hợp lệ. Chọn một trong: ' + [...sets.keys()].join(', ')); process.exit(2); }
  return sets.get(id);
};

if (command === 'status') {
  let total = 0;
  for (const [setId, questions] of sets) {
    const items = readTranslations(setId, questions.length);
    const stale = questions.map((question, i) => items[i]?.h === hashOf(question) ? 0 : i + 1).filter(Boolean);
    total += stale.length;
    console.log(setId.padEnd(7), stale.length ? stale.length + ' câu cần dịch: ' + stale.join(', ') : 'đủ ' + questions.length + ' câu');
  }
  process.exit(total ? 1 : 0);
} else if (command === 'export' && file) {
  const questions = pick(), items = readTranslations(id, questions.length);
  const rows = questions.map((question, i) => ({i, ...source(question)}))
    .filter(row => flag === '--all' || items[row.i]?.h !== hashOf(questions[row.i]));
  fs.writeFileSync(file, JSON.stringify(rows, null, 1));
  console.log('Đã xuất ' + rows.length + ' câu → ' + file);
} else if (command === 'import' && file) {
  const questions = pick(), items = readTranslations(id, questions.length), errors = [];
  for (const row of JSON.parse(fs.readFileSync(file, 'utf8'))) {
    const question = questions[row.i];
    if (!question) { errors.push('i=' + row.i + ': không có câu này'); continue; }
    const list = problems(question, row);
    if (list.length) { errors.push('Câu ' + (row.i + 1) + ': ' + list.join('; ')); continue; }
    items[row.i] = {h: hashOf(question), q: row.q, o: row.o};
  }
  if (errors.length) { console.error('Chưa ghi gì. ' + errors.length + ' lỗi:\n' + errors.slice(0, 20).join('\n') + (errors.length > 20 ? '\n…' : '')); process.exit(1); }
  fs.mkdirSync(destDir, {recursive: true});
  fs.writeFileSync(path.join(destDir, id + '.json'), JSON.stringify({version: 1, set: id, lang: 'vi', items}));
  const missing = questions.filter((question, i) => items[i]?.h !== hashOf(question)).length;
  console.log('Đã ghi ' + id + '.json' + (missing ? ' (còn ' + missing + ' câu chưa dịch)' : ' (đủ ' + questions.length + ' câu)'));
} else {
  console.log(fs.readFileSync(__filename, 'utf8').split('*/')[0].replace(/^#!.*\n\/\* ?/, '').replace(/^ \* ?/gm, ''));
  process.exit(command ? 2 : 0);
}

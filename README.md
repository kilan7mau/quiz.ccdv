# Quiz CCDV

## Cấu trúc mã nguồn

```text
.
├── index.html
├── README.md
├── tools/translations.js       # Kiểm tra/xuất/ghép bản dịch dựng sẵn
└── assets/
    ├── css/
    │   └── styles.css
    └── js/
        ├── main.js                 # ES module entry point
        ├── modules/
        │   ├── quiz-engine.js      # Pure quiz-domain helpers
        │   ├── mock-exam.js        # Mock-exam evaluation and scoring
        │   ├── vocabulary.js       # Vocabulary data validation/serialization
        │   └── sync.js             # Stable hashing for local/Gist sync
        ├── core.js
        ├── groq.js
        ├── translation.js          # Bản dịch tiếng Việt đề + đáp án
        ├── app.js
        ├── mobile-ui.js
        └── data/
            ├── questions.js
            ├── sets.js
            ├── explanations.js
            └── translations/vi/*.json  # Bản dịch dựng sẵn cho các bộ đề có sẵn
```

## Kiến trúc module

- `main.js` là ES module entry point. Nó import các module domain trước, sau đó nạp lần lượt các script giao diện cũ để giữ thứ tự khởi tạo.
- `modules/quiz-engine.js` không phụ thuộc DOM hoặc storage; cung cấp xáo trộn đáp án, xác định đáp án đúng và chấm lựa chọn.
- `modules/mock-exam.js` phụ thuộc `quiz-engine.js`, chịu trách nhiệm chấm từng câu và tổng hợp kết quả thi thử.
- `modules/vocabulary.js` kiểm tra cấu trúc dữ liệu và serialize sổ từ vựng.
- `modules/sync.js` cung cấp hàm hash ổn định cho dữ liệu đồng bộ.
- `translation.js` hiển thị bản dịch theo cài đặt (tắt / sau khi trả lời / luôn hiện). Bộ đề có sẵn dùng file JSON dựng sẵn (mỗi câu kèm mã băm `h` của đề + đáp án gốc; câu nào bị sửa thì mã băm lệch, bản dịch cũ không được dùng và câu đó xử lý như bộ đề tự nhập). Bộ đề tự nhập chỉ gửi đi dịch khi người học bấm "Dịch câu này" (Groq nếu có key, nếu không thì MyMemory); kết quả cache trong localStorage (tối đa 300 câu), không đồng bộ Gist. Cập nhật bản dịch dựng sẵn sau khi sửa đề: xem `tools/README.md`.
- `core.js`, `groq.js`, `translation.js`, `app.js`, `mobile-ui.js` và các file dữ liệu hiện vẫn là classic scripts trong giai đoạn chuyển tiếp. `window.QuizModules` là cầu nối tương thích tạm thời.

## Lộ trình tiếp theo

1. Tách state và storage thành module dịch vụ có API rõ ràng.
2. Chuyển từng feature controller (mock exam, vocabulary, sync) sang ES modules, thêm kiểm thử hồi quy trước khi xóa cầu nối tương thích.
3. Chuyển Groq và phần UI còn lại, cuối cùng loại bỏ hoàn toàn classic scripts và global bridge.

Không chuyển toàn bộ ứng dụng trong một lần để giảm rủi ro thay đổi thứ tự khởi tạo, tiến độ lưu trữ hoặc dữ liệu người dùng.

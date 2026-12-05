# Quiz CCDV

## Cấu trúc mã nguồn

```text
.
├── index.html
└── assets/
    ├── css/
    │   └── styles.css
    └── js/
        ├── app.js
        ├── mobile-ui.js
        └── data/
            ├── questions.js
            ├── sets.js
            └── explanations.js
```

- `index.html`: markup và thứ tự nạp tài nguyên.
- `assets/css/styles.css`: toàn bộ style, responsive và theme.
- `assets/js/data/questions.js`: ngân hàng câu hỏi.
- `assets/js/data/sets.js`: dữ liệu các bộ đề.
- `assets/js/data/explanations.js`: dữ liệu giải thích đáp án.
- `assets/js/app.js`: logic ứng dụng chính, trạng thái học tập, điều hướng và xử lý bài.
- `assets/js/mobile-ui.js`: hành vi giao diện mobile như question sheet và nhãn sidebar.

### Lưu ý

Các file JavaScript hiện được nạp dưới dạng classic script theo thứ tự trong `index.html` để giữ nguyên phạm vi biến dùng chung và tương thích với logic hiện tại. Dữ liệu được tách riêng trước; có thể chuyển từng tính năng sang ES module với dependency rõ ràng ở các bước refactor tiếp theo, sau khi bổ sung kiểm thử hồi quy.

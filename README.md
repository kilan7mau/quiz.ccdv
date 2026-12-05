# Quiz CCDV

## Cấu trúc mã nguồn

```text
.
├── index.html
├── README.md
└── assets/
    ├── css/
    │   └── styles.css
    └── js/
        ├── core.js
        ├── groq.js
        ├── app.js
        ├── mobile-ui.js
        └── data/
            ├── questions.js
            ├── sets.js
            └── explanations.js
```

### Phân chia trách nhiệm

- `index.html`: markup và thứ tự nạp tài nguyên.
- `assets/css/styles.css`: toàn bộ style, responsive và theme.
- `assets/js/data/questions.js`: ngân hàng câu hỏi.
- `assets/js/data/sets.js`: dữ liệu các bộ đề.
- `assets/js/data/explanations.js`: dữ liệu giải thích đáp án.
- `assets/js/core.js`: DOM helpers, cấu hình và state nền tảng.
- `assets/js/groq.js`: Groq API, lịch sử hội thoại, render Markdown và giao diện chat.
- `assets/js/app.js`: logic quiz, bộ đề, mock exam, đồng bộ dữ liệu và từ vựng.
- `assets/js/mobile-ui.js`: question sheet và nhãn sidebar trên mobile.

### Thứ tự nạp JavaScript

Các file được nạp theo thứ tự ở cuối `body`: dữ liệu → core → Groq → app → mobile UI. Hiện vẫn dùng classic scripts để giữ tương thích với các biến dùng chung của ứng dụng cũ; không chuyển sang ES module một cách máy móc vì các tính năng đang chia sẻ state toàn cục. Có thể tiếp tục tách dependency thành ES modules sau khi bổ sung kiểm thử hồi quy.

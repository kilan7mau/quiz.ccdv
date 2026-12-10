# Bản dịch tiếng Việt dựng sẵn

Bản dịch đề và đáp án của 5 bộ đề có sẵn nằm ở `assets/js/data/translations/vi/<bộ đề>.json`.

Mỗi câu lưu một mã băm `h` của đề và đáp án tiếng Anh. Khi bạn sửa đề hoặc đáp án trong `questions.js` / `sets.js`, mã băm không còn khớp. Ứng dụng sẽ không dùng bản dịch cũ nữa; câu đó hiện nút "Dịch câu này" (qua Groq hoặc MyMemory) cho tới khi bạn cập nhật bản dịch dựng sẵn.

Cần Node.js 18 trở lên. Chạy các lệnh từ thư mục gốc của repo.

## Cập nhật sau khi sửa đề

1. Xem câu nào cần dịch lại:

   ```sh
   node tools/translations.js status
   ```

2. Xuất các câu đó ra file. Ví dụ với bộ CCAR-F:

   ```sh
   node tools/translations.js export ccar-f can-dich.json
   ```

   Mỗi phần tử có dạng `{i, q, o}`: `i` là chỉ số từ 0 (Câu = i + 1), `q` là các phần của đề (`null` là hình), `o` là các đáp án theo thứ tự gốc.

3. Dịch file đó theo quy tắc bên dưới. Có thể nhờ Claude: đưa file và phần "Quy tắc dịch". Giữ nguyên `i`, số phần tử và thứ tự; thay chữ tiếng Anh bằng tiếng Việt.

4. Ghép bản dịch vào bộ đề. Lệnh này kiểm tra cấu trúc và tính lại mã băm; có lỗi thì không ghi gì:

   ```sh
   node tools/translations.js import ccar-f can-dich.json
   ```

5. Chạy lại `status` để chắc chắn đã đủ, rồi xoá file tạm `can-dich.json`.

Dịch lại cả bộ: thêm `--all` vào lệnh `export`.

## Quy tắc dịch

1. **Trung thành:** đúng nghĩa, không thêm bớt, không gợi ý đáp án đúng. Giữ phủ định và lượng từ (not, only, two, most, first, all…), con số (giữ đúng cách viết số như bản gốc, ví dụ 80,000 và 2.3), cách xuống dòng. Dịch cả các câu hướng dẫn như "Choose 2 correct answers.".
2. **Văn phong:** tiếng Việt tự nhiên, trung tính, cho người học kỹ thuật; "you" dịch là "bạn".
3. **Giữ nguyên tiếng Anh, không thêm ngoặc:**
   - Tên sản phẩm, thương hiệu: Claude, Claude Code, Anthropic, Agent SDK, Messages API, GitHub, Slack…
   - Code, lệnh, cờ, tên file, đường dẫn, khoá cấu hình, tên trường/tham số/tool, chuỗi trích dẫn nguyên văn.
   - Thuật ngữ phổ biến: tool, tool call, tool use, tool result, agent, subagent, prompt, system prompt, token, API, SDK, JSON, MCP, MCP server, schema, hook, skill, plugin, workflow, pipeline, session, cache, prompt caching, batch, few-shot, context window, eval(s), CI/CD, pull request (PR), commit, repo, model, LLM, RAG, PII, transcript, endpoint, frontmatter. Dùng chúng trong câu tiếng Việt ("các tool call", "subagent điều phối").
4. **Thuật ngữ khác:** dịch, kèm tiếng Anh trong ngoặc ở lần xuất hiện đầu tiên trong mỗi đơn vị (mỗi phần đề và mỗi đáp án tính riêng). Bảng thuật ngữ để thống nhất:

   | Tiếng Anh | Tiếng Việt |
   |---|---|
   | guardrail | rào chắn an toàn (guardrail) |
   | deterministic | tất định (deterministic) |
   | escalation / escalate | chuyển cấp (escalation) |
   | human-in-the-loop | có con người tham gia (human-in-the-loop) |
   | handoff | bàn giao (handoff) |
   | orchestrator / coordinator | bộ điều phối (orchestrator / coordinator) |
   | stakeholder | bên liên quan (stakeholder) |
   | latency / throughput | độ trễ (latency) / thông lượng (throughput) |
   | retrieval / embedding | truy xuất (retrieval) / vector nhúng (embedding) |
   | chunking / rerank | phân đoạn (chunking) / xếp hạng lại (rerank) |
   | extraction | trích xuất (extraction) |
   | structured output | đầu ra có cấu trúc (structured output) |
   | hallucination / refusal | bịa thông tin (hallucination) / từ chối (refusal) |
   | compliance / audit / audit log | tuân thủ (compliance) / kiểm toán (audit) / nhật ký kiểm toán (audit log) |
   | governance | quản trị (governance) |
   | least privilege / permission | đặc quyền tối thiểu (least privilege) / quyền (permission) |
   | sandbox | môi trường cô lập (sandbox) |
   | rollout | triển khai dần (rollout) |
   | fine-tuning | tinh chỉnh (fine-tuning) |
   | idempotent | lũy đẳng (idempotent) |
   | headless | chế độ không giao diện (headless) |
   | context / memory | ngữ cảnh (context) / bộ nhớ (memory) |
   | rate limit / retry / fallback | giới hạn tần suất (rate limit) / thử lại (retry) / phương án dự phòng (fallback) |
   | root cause / edge case / trade-off | nguyên nhân gốc (root cause) / trường hợp biên (edge case) / đánh đổi (trade-off) |

5. Không đổi `i`; phần đề là `null` thì giữ `null`.

# Bàn giao: chỉnh sửa báo cáo LaTeX CampusBeat

Tệp này ghi bối cảnh phiên làm việc ngày 2026-12-11 để agent khác (Codex) tiếp tục sửa `docs/report/`. Đọc kèm `AGENTS.md` ở gốc repo và `docs/report/README.txt`.

## 1. Môi trường biên dịch

- TeX Live 2026 đã cài tại `D:\texlive\2026` (bin: `D:\texlive\2026\bin\windows`). Cache người dùng ở `D:\texlive\user`. Đã cài: collection-basic, latex, latexrecommended, xetex, fontsrecommended, langother (có `vntex`, `babel-vietnamese`), cùng `latexmk`, `pgf`, `fvextra`, `enumitem`, `xurl`, `needspace`, `anyfontsize`… Thiếu gói thì cài bằng `tlmgr.bat install <gói>`.
- Bộ cài đã thêm bin vào PATH người dùng; shell cũ có thể chưa nhận. Khi đó thêm thủ công:

```powershell
$env:Path = "D:\texlive\2026\bin\windows;$env:Path"
```

- Biên dịch từ `docs/report/` (ghi đè `report.pdf` tại chỗ; tệp trung gian `.aux/.toc/.log…` đã có trong `.gitignore`):

```powershell
latexmk -xelatex -interaction=nonstopmode -halt-on-error report.tex
```

- Bản build hiện tại: 32 trang, không lỗi, không tham chiếu/trích dẫn bị thiếu. Có 2 cảnh báo `Underfull \hbox` cũ ở `c8_traceability` và `c10_constraints`, đã có từ trước, không do phiên này.
- Kiểm tra trang: `pdftotext` mất dấu tiếng Việt vì lớp `hcmut-report.cls` dùng `fontenc` T5, nên chỉ dùng nó để soát cấu trúc/số trang. Muốn xem chữ thì mở PDF bằng trình xem.

## 2. Bản đồ trang → tệp nguồn (bản 32 trang hiện tại)

| Trang | Nội dung | Tệp nguồn |
|---|---|---|
| 1 | Bìa | `hcmut-report.cls` (`\coverpage`) + khai báo trong `report.tex` |
| 2 | Lời cảm ơn | `report.tex` |
| 3 | Tóm tắt | `report.tex` |
| 4 | Mục lục | `report.tex` (`\tableofcontents`, `tocdepth=1`) |
| 5 | 1. Bối cảnh và phạm vi | `chapters/c1_introduce/introduction.tex` |
| 6 | 2. Ứng dụng tương tự | `chapters/c2_relative_work/relative_work.tex` |
| 7–8 | 3. Yêu cầu theo kết quả sử dụng | `chapters/c3_requirement_analysis/requirement_analys.tex` |
| 9–10 | 4. Kiến trúc và tích hợp | `chapters/c4_architecture/architecture.tex` |
| 11–14 | 5. Luồng nghiệp vụ | `chapters/c5_workflows/workflows.tex` |
| 15–22 | 6. Dữ liệu và hợp đồng API | `chapters/c6_data_api/data_api.tex` |
| 23–26 | 7. Giao diện và bàn giao thiết kế | `chapters/c7_uiux/uiux.tex` |
| 27–29 | 8. Kế hoạch kiểm thử và nghiệm thu | `chapters/c9_testing/testing.tex` |
| 30 | 9. Truy vết yêu cầu | `chapters/c8_traceability/traceability.tex` |
| 30 | 10. Điều kiện triển khai | `chapters/c10_constraints/constraints.tex` |
| 31 | 11. Kết luận | `chapters/c11_conclusion/conclusion.tex` |
| 31–32 | Tài liệu tham khảo | `refs/campusbeat.bib` (`unsrt`, natbib dạng số mũ) |

Lưu ý: thư mục `c9_testing` được nạp trước `c8_traceability`, nên số mục trong PDF lệch với tên thư mục.

## 3. Đã sửa trong phiên này (chưa commit)

1. **Bìa** (`hcmut-report.cls`, `report.tex`): giảng viên ghi `TS. Phan Trần Minh Khuê`. Nhãn đổi thành "Giảng viên hướng dẫn:" và "Sinh viên thực hiện:". Bảng bìa chia ba cột: nhãn căn phải, tên, MSSV. Thêm macro tùy chọn `\groupname{...}`: khi đặt trong `report.tex`, bìa hiện thêm dòng "Nhóm: ..." giữa giảng viên và sinh viên; khi chưa đặt thì dòng này ẩn. Đã thử với giá trị mẫu và hiển thị đúng.
2. **Lời cảm ơn** (`report.tex`): trang mới, cảm ơn TS. Phan Trần Minh Khuê (người dùng gọi là "thầy") và Khoa KH&KT Máy tính. Dòng ký "Thành phố Hồ Chí Minh, tháng `\the\month` năm `\the\year`", rồi "Nhóm sinh viên thực hiện".
3. **Tóm tắt** và **Mục lục** tách thành hai trang riêng (`\clearpage`). Nội dung Tóm tắt giữ nguyên.
4. **Mục 2**: tiêu đề "Tham chiếu và ưu tiên" đổi thành "Ứng dụng tương tự". Người dùng xác nhận chỉ đổi tiêu đề: giữ bảng, đoạn văn và tiểu mục "Ưu tiên theo tác động và công sức" trong mục 2. Tiêu đề cột "Tham chiếu" của bảng chưa đổi.
5. **Mục 4.1**: bỏ cụm "theo Chương~1 của CO3043" (câu còn lại: "Thiết kế áp dụng ba tầng."). Bỏ khóa `co3043ch1` khỏi `\citep` cuối đoạn. Khóa này vẫn được trích ở mục 1.1 nên số thứ tự tài liệu tham khảo không đổi.
6. `report.pdf` đã được biên dịch lại theo các thay đổi trên.

## 4. Việc còn mở

- **Số nhóm**: chưa biết. Ảnh mẫu người dùng gửi ghi "Nhóm: 11", nhưng đó là bìa của nhóm khác (tên sinh viên khác). Hỏi người dùng rồi thêm `\groupname{<số>}` cạnh `\advisor{...}` trong `report.tex`. Không tự điền.
- **Mục 1.1** (`introduction.tex`, dòng 4) vẫn còn câu "…dựa trên Chương 1. … dựa trên Chương 2 của CO3043." Người dùng mới chỉ yêu cầu bỏ ở mục 4.1, nên hỏi trước khi bỏ ở đây.
- Trang trước chương đang đánh số Ả Rập liên tục (bìa = 1). Chưa có yêu cầu đổi sang số La Mã.

## 5. Quy ước khi sửa

- Tệp `.tex` trong working copy dùng **CRLF** (`core.autocrlf=true`). Công cụ như `sed -i` sẽ đổi thành LF; sửa xong cần đưa về CRLF.
- Văn phong báo cáo: câu ngắn, khẳng định, dùng "nhóm"; định danh mã/route qua `\code{}` và `\route{}`; trích dẫn bằng `\citep{}`.
- Theo `AGENTS.md`: sửa nguồn LaTeX, biên dịch lại từ `docs/report/`, kiểm tra mục lục, số hình và các trang đã đổi trước khi cập nhật `report.pdf`.
- `git status` còn `.env.example` và `mobile/.env.example` bị sửa từ trước phiên này, không liên quan đến báo cáo. Đừng gộp vào commit của báo cáo nếu chưa hỏi người dùng.
- Tệp bàn giao này chỉ phục vụ chuyển giao; xóa hoặc bỏ khỏi commit khi không cần nữa.

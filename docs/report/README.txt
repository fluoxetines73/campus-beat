CampusBeat — Đặc tả yêu cầu và thiết kế (CO3043)

Bản hiện hành mô tả ứng dụng Android dùng React Native, TypeScript,
Expo và Supabase. Chương 7 ghi kết quả nghiệm thu ngày 11/12/2026.

Tệp chính: report.tex.
Bản PDF hiện hành: report.pdf.
Ảnh UI S01–S14: graphics/ui/.
Tài liệu tham khảo: refs/campusbeat.bib và ../reference/.
Bản báo cáo cũ và nhật ký rà soát: ../archive/.

Cài TeX Live có XeLaTeX, BibTeX và các gói theo report.tex.
Chạy từ thư mục chứa report.tex:

    latexmk -xelatex -interaction=nonstopmode -halt-on-error report.tex

Lệnh tạo report.pdf trong thư mục hiện tại. Kiểm tra các trang đã sửa
và tham chiếu sau khi biên dịch.

Mẫu trình bày dùng hcmut-report.cls và logo trong graphics/hcmut.png.
codespace.sty, chapters/example/ và code/example.py là các ví dụ của mẫu.

Nguồn gốc mẫu LaTeX:
Repository: https://github.com/hoang-himself/hcmut-report
Issues: https://github.com/hoang-himself/hcmut-report/issues
Commit: 350906b86be7adae1c953217029cbe12ad4f6ac5 refactor: update `listings` styles

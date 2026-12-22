(function () {
  window.BKalc = window.BKalc || {};

  // Danh mục đầy đủ 167 mã học phần duy nhất từ 2 CTĐT năm 2026 (HCMUT):
  // 1. Kỹ thuật Cơ điện tử: DH_CQ_CK_NG_7520114_2026 (132 TC)
  // 2. Khoa học Máy tính:   DH_CQ_MT_NG_7480101_2026 (128 TC)
  var MAJORS = [
    { id: "all", label: "Tất cả 2 ngành (167 môn)", short: "Tất cả" },
    { id: "CDT", label: "Kỹ thuật Cơ điện tử (2026 — 132 TC)", short: "CĐT" },
    { id: "KHMT", label: "Khoa học Máy tính (2026 — 128 TC)", short: "KHMT" },
  ];

  var COURSE_GROUPS = [
    { id: "all", label: "Tất cả khối", majors: ["CDT", "KHMT"] },
    { id: "A1", label: "A.1 Toán", majors: ["CDT", "KHMT"] },
    { id: "A2", label: "A.2 Khoa học Tự nhiên", majors: ["CDT", "KHMT"] },
    { id: "B1", label: "B.1 KT – CT – XH – Luật", majors: ["CDT", "KHMT"] },
    { id: "B2", label: "B.2 Nhập môn", majors: ["CDT", "KHMT"] },
    { id: "B3", label: "B.3 Quản lý / Khởi nghiệp (3 TC)", majors: ["CDT", "KHMT"] },
    { id: "B4", label: "B.4 Con người / Kỹ năng nghề nghiệp (3 TC)", majors: ["CDT", "KHMT"] },
    { id: "B5", label: "B.5 Ngoại ngữ (8 TC)", majors: ["CDT", "KHMT"] },
    { id: "B6", label: "B.6 Kỹ năng bổ trợ (0 TC)", majors: ["CDT", "KHMT"] },
    { id: "C1", label: "C.1 Bắt buộc cơ sở ngành", majors: ["CDT", "KHMT"] },
    { id: "D1", label: "D.1.1 Bắt buộc ngành (12 TC)", majors: ["CDT", "KHMT"] },
    { id: "D1_A", label: "D.1.2.1 Tự chọn ngành nhóm A — KHMT (1 TC)", majors: ["KHMT"] },
    { id: "D1_B", label: "D.1.2.2 Tự chọn ngành nhóm B — KHMT (1 TC)", majors: ["KHMT"] },
    { id: "D2_CDT", label: "D.2.1 Chuyên ngành Cơ điện tử (CĐT)", majors: ["CDT"] },
    { id: "D2_ROBOT", label: "D.2.2 Chuyên ngành Robot (CĐT)", majors: ["CDT"] },
    { id: "D2_DATA", label: "D.2.1 Dữ liệu & Dữ liệu lớn (KHMT)", majors: ["KHMT"] },
    { id: "D2_SE", label: "D.2.2 Công nghệ Phần mềm (KHMT)", majors: ["KHMT"] },
    { id: "D2_CS", label: "D.2.3 Khoa học Máy tính (KHMT)", majors: ["KHMT"] },
    { id: "D2_SEC", label: "D.2.4 An ninh hệ thống & mạng (KHMT)", majors: ["KHMT"] },
    { id: "D2_AI", label: "D.2.5 Trí tuệ nhân tạo (KHMT)", majors: ["KHMT"] },
    { id: "F", label: "F. Học phần tốt nghiệp & Thực tập", majors: ["CDT", "KHMT"] },
    { id: "G", label: "G. Giáo dục Quốc phòng (0 TC)", majors: ["CDT", "KHMT"] },
    { id: "H1", label: "H.1 Giáo dục Thể chất HP1 (0 TC)", majors: ["CDT", "KHMT"] },
    { id: "H2", label: "H.2 Giáo dục Thể chất HP2 (0 TC)", majors: ["CDT", "KHMT"] },
    { id: "I", label: "I. Điều kiện tốt nghiệp (0 TC)", majors: ["CDT", "KHMT"] },
  ];

  // Ánh xạ Học kỳ trong Kế hoạch giảng dạy (D.2) sang mã kỳ thực tế khóa 2026
  var PLAN_SEMESTERS = [
    { plan: 1, code: "261", label: "HK1 (kỳ 261)" },
    { plan: 2, code: "262", label: "HK2 (kỳ 262)" },
    { plan: 3, code: "271", label: "HK3 (kỳ 271)" },
    { plan: 4, code: "272", label: "HK4 (kỳ 272)" },
    { plan: 5, code: "281", label: "HK5 (kỳ 281)" },
    { plan: 6, code: "282", label: "HK6 (kỳ 282)" },
    { plan: 7, code: "291", label: "HK7 (kỳ 291)" },
    { plan: 8, code: "292", label: "HK8 (kỳ 292)" },
  ];

  var COURSES = [
    // ===== A.1. Toán =====
    { code: "MT1003", name: "Giải tích 1", credits: 4, groups: ["A1"], majors: ["CDT", "KHMT"], planSem: 1, excludeFromGpa: false, prereq: "" },
    { code: "MT1005", name: "Giải tích 2", credits: 4, groups: ["A1"], majors: ["CDT", "KHMT"], planSem: 2, excludeFromGpa: false, prereq: "KN[MT1003]" },
    { code: "MT1007", name: "Đại số Tuyến tính", credits: 3, groups: ["A1"], majors: ["CDT", "KHMT"], planSem: 2, excludeFromGpa: false, prereq: "" },
    { code: "MT2013", name: "Xác suất và Thống kê", credits: 4, groups: ["A1"], majors: ["CDT", "KHMT"], planSem: 4, excludeFromGpa: false, prereq: "KN[MT1007]" },
    { code: "ME2091", name: "Phương pháp số", credits: 3, groups: ["A1"], majors: ["CDT"], planSem: 3, excludeFromGpa: false, prereq: "" },
    { code: "CO1007", name: "Cấu trúc Rời rạc cho Khoa học Máy tính", credits: 4, groups: ["A1"], majors: ["KHMT"], planSem: 2, excludeFromGpa: false, prereq: "" },
    { code: "CO2011", name: "Mô hình hóa Toán học", credits: 3, groups: ["A1"], majors: ["KHMT"], planSem: 3, excludeFromGpa: false, prereq: "KN[CO1007]" },

    // ===== A.2. Khoa học Tự nhiên =====
    { code: "PH1003", name: "Vật lý 1", credits: 4, groups: ["A2"], majors: ["CDT", "KHMT"], planSem: 1, excludeFromGpa: false, prereq: "" },
    { code: "PH1007", name: "Thí nghiệm Vật lý", credits: 1, groups: ["A2"], majors: ["CDT", "KHMT"], planSem: 2, excludeFromGpa: false, prereq: "" },
    { code: "CH1003", name: "Hóa đại cương", credits: 3, groups: ["A2"], majors: ["CDT", "KHMT"], planSem: 1, planSemByMajor: { CDT: 1, KHMT: 5 }, excludeFromGpa: false, prereq: "" },
    { code: "ME1021", name: "Vật lý điện từ", credits: 4, groups: ["A2"], majors: ["CDT"], planSem: 2, excludeFromGpa: false, prereq: "AND(KN[PH1003], KN[PH1009])" },

    // ===== B.1. Kinh tế - Chính trị - Xã hội - Luật (14 TC) =====
    { code: "SP1073", name: "Pháp luật Đại cương", credits: 3, groups: ["B1"], majors: ["CDT", "KHMT"], planSem: 8, excludeFromGpa: false, prereq: "" },
    { code: "SP1031", name: "Triết học Mác - Lênin", credits: 3, groups: ["B1"], majors: ["CDT", "KHMT"], planSem: 3, excludeFromGpa: false, prereq: "" },
    { code: "SP1033", name: "Kinh tế Chính trị Mác - Lênin", credits: 2, groups: ["B1"], majors: ["CDT", "KHMT"], planSem: 4, excludeFromGpa: false, prereq: "KN[SP1031]" },
    { code: "SP1035", name: "Chủ nghĩa Xã hội Khoa học", credits: 2, groups: ["B1"], majors: ["CDT", "KHMT"], planSem: 5, excludeFromGpa: false, prereq: "" },
    { code: "SP1039", name: "Lịch sử Đảng Cộng sản Việt Nam", credits: 2, groups: ["B1"], majors: ["CDT", "KHMT"], planSem: 7, planSemByMajor: { CDT: 7, KHMT: 6 }, excludeFromGpa: false, prereq: "" },
    { code: "SP1037", name: "Tư tưởng Hồ Chí Minh", credits: 2, groups: ["B1"], majors: ["CDT", "KHMT"], planSem: 8, planSemByMajor: { CDT: 8, KHMT: 6 }, excludeFromGpa: false, prereq: "" },

    // ===== B.2. Nhập môn (3 TC) =====
    { code: "ME1001", name: "Nhập môn Về Kỹ thuật", credits: 3, groups: ["B2"], majors: ["CDT"], planSem: 1, excludeFromGpa: false, prereq: "" },
    { code: "CO1005", name: "Nhập môn Điện toán", credits: 3, groups: ["B2"], majors: ["KHMT"], planSem: 1, excludeFromGpa: false, prereq: "" },

    // ===== B.3.1. Quản lý / Khởi nghiệp nhóm A (chọn 3 TC) =====
    { code: "IM1013", name: "Kinh tế học Đại cương", credits: 3, groups: ["B3"], majors: ["CDT", "KHMT"], planSem: 6, excludeFromGpa: false, prereq: "" },
    { code: "IM3001", name: "Quản trị Kinh doanh cho Kỹ sư", credits: 3, groups: ["B3"], majors: ["CDT", "KHMT"], planSem: 6, excludeFromGpa: false, prereq: "" },
    { code: "IM1027", name: "Kinh tế Kỹ thuật", credits: 3, groups: ["B3"], majors: ["CDT", "KHMT"], planSem: 6, excludeFromGpa: false, prereq: "" },
    { code: "IM1023", name: "Quản lý Sản xuất cho Kỹ sư", credits: 3, groups: ["B3"], majors: ["CDT", "KHMT"], planSem: 6, excludeFromGpa: false, prereq: "" },
    { code: "IM1025", name: "Quản lý Dự án cho Kỹ sư", credits: 3, groups: ["B3"], majors: ["CDT", "KHMT"], planSem: 6, excludeFromGpa: false, prereq: "" },
    { code: "IM1031", name: "Khởi nghiệp và đổi mới sáng tạo", credits: 3, groups: ["B3"], majors: ["CDT", "KHMT"], planSem: 6, excludeFromGpa: false, prereq: "" },
    { code: "ME1019", name: "Quản lý năng suất và chất lượng", credits: 3, groups: ["B3"], majors: ["CDT", "KHMT"], planSem: 6, excludeFromGpa: false, prereq: "" },

    // ===== B.4. Con người & Môi trường / Kỹ năng nghề nghiệp (3 TC) =====
    { code: "ME2019", name: "Môi trường và Con người", credits: 3, groups: ["B4"], majors: ["CDT"], planSem: 8, excludeFromGpa: false, prereq: "" },
    { code: "CO2001", name: "Kỹ năng Chuyên nghiệp cho Kỹ sư", credits: 3, groups: ["B4"], majors: ["KHMT"], planSem: 6, excludeFromGpa: false, prereq: "TQ[CO1005]" },

    // ===== B.5. Ngoại ngữ (8 TC) =====
    { code: "LA1003", name: "Anh văn 1", credits: 2, groups: ["B5"], majors: ["CDT", "KHMT"], planSem: 1, excludeFromGpa: false, prereq: "" },
    { code: "LA1005", name: "Anh văn 2", credits: 2, groups: ["B5"], majors: ["CDT", "KHMT"], planSem: 2, excludeFromGpa: false, prereq: "TQ[LA1003]" },
    { code: "LA1007", name: "Anh văn 3", credits: 2, groups: ["B5"], majors: ["CDT", "KHMT"], planSem: 3, excludeFromGpa: false, prereq: "TQ[LA1005]" },
    { code: "LA1009", name: "Anh văn 4", credits: 2, groups: ["B5"], majors: ["CDT", "KHMT"], planSem: 4, excludeFromGpa: false, prereq: "TQ[LA1007]" },

    // ===== B.6.1. Kỹ năng bổ trợ nhóm A (chọn 1 môn, 0 TC) =====
    { code: "SK1001", name: "Kỹ năng Giao tiếp hiệu quả", credits: 0, groups: ["B6"], majors: ["CDT", "KHMT"], planSem: 3, excludeFromGpa: true, prereq: "" },
    { code: "SK1003", name: "Kỹ năng Quản lý bản thân", credits: 0, groups: ["B6"], majors: ["CDT", "KHMT"], planSem: 3, excludeFromGpa: true, prereq: "" },
    { code: "SK2001", name: "Kỹ năng Tư duy khoa học", credits: 0, groups: ["B6"], majors: ["CDT", "KHMT"], planSem: 3, excludeFromGpa: true, prereq: "" },
    { code: "SK2003", name: "Kỹ năng Tư duy toàn cầu - đổi mới", credits: 0, groups: ["B6"], majors: ["CDT", "KHMT"], planSem: 3, excludeFromGpa: true, prereq: "" },
    { code: "SK3001", name: "Kỹ năng Viết đề án, báo cáo", credits: 0, groups: ["B6"], majors: ["CDT", "KHMT"], planSem: 3, excludeFromGpa: true, prereq: "" },
    { code: "SK3003", name: "Kỹ năng Chinh phục nhà tuyển dụng", credits: 0, groups: ["B6"], majors: ["CDT", "KHMT"], planSem: 3, excludeFromGpa: true, prereq: "" },
    { code: "SK4001", name: "Kỹ năng Quản trị nhận thức", credits: 0, groups: ["B6"], majors: ["CDT", "KHMT"], planSem: 3, excludeFromGpa: true, prereq: "" },
    { code: "SK4003", name: "Kỹ năng Phương pháp tư duy lãnh đạo", credits: 0, groups: ["B6"], majors: ["CDT", "KHMT"], planSem: 3, excludeFromGpa: true, prereq: "" },

    // ===== C.1. Bắt buộc cơ sở ngành — CĐT (30 TC) =====
    { code: "CI2001", name: "Sức bền Vật liệu", credits: 3, groups: ["C1"], majors: ["CDT"], planSem: 4, excludeFromGpa: false, prereq: "" },
    { code: "ME2325", name: "Lập trình ứng dụng", credits: 2, groups: ["C1"], majors: ["CDT"], planSem: 4, excludeFromGpa: false, prereq: "" },
    { code: "ME1013", name: "Thực tập Cơ khí Đại cương 1", credits: 2, groups: ["C1"], majors: ["CDT"], planSem: 3, excludeFromGpa: false, prereq: "" },
    { code: "ME2003", name: "Nguyên lý máy", credits: 3, groups: ["C1"], majors: ["CDT"], planSem: 3, excludeFromGpa: false, prereq: "TQ[AS2071]" },
    { code: "AS1021", name: "Cơ học kỹ thuật", credits: 3, groups: ["C1"], majors: ["CDT"], planSem: 2, excludeFromGpa: false, prereq: "" },
    { code: "ME2179", name: "Hệ truyền động điện", credits: 3, groups: ["C1"], majors: ["CDT"], planSem: 3, excludeFromGpa: false, prereq: "HT[ME1021]" },
    { code: "ME2007", name: "Chi tiết máy", credits: 3, groups: ["C1"], majors: ["CDT"], planSem: 5, excludeFromGpa: false, prereq: "" },
    { code: "ME2009", name: "Kỹ thuật Điều khiển Tự động", credits: 3, groups: ["C1"], majors: ["CDT"], planSem: 4, excludeFromGpa: false, prereq: "SHT[ME2179]" },
    { code: "ME2087", name: "Thực tập Cơ khí Đại cương 2", credits: 2, groups: ["C1"], majors: ["CDT"], planSem: 5, excludeFromGpa: false, prereq: "" },
    { code: "ME2021", name: "Vẽ cơ khí", credits: 3, groups: ["C1"], majors: ["CDT"], planSem: 5, excludeFromGpa: false, prereq: "" },
    { code: "ME2337", name: "Thực hành Vẽ Cơ khí", credits: 1, groups: ["C1"], majors: ["CDT"], planSem: 5, excludeFromGpa: false, prereq: "" },
    { code: "ME2115", name: "Thực tập Kỹ thuật", credits: 2, groups: ["C1"], majors: ["CDT"], planSem: 4, excludeFromGpa: false, prereq: "SHT[ME1013]" },

    // ===== C.1. Bắt buộc cơ sở ngành — KHMT (21 TC) =====
    { code: "CO1023", name: "Hệ thống số", credits: 3, groups: ["C1"], majors: ["KHMT"], planSem: 1, excludeFromGpa: false, prereq: "" },
    { code: "CO1027", name: "Kỹ thuật Lập trình", credits: 3, groups: ["C1"], majors: ["KHMT"], planSem: 2, excludeFromGpa: false, prereq: "" },
    { code: "CO2003", name: "Cấu trúc Dữ liệu và Giải Thuật", credits: 4, groups: ["C1"], majors: ["KHMT"], planSem: 3, excludeFromGpa: false, prereq: "AND(KN[CO1007], KN[CO1027])" },
    { code: "CO2007", name: "Kiến trúc Máy tính", credits: 4, groups: ["C1"], majors: ["KHMT"], planSem: 3, excludeFromGpa: false, prereq: "KN[CO1005]" },
    { code: "CO2013", name: "Hệ cơ sở Dữ liệu", credits: 4, groups: ["C1"], majors: ["KHMT"], planSem: 5, excludeFromGpa: false, prereq: "" },
    { code: "CO2039", name: "Lập trình Nâng cao", credits: 3, groups: ["C1"], majors: ["KHMT"], planSem: 4, excludeFromGpa: false, prereq: "" },

    // ===== D.1.1. Bắt buộc ngành — CĐT (12 TC) =====
    { code: "ME3139", name: "Đồ án Thiết kế", credits: 2, groups: ["D1"], majors: ["CDT"], planSem: 6, excludeFromGpa: false, prereq: "AND(SHT[ME2021], SHT[ME2007])" },
    { code: "ME3005", name: "Thiết kế Hệ thống Cơ điện tử", credits: 3, groups: ["D1"], majors: ["CDT"], planSem: 6, excludeFromGpa: false, prereq: "AND(SHT[ME3007], SHT[ME3011])" },
    { code: "ME3007", name: "Vi điều khiển", credits: 3, groups: ["D1"], majors: ["CDT"], planSem: 6, excludeFromGpa: false, prereq: "AND(HT[ME2009], SHT[ME2179])" },
    { code: "ME3011", name: "Động lực học và Điều khiển", credits: 3, groups: ["D1"], majors: ["CDT"], planSem: 5, excludeFromGpa: false, prereq: "HT[ME2009]" },
    { code: "ME3831", name: "Thực hành Kỹ thuật Thiết kế", credits: 1, groups: ["D1"], majors: ["CDT"], planSem: 5, excludeFromGpa: false, prereq: "SHT[ME2327]" },

    // ===== D.1.1. Bắt buộc ngành — KHMT (12 TC) =====
    { code: "CO2017", name: "Hệ điều hành", credits: 3, groups: ["D1"], majors: ["KHMT"], planSem: 4, excludeFromGpa: false, prereq: "" },
    { code: "CO3001", name: "Công nghệ Phần mềm", credits: 3, groups: ["D1"], majors: ["KHMT"], planSem: 5, excludeFromGpa: false, prereq: "KN[CO1027]" },
    { code: "CO3019", name: "Nguyên lý ngôn ngữ lập trình", credits: 3, groups: ["D1"], majors: ["KHMT"], planSem: 6, excludeFromGpa: false, prereq: "" },
    { code: "CO3093", name: "Mạng máy tính", credits: 3, groups: ["D1"], majors: ["KHMT"], planSem: 5, excludeFromGpa: false, prereq: "" },

    // ===== D.1.2.1. Tự chọn ngành nhóm A — KHMT (1 TC, HK5) =====
    { code: "CO3101", name: "Đồ án Tổng hợp - Hướng Trí tuệ Nhân tạo", credits: 1, groups: ["D1_A"], majors: ["KHMT"], planSem: 5, excludeFromGpa: false, prereq: "" },
    { code: "CO3103", name: "Đồ án Tổng hợp - Hướng Công nghệ Phần mềm", credits: 1, groups: ["D1_A"], majors: ["KHMT"], planSem: 5, excludeFromGpa: false, prereq: "" },
    { code: "CO3105", name: "Đồ án Tổng hợp - Hướng Hệ thống Thông tin", credits: 1, groups: ["D1_A"], majors: ["KHMT"], planSem: 5, excludeFromGpa: false, prereq: "" },
    { code: "CO3127", name: "Đồ án Tổng hợp - Hướng Kỹ thuật Dữ liệu", credits: 1, groups: ["D1_A"], majors: ["KHMT"], planSem: 5, excludeFromGpa: false, prereq: "" },
    { code: "CO3119", name: "Đồ án Mạng máy tính", credits: 1, groups: ["D1_A"], majors: ["KHMT"], planSem: 5, excludeFromGpa: false, prereq: "" },

    // ===== D.1.2.2. Tự chọn ngành nhóm B — KHMT (1 TC, HK6) =====
    { code: "CO3107", name: "Thực tập Đồ án môn học Đa ngành - Hướng Trí tuệ Nhân tạo", credits: 1, groups: ["D1_B"], majors: ["KHMT"], planSem: 6, excludeFromGpa: false, prereq: "" },
    { code: "CO3109", name: "Thực tập Đồ án môn học Đa ngành - Hướng Công nghệ Phần mềm", credits: 1, groups: ["D1_B"], majors: ["KHMT"], planSem: 6, excludeFromGpa: false, prereq: "" },
    { code: "CO3111", name: "Thực tập Đồ án môn học Đa ngành - Hướng Hệ thống Thông tin", credits: 1, groups: ["D1_B"], majors: ["KHMT"], planSem: 6, excludeFromGpa: false, prereq: "" },

    // ===== D.2. Chuyên ngành CĐT & Robot =====
    { code: "ME3013", name: "Hệ thống PLC", credits: 3, groups: ["D2_CDT", "D2_ROBOT"], majors: ["CDT"], planSem: 7, excludeFromGpa: false, prereq: "AND(HT[ME2009], SHT[ME2179])", note: "Bắt buộc CĐT / Tự chọn Robot" },
    { code: "ME3015", name: "Kỹ thuật Robot", credits: 3, groups: ["D2_CDT", "D2_ROBOT"], majors: ["CDT"], planSem: 7, excludeFromGpa: false, prereq: "SHT[ME2009]", note: "Tự chọn CĐT / Bắt buộc Robot" },
    { code: "ME3839", name: "Đồ án Chuyên ngành Cơ điện tử 1", credits: 2, groups: ["D2_ROBOT"], majors: ["CDT"], planSem: 6, excludeFromGpa: false, prereq: "", note: "Bắt buộc Robot" },
    { code: "ME3841", name: "Đồ án Chuyên ngành Cơ điện tử 2", credits: 2, groups: ["D2_ROBOT"], majors: ["CDT"], planSem: 7, excludeFromGpa: false, prereq: "", note: "Bắt buộc Robot" },
    { code: "ME3351", name: "Kỹ thuật thủy lực và khí nén", credits: 4, groups: ["D2_CDT", "D2_ROBOT"], majors: ["CDT"], planSem: 7, excludeFromGpa: false, prereq: "" },
    { code: "ME3003", name: "Dung sai và Kỹ thuật đo", credits: 3, groups: ["D2_CDT", "D2_ROBOT"], majors: ["CDT"], planSem: 7, excludeFromGpa: false, prereq: "" },
    { code: "ME2131", name: "Vật liệu cơ khí và công nghệ kim loại", credits: 3, groups: ["D2_CDT", "D2_ROBOT"], majors: ["CDT"], planSem: 7, excludeFromGpa: false, prereq: "AND(KN[PH1009], KN[ME1021])" },
    { code: "ME3187", name: "Robot di động", credits: 3, groups: ["D2_CDT", "D2_ROBOT"], majors: ["CDT"], planSem: 7, excludeFromGpa: false, prereq: "SHT[ME3011]" },
    { code: "ME4137", name: "Động lực học và Điều khiển các Hệ thống Robot", credits: 3, groups: ["D2_CDT", "D2_ROBOT"], majors: ["CDT"], planSem: 7, excludeFromGpa: false, prereq: "" },
    { code: "ME4201", name: "Nhập môn Thị giác Máy tính", credits: 3, groups: ["D2_CDT"], majors: ["CDT"], planSem: 7, excludeFromGpa: false, prereq: "AND(KN[CO1003], KN[EE2009])" },
    { code: "ME4203", name: "Nhập môn Điều khiển Hiện đại", credits: 3, groups: ["D2_CDT", "D2_ROBOT"], majors: ["CDT"], planSem: 7, excludeFromGpa: false, prereq: "HT[ME3011]" },
    { code: "ME4205", name: "Tự động hóa Sản xuất", credits: 3, groups: ["D2_CDT", "D2_ROBOT"], majors: ["CDT"], planSem: 7, excludeFromGpa: false, prereq: "HT[ME2009]" },
    { code: "ME4207", name: "Hệ thống Điều khiển mờ", credits: 3, groups: ["D2_CDT", "D2_ROBOT"], majors: ["CDT"], planSem: 7, excludeFromGpa: false, prereq: "AND(HT[ME2009], SHT[ME3011])" },
    { code: "ME4211", name: "Hệ thống Thời gian thực", credits: 3, groups: ["D2_CDT", "D2_ROBOT"], majors: ["CDT"], planSem: 7, excludeFromGpa: false, prereq: "" },
    { code: "ME4215", name: "Nhập môn Điều khiển Quá trình Công nghiệp", credits: 3, groups: ["D2_CDT", "D2_ROBOT"], majors: ["CDT"], planSem: 7, excludeFromGpa: false, prereq: "HT[ME2009]" },
    { code: "ME3181", name: "Trí tuệ Nhân tạo Ứng dụng", credits: 3, groups: ["D2_CDT", "D2_ROBOT"], majors: ["CDT"], planSem: 7, excludeFromGpa: false, prereq: "" },
    { code: "ME3805", name: "Mô phỏng hệ thống robot", credits: 3, groups: ["D2_CDT", "D2_ROBOT"], majors: ["CDT"], planSem: 7, excludeFromGpa: false, prereq: "" },
    { code: "ME3009", name: "Các Quá trình Chế tạo", credits: 3, groups: ["D2_CDT", "D2_ROBOT"], majors: ["CDT"], planSem: 7, excludeFromGpa: false, prereq: "" },
    { code: "ME4217", name: "Điều khiển Các hệ thống Servo", credits: 3, groups: ["D2_CDT", "D2_ROBOT"], majors: ["CDT"], planSem: 7, excludeFromGpa: false, prereq: "" },
    { code: "ME4729", name: "Ứng dụng thị giác máy tính trong robot", credits: 3, groups: ["D2_ROBOT"], majors: ["CDT"], planSem: 7, excludeFromGpa: false, prereq: "" },

    // ===== D.2. Chuyên ngành KHMT (36 học phần tự chọn, đều 3 TC) =====
    { code: "CO3021", name: "Hệ Quản trị Cơ sở Dữ Liệu", credits: 3, groups: ["D2_DATA", "D2_CS"], majors: ["KHMT"], planSem: 4, excludeFromGpa: false, prereq: "KN[CO2013]", note: "Tự chọn CN: HK4/HK6/HK8" },
    { code: "CO3027", name: "Thương mại Điện tử", credits: 3, groups: ["D2_DATA", "D2_CS"], majors: ["KHMT"], planSem: 4, excludeFromGpa: false, prereq: "", note: "Tự chọn CN: HK4/HK6/HK8" },
    { code: "CO3029", name: "Khai phá Dữ liệu", credits: 3, groups: ["D2_DATA", "D2_CS", "D2_AI"], majors: ["KHMT"], planSem: 4, excludeFromGpa: false, prereq: "", note: "Tự chọn CN: HK4/HK6/HK8" },
    { code: "CO3033", name: "Bảo mật Hệ thống Thông tin", credits: 3, groups: ["D2_DATA", "D2_CS", "D2_SEC"], majors: ["KHMT"], planSem: 4, excludeFromGpa: false, prereq: "KN[CO2013]", note: "Tự chọn CN: HK4/HK6/HK8" },
    { code: "CO3115", name: "Phân tích và Thiết kế Hệ thống", credits: 3, groups: ["D2_DATA", "D2_CS"], majors: ["KHMT"], planSem: 4, excludeFromGpa: false, prereq: "", note: "Tự chọn CN: HK4/HK6/HK8" },
    { code: "CO4031", name: "Kho dữ liệu và hệ hỗ trợ quyết định", credits: 3, groups: ["D2_DATA", "D2_CS"], majors: ["KHMT"], planSem: 4, excludeFromGpa: false, prereq: "KN[CO2013]", note: "Tự chọn CN: HK4/HK6/HK8" },
    { code: "CO4033", name: "Phân tích dữ liệu lớn và trí tuệ kinh doanh", credits: 3, groups: ["D2_DATA", "D2_CS"], majors: ["KHMT"], planSem: 4, excludeFromGpa: false, prereq: "", note: "Tự chọn CN: HK4/HK6/HK8" },
    { code: "CO4035", name: "Hệ hoạch Định tài Nguyên tổ chức", credits: 3, groups: ["D2_DATA", "D2_CS"], majors: ["KHMT"], planSem: 4, excludeFromGpa: false, prereq: "KN[CO2013]", note: "Tự chọn CN: HK4/HK6/HK8" },
    { code: "CO4037", name: "Hệ thống thông tin quản lý", credits: 3, groups: ["D2_DATA", "D2_CS"], majors: ["KHMT"], planSem: 4, excludeFromGpa: false, prereq: "", note: "Tự chọn CN: HK4/HK6/HK8" },
    { code: "CO4039", name: "Bảo mật sinh trắc", credits: 3, groups: ["D2_DATA", "D2_CS", "D2_SEC"], majors: ["KHMT"], planSem: 4, excludeFromGpa: false, prereq: "", note: "Tự chọn CN: HK4/HK6/HK8" },
    { code: "CO3139", name: "Chuyển đổi số", credits: 3, groups: ["D2_DATA", "D2_CS"], majors: ["KHMT"], planSem: 4, excludeFromGpa: false, prereq: "", note: "Tự chọn CN: HK4/HK6/HK8" },
    { code: "CO3137", name: "Dữ liệu lớn", credits: 3, groups: ["D2_DATA", "D2_CS", "D2_SEC"], majors: ["KHMT"], planSem: 4, excludeFromGpa: false, prereq: "AND(KN[CO2017], KN[TR1009])", note: "Tự chọn CN: HK4/HK6/HK8" },
    { code: "CO3011", name: "Quản lý Dự án Phần mềm", credits: 3, groups: ["D2_SE", "D2_CS"], majors: ["KHMT"], planSem: 4, excludeFromGpa: false, prereq: "", note: "Tự chọn CN: HK4/HK6/HK8" },
    { code: "CO3129", name: "Bảo mật Phần mềm", credits: 3, groups: ["D2_SE", "D2_CS"], majors: ["KHMT"], planSem: 4, excludeFromGpa: false, prereq: "", note: "Tự chọn CN: HK4/HK6/HK8" },
    { code: "CO3131", name: "Công nghệ Phần mềm thế hệ mới", credits: 3, groups: ["D2_SE", "D2_CS"], majors: ["KHMT"], planSem: 4, excludeFromGpa: false, prereq: "", note: "Tự chọn CN: HK4/HK6/HK8" },
    { code: "CO3015", name: "Kiểm tra Phần mềm", credits: 3, groups: ["D2_SE", "D2_CS"], majors: ["KHMT"], planSem: 4, excludeFromGpa: false, prereq: "AND(KN[CO3001], TQ[CO1027])", note: "Tự chọn CN: HK4/HK6/HK8" },
    { code: "CO3017", name: "Kiến trúc Phần mềm", credits: 3, groups: ["D2_SE", "D2_CS"], majors: ["KHMT"], planSem: 4, excludeFromGpa: false, prereq: "", note: "Tự chọn CN: HK4/HK6/HK8" },
    { code: "CO3065", name: "Công nghệ Phần mềm Nâng cao", credits: 3, groups: ["D2_SE", "D2_CS"], majors: ["KHMT"], planSem: 4, excludeFromGpa: false, prereq: "", note: "Tự chọn CN: HK4/HK6/HK8" },
    { code: "CO3041", name: "Hệ thống Thông minh", credits: 3, groups: ["D2_SE", "D2_CS", "D2_AI"], majors: ["KHMT"], planSem: 4, excludeFromGpa: false, prereq: "TQ[CO3001]", note: "Tự chọn CN: HK4/HK6/HK8" },
    { code: "CO3049", name: "Lập trình Web", credits: 3, groups: ["D2_SE", "D2_CS", "D2_SEC"], majors: ["KHMT"], planSem: 4, excludeFromGpa: false, prereq: "", note: "Tự chọn CN: HK4/HK6/HK8" },
    { code: "CO3135", name: "Lập trình cho Trí tuệ nhân tạo và Khoa học dữ liệu", credits: 3, groups: ["D2_SE", "D2_CS", "D2_AI"], majors: ["KHMT"], planSem: 4, excludeFromGpa: false, prereq: "AND(TQ[CO2003], TQ[CO1027])", note: "Tự chọn CN: HK4/HK6/HK8" },
    { code: "CO3089", name: "Những Chủ đề Nâng cao trong Khoa học Máy tính", credits: 3, groups: ["D2_CS"], majors: ["KHMT"], planSem: 4, excludeFromGpa: false, prereq: "", note: "Tự chọn CN: HK4/HK6/HK8" },
    { code: "CO3151", name: "Quản trị mạng", credits: 3, groups: ["D2_CS", "D2_SEC"], majors: ["KHMT"], planSem: 4, excludeFromGpa: false, prereq: "", note: "Tự chọn CN: HK4/HK6/HK8" },
    { code: "CO3051", name: "Hệ thống thiết bị di động", credits: 3, groups: ["D2_CS", "D2_SEC"], majors: ["KHMT"], planSem: 4, excludeFromGpa: false, prereq: "", note: "Tự chọn CN: HK4/HK6/HK8" },
    { code: "CO3069", name: "Mật mã và An ninh mạng", credits: 3, groups: ["D2_CS", "D2_SEC"], majors: ["KHMT"], planSem: 4, excludeFromGpa: false, prereq: "", note: "Tự chọn CN: HK4/HK6/HK8" },
    { code: "CO3153", name: "Đánh giá an toàn mạng máy tính", credits: 3, groups: ["D2_CS", "D2_SEC"], majors: ["KHMT"], planSem: 4, excludeFromGpa: false, prereq: "", note: "Tự chọn CN: HK4/HK6/HK8" },
    { code: "CO3061", name: "Nhập môn Trí tuệ Nhân tạo", credits: 3, groups: ["D2_CS", "D2_AI"], majors: ["KHMT"], planSem: 4, excludeFromGpa: false, prereq: "", note: "Tự chọn CN: HK4/HK6/HK8" },
    { code: "CO3117", name: "Học máy", credits: 3, groups: ["D2_CS", "D2_SEC", "D2_AI"], majors: ["KHMT"], planSem: 4, excludeFromGpa: false, prereq: "", note: "Tự chọn CN: HK4/HK6/HK8" },
    { code: "CO3133", name: "Học sâu và Ứng dụng", credits: 3, groups: ["D2_CS", "D2_AI"], majors: ["KHMT"], planSem: 4, excludeFromGpa: false, prereq: "KN[CO3061]", note: "Tự chọn CN: HK4/HK6/HK8" },
    { code: "CO3085", name: "Xử lý Ngôn ngữ Tự nhiên", credits: 3, groups: ["D2_CS", "D2_AI"], majors: ["KHMT"], planSem: 4, excludeFromGpa: false, prereq: "", note: "Tự chọn CN: HK4/HK6/HK8" },
    { code: "CO3057", name: "Xử lý ảnh số và thị giác máy tính", credits: 3, groups: ["D2_CS", "D2_AI"], majors: ["KHMT"], planSem: 4, excludeFromGpa: false, prereq: "", note: "Tự chọn CN: HK4/HK6/HK8" },
    { code: "CO3045", name: "Lập trình Game", credits: 3, groups: ["D2_CS", "D2_AI"], majors: ["KHMT"], planSem: 4, excludeFromGpa: false, prereq: "", note: "Tự chọn CN: HK4/HK6/HK8" },
    { code: "CO3059", name: "Đồ họa Máy tính", credits: 3, groups: ["D2_CS", "D2_AI"], majors: ["KHMT"], planSem: 4, excludeFromGpa: false, prereq: "", note: "Tự chọn CN: HK4/HK6/HK8" },
    { code: "CO3067", name: "Tính toán Song song", credits: 3, groups: ["D2_CS", "D2_SEC"], majors: ["KHMT"], planSem: 4, excludeFromGpa: false, prereq: "", note: "Tự chọn CN: HK4/HK6/HK8" },
    { code: "CO3037", name: "Phát triển Ứng dụng Internet of Things", credits: 3, groups: ["D2_CS", "D2_AI"], majors: ["KHMT"], planSem: 4, excludeFromGpa: false, prereq: "", note: "Tự chọn CN: HK4/HK6/HK8" },
    { code: "CO3043", name: "Phát triển Ứng dụng trên Thiết bị Di động", credits: 3, groups: ["D2_CS", "D2_AI"], majors: ["KHMT"], planSem: 4, excludeFromGpa: false, prereq: "", note: "Tự chọn CN: HK4/HK6/HK8" },

    // ===== F. Học phần tốt nghiệp =====
    { code: "ME4359", name: "Đồ án tốt nghiệp", credits: 6, groups: ["F"], majors: ["CDT"], planSem: 8, excludeFromGpa: false, prereq: "" },
    { code: "ME3843", name: "Thực tập ngoài trường", credits: 4, groups: ["F"], majors: ["CDT"], planSem: 6, excludeFromGpa: false, prereq: "" },
    { code: "CO4359", name: "Học kỳ thực tập doanh nghiệp", credits: 11, groups: ["F"], majors: ["KHMT"], planSem: 7, excludeFromGpa: false, prereq: "" },
    { code: "CO4029", name: "Đồ án Chuyên ngành", credits: 2, groups: ["F"], majors: ["KHMT"], planSem: 7, excludeFromGpa: false, prereq: "" },
    { code: "CO4337", name: "Đồ án Tốt nghiệp (Khoa học Máy tính)", credits: 4, groups: ["F"], majors: ["KHMT"], planSem: 8, excludeFromGpa: false, prereq: "AND(TQ[CO4029], TQ[CO4359])" },

    // ===== G. Giáo dục quốc phòng (0 TC) =====
    { code: "MI1003", name: "Giáo dục Quốc phòng", credits: 0, groups: ["G"], majors: ["CDT", "KHMT"], planSem: 2, excludeFromGpa: true, prereq: "" },

    // ===== H.1. Giáo dục thể chất học phần 1 (chọn 1 môn, 0 TC) =====
    { code: "PE1009", name: "Bóng đá (Học phần 1)", credits: 0, groups: ["H1"], majors: ["CDT", "KHMT"], planSem: 1, excludeFromGpa: true, prereq: "" },
    { code: "PE1011", name: "Bóng chuyền (Học phần 1)", credits: 0, groups: ["H1"], majors: ["CDT", "KHMT"], planSem: 1, excludeFromGpa: true, prereq: "" },
    { code: "PE1013", name: "Bóng bàn (Học phần 1)", credits: 0, groups: ["H1"], majors: ["CDT", "KHMT"], planSem: 1, excludeFromGpa: true, prereq: "" },
    { code: "PE1015", name: "Bóng rổ (Học phần 1)", credits: 0, groups: ["H1"], majors: ["CDT", "KHMT"], planSem: 1, excludeFromGpa: true, prereq: "" },
    { code: "PE1017", name: "Cầu lông (Học phần 1)", credits: 0, groups: ["H1"], majors: ["CDT", "KHMT"], planSem: 1, excludeFromGpa: true, prereq: "" },
    { code: "PE1019", name: "Bơi (Học phần 1)", credits: 0, groups: ["H1"], majors: ["CDT", "KHMT"], planSem: 1, excludeFromGpa: true, prereq: "" },
    { code: "PE1021", name: "Aerobic (Học phần 1)", credits: 0, groups: ["H1"], majors: ["CDT", "KHMT"], planSem: 1, excludeFromGpa: true, prereq: "" },
    { code: "PE1023", name: "Võ (Vovinam, Karate, Taewondo) (Học phần 1)", credits: 0, groups: ["H1"], majors: ["CDT", "KHMT"], planSem: 1, excludeFromGpa: true, prereq: "" },
    { code: "PE1025", name: "Điền kinh (Học phần 1)", credits: 0, groups: ["H1"], majors: ["CDT", "KHMT"], planSem: 1, excludeFromGpa: true, prereq: "" },
    { code: "PE1027", name: "Quần vợt (Học phần 1)", credits: 0, groups: ["H1"], majors: ["CDT", "KHMT"], planSem: 1, excludeFromGpa: true, prereq: "" },
    { code: "PE1053", name: "Cờ vua (Học phần 1)", credits: 0, groups: ["H1"], majors: ["CDT", "KHMT"], planSem: 1, excludeFromGpa: true, prereq: "" },
    { code: "PE1057", name: "Bowling (Học phần 1)", credits: 0, groups: ["H1"], majors: ["CDT", "KHMT"], planSem: 1, excludeFromGpa: true, prereq: "" },
    { code: "PE1061", name: "Pickleball (Học phần 1)", credits: 0, groups: ["H1"], majors: ["CDT", "KHMT"], planSem: 1, excludeFromGpa: true, prereq: "" },
    { code: "PE1001", name: "Giáo dục thể chất (Học phần 1)", credits: 0, groups: ["H1"], majors: ["CDT", "KHMT"], planSem: 1, excludeFromGpa: true, prereq: "" },

    // ===== H.2. Giáo dục thể chất học phần 2 (chọn 1 môn, 0 TC) =====
    { code: "PE1033", name: "Bóng đá (Học phần 2)", credits: 0, groups: ["H2"], majors: ["CDT", "KHMT"], planSem: 2, excludeFromGpa: true, prereq: "" },
    { code: "PE1035", name: "Bóng chuyền (Học phần 2)", credits: 0, groups: ["H2"], majors: ["CDT", "KHMT"], planSem: 2, excludeFromGpa: true, prereq: "" },
    { code: "PE1037", name: "Bóng bàn (Học phần 2)", credits: 0, groups: ["H2"], majors: ["CDT", "KHMT"], planSem: 2, excludeFromGpa: true, prereq: "" },
    { code: "PE1039", name: "Bóng rổ (Học phần 2)", credits: 0, groups: ["H2"], majors: ["CDT", "KHMT"], planSem: 2, excludeFromGpa: true, prereq: "" },
    { code: "PE1041", name: "Cầu lông (Học phần 2)", credits: 0, groups: ["H2"], majors: ["CDT", "KHMT"], planSem: 2, excludeFromGpa: true, prereq: "" },
    { code: "PE1043", name: "Bơi (Học phần 2)", credits: 0, groups: ["H2"], majors: ["CDT", "KHMT"], planSem: 2, excludeFromGpa: true, prereq: "" },
    { code: "PE1045", name: "Aerobic (Học phần 2)", credits: 0, groups: ["H2"], majors: ["CDT", "KHMT"], planSem: 2, excludeFromGpa: true, prereq: "" },
    { code: "PE1047", name: "Võ (Vovinam, Karate, Taewondo) (Học phần 2)", credits: 0, groups: ["H2"], majors: ["CDT", "KHMT"], planSem: 2, excludeFromGpa: true, prereq: "" },
    { code: "PE1049", name: "Điền kinh (Học phần 2)", credits: 0, groups: ["H2"], majors: ["CDT", "KHMT"], planSem: 2, excludeFromGpa: true, prereq: "" },
    { code: "PE1051", name: "Quần vợt (Học phần 2)", credits: 0, groups: ["H2"], majors: ["CDT", "KHMT"], planSem: 2, excludeFromGpa: true, prereq: "" },
    { code: "PE1055", name: "Cờ vua (Học phần 2)", credits: 0, groups: ["H2"], majors: ["CDT", "KHMT"], planSem: 2, excludeFromGpa: true, prereq: "" },
    { code: "PE1059", name: "Bowling (Học phần 2)", credits: 0, groups: ["H2"], majors: ["CDT", "KHMT"], planSem: 2, excludeFromGpa: true, prereq: "" },
    { code: "PE1063", name: "Pickleball (Học phần 2)", credits: 0, groups: ["H2"], majors: ["CDT", "KHMT"], planSem: 2, excludeFromGpa: true, prereq: "" },
    { code: "PE1002", name: "Giáo dục thể chất (Học phần 2)", credits: 0, groups: ["H2"], majors: ["CDT", "KHMT"], planSem: 2, excludeFromGpa: true, prereq: "" },

    // ===== I. Điều kiện tốt nghiệp (0 TC) =====
    { code: "SA4001", name: "Hoạt động sinh viên", credits: 0, groups: ["I"], majors: ["CDT", "KHMT"], planSem: null, excludeFromGpa: true, prereq: "" },
    { code: "ENG_GC_600", name: "Điều kiện tiếng Anh tốt nghiệp ĐH tiêu chuẩn, VLVH", credits: 0, groups: ["I"], majors: ["CDT", "KHMT"], planSem: null, excludeFromGpa: true, prereq: "" },
  ];

  function normalizeText(str) {
    return String(str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .trim();
  }

  function getPlanSemForMajor(course, majorId) {
    if (!course) return null;
    if (majorId && majorId !== "all" && course.planSemByMajor && course.planSemByMajor[majorId] !== undefined) {
      return course.planSemByMajor[majorId];
    }
    return course.planSem;
  }

  function getMajorBadgeText(course) {
    if (!course || !Array.isArray(course.majors)) return "";
    if (course.majors.length >= 2) return "Chung";
    return course.majors[0] === "CDT" ? "CĐT" : course.majors[0] === "KHMT" ? "KHMT" : course.majors[0];
  }

  function getGroupsForMajor(majorId) {
    if (!majorId || majorId === "all") return COURSE_GROUPS;
    return COURSE_GROUPS.filter(function (g) {
      return g.id === "all" || !g.majors || g.majors.indexOf(majorId) !== -1;
    });
  }

  function search(query, groupId, planSem, majorId) {
    var q = normalizeText(query);
    var mId = majorId || "all";
    return COURSES.filter(function (c) {
      if (mId !== "all" && c.majors && c.majors.indexOf(mId) === -1) return false;
      if (groupId && groupId !== "all" && c.groups.indexOf(groupId) === -1) return false;
      if (planSem && Number(planSem) > 0) {
        var effSem = getPlanSemForMajor(c, mId);
        if (effSem !== Number(planSem)) return false;
      }
      if (!q) return true;
      return normalizeText(c.code).indexOf(q) !== -1 || normalizeText(c.name).indexOf(q) !== -1;
    });
  }

  function findByCode(code) {
    if (!code) return null;
    var upper = String(code).trim().toUpperCase();
    for (var i = 0; i < COURSES.length; i++) {
      if (COURSES[i].code.toUpperCase() === upper) return COURSES[i];
    }
    return null;
  }

  function getGroupLabel(groupId) {
    for (var i = 0; i < COURSE_GROUPS.length; i++) {
      if (COURSE_GROUPS[i].id === groupId) return COURSE_GROUPS[i].label;
    }
    return groupId;
  }

  function getPlanSemCode(planSem) {
    for (var i = 0; i < PLAN_SEMESTERS.length; i++) {
      if (PLAN_SEMESTERS[i].plan === Number(planSem)) return PLAN_SEMESTERS[i].code;
    }
    return null;
  }

  window.BKalc.Catalog = {
    MAJORS: MAJORS,
    COURSE_GROUPS: COURSE_GROUPS,
    PLAN_SEMESTERS: PLAN_SEMESTERS,
    COURSES: COURSES,
    normalizeText: normalizeText,
    getPlanSemForMajor: getPlanSemForMajor,
    getMajorBadgeText: getMajorBadgeText,
    getGroupsForMajor: getGroupsForMajor,
    search: search,
    findByCode: findByCode,
    getGroupLabel: getGroupLabel,
    getPlanSemCode: getPlanSemCode,
  };
})();

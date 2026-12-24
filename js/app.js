(function () {
  window.BKalc = window.BKalc || {};

  var G = window.BKalc.Grades;
  var C = window.BKalc.Catalog;
  var S = window.BKalc.Store;
  var SEMESTERS = G.generateSemesters();

  var state = S.load();
  var converterInput = "";
  var selectedConverterLetter = null;
  var toastTimer = null;

  var catalogModalOpen = false;
  var catalogQuery = "";
  var catalogMajor = "all";
  var catalogGroup = "all";
  var catalogPlanSem = "";
  var selectedPrereqHint = "";
  var expandedCourseIds = {};

  function createDefaultComponents() {
    return [
      { id: S.uid("cp"), name: "Bài tập", weight: null, score: null },
      { id: S.uid("cp"), name: "Giữa kỳ", weight: null, score: null },
      { id: S.uid("cp"), name: "Cuối kỳ", weight: null, score: null },
    ];
  }

  function findCourseById(courseId) {
    for (var i = 0; i < state.courses.length; i++) {
      if (state.courses[i].id === courseId) return state.courses[i];
    }
    return null;
  }

  function syncCourseFromComponents(course) {
    if (!course) return;
    if (G.isComponentModeActive(course.components)) {
      var summary = G.computeComponentSummary(course.components, course.targetLetter);
      course.actualScore = summary.isComplete ? summary.finalScore10 : null;
    }
  }

  function escapeHtml(str) {
    return String(str === null || str === undefined ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getSemesterInfo(code) {
    for (var i = 0; i < SEMESTERS.length; i++) {
      if (SEMESTERS[i].code === code) return SEMESTERS[i];
    }
    return SEMESTERS[0];
  }

  function getColor(idx) {
    var palette = G.COURSE_COLORS;
    return palette[Math.abs(Number(idx) || 0) % palette.length];
  }

  function showToast(message) {
    var el = document.getElementById("toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove("show");
    }, 2400);
  }

  function persist(silent) {
    var ok = S.save(state);
    var statusText = document.getElementById("saveStatusText");
    if (statusText) {
      if (ok) {
        var now = new Date();
        var hh = String(now.getHours()).padStart(2, "0");
        var mm = String(now.getMinutes()).padStart(2, "0");
        statusText.textContent = silent ? "Đã lưu trên trình duyệt" : "Đã lưu lúc " + hh + ":" + mm;
      } else {
        statusText.textContent = "Không thể lưu (trình duyệt chặn)";
      }
    }
  }

  function renderTabsHeader() {
    var btns = document.querySelectorAll(".tab-btn");
    for (var i = 0; i < btns.length; i++) {
      var tab = btns[i].getAttribute("data-tab");
      btns[i].classList.toggle("active", tab === state.activeTab);
    }
    var panels = document.querySelectorAll(".tab-panel");
    for (var j = 0; j < panels.length; j++) {
      panels[j].classList.toggle("active", panels[j].id === "tab-" + state.activeTab);
    }
  }

  function renderKpiStrip() {
    var m = G.computeMetrics(state.courses, state.settings);
    var el = document.getElementById("kpiStrip");
    if (!el) return;

    var actual4Text = m.actualGpa4 !== null ? G.formatNumber(m.actualGpa4, 2) : "—";
    var actual10Text = m.actualGpa10 !== null ? G.formatNumber(m.actualGpa10, 2) : "—";
    var proj4Text = m.projGpa4 !== null ? G.formatNumber(m.projGpa4, 2) : "—";
    var proj10Text = m.projGpa10 !== null ? G.formatNumber(m.projGpa10, 2) : "—";

    var deltaHtml = "";
    if (m.delta4 !== null) {
      var d = m.delta4;
      if (d > 0.005) {
        deltaHtml = '<span class="delta-pill up">+' + G.formatNumber(d, 2) + "</span>";
      } else if (d < -0.005) {
        deltaHtml = '<span class="delta-pill down">' + G.formatNumber(d, 2) + "</span>";
      } else {
        deltaHtml = '<span class="delta-pill flat">0.00</span>';
      }
    }

    var totalGrad = Math.max(1, Number(state.settings.totalCredits) || 132);
    var pct = Math.min(100, Math.round((m.passedCreditsAll / totalGrad) * 100));

    var reqText = "—";
    var reqSub = "Nhập môn học để xem điểm cần đạt";
    if (m.goalFromActual.remainingCredits === 0) {
      reqText = "Hoàn tất";
      reqSub = m.goalFromActual.statusLabel;
    } else if (m.goalFromActual.requiredGpa4 !== null) {
      reqText = m.goalFromActual.requiredGpa4 <= 0 ? "≥ 0.00" : G.formatNumber(m.goalFromActual.requiredGpa4, 2);
      reqSub = m.goalFromActual.statusLabel + " (" + m.goalFromActual.remainingCredits + " TC còn lại)";
    }

    el.innerHTML =
      '<div class="kpi-card highlight">' +
        '<span class="kpi-label">GPA Thực tế (Hệ 4)</span>' +
        '<div class="kpi-value-row">' +
          '<span class="kpi-value primary">' + actual4Text + "</span>" +
          '<span class="badge ' + m.actualRank.badgeClass + '">' + escapeHtml(m.actualRank.text) + "</span>" +
        "</div>" +
        '<span class="kpi-sub">Hệ 10: <strong>' + actual10Text + "</strong> · " + m.actualGpaCredits + " TC tính GPA</span>" +
      "</div>" +

      '<div class="kpi-card">' +
        '<span class="kpi-label">GPA Dự kiến (Kèm mục tiêu)</span>' +
        '<div class="kpi-value-row">' +
          '<span class="kpi-value">' + proj4Text + "</span>" +
          deltaHtml +
        "</div>" +
        '<span class="kpi-sub">Hệ 10 ước tính: <strong>' + proj10Text + "</strong> · " + m.projGpaCredits + " TC</span>" +
      "</div>" +

      '<div class="kpi-card">' +
        '<span class="kpi-label">Tiến độ tín chỉ</span>' +
        '<div class="kpi-value-row">' +
          '<span class="kpi-value">' + m.passedCreditsAll + '<span class="kpi-sub" style="font-size:16px"> / ' + totalGrad + "</span></span>" +
          '<span class="kpi-sub">' + pct + "%</span>" +
        "</div>" +
        '<div class="progress-bar"><div class="progress-fill" style="width:' + pct + '%"></div></div>' +
        '<span class="kpi-sub">Chưa tính GPA: ' + m.excludedCredits + " TC · Đang lên kế hoạch: " + m.plannedGpaCredits + " TC</span>" +
      "</div>" +

      '<div class="kpi-card">' +
        '<span class="kpi-label">Mục tiêu GPA: ' + G.formatNumber(state.settings.targetGpa, 2) + "</span>" +
        '<div class="kpi-value-row">' +
          '<span class="kpi-value">' + reqText + "</span>" +
          '<span class="kpi-sub">/ 4.00</span>' +
        "</div>" +
        '<span class="kpi-sub">' + escapeHtml(reqSub) + "</span>" +
      "</div>";
  }

  function buildTargetOptions(selected) {
    var html = '<option value="">— Chưa chọn —</option>';
    for (var i = 0; i < G.TARGET_LETTERS.length; i++) {
      var l = G.TARGET_LETTERS[i];
      var info = G.getGradeByLetter(l);
      html += '<option value="' + l + '"' + (selected === l ? " selected" : "") + ">" +
        l + " (" + G.formatNumber(info.gpa4, 1) + ")</option>";
    }
    return html;
  }

  function buildSemesterOptions(selected) {
    var html = "";
    for (var i = 0; i < SEMESTERS.length; i++) {
      var sm = SEMESTERS[i];
      html += '<option value="' + sm.code + '"' + (selected === sm.code ? " selected" : "") + ">" +
        sm.code + " (" + sm.termLabel + ")</option>";
    }
    return html;
  }

  function renderYearPicker() {
    var html = '<div class="year-grid">';
    for (var y = 1; y <= 6; y++) {
      var yearSems = SEMESTERS.filter(function (s) { return s.yearIndex === y; });
      html += '<div class="year-group">';
      html += '<div class="year-label"><span>Năm ' + y + "</span><span>" + yearSems[0].academicYear + "</span></div>";
      html += '<div class="sem-pills">';
      for (var i = 0; i < yearSems.length; i++) {
        var sm = yearSems[i];
        var st = G.computeSemesterStats(state.courses, sm.code);
        var active = sm.code === state.activeSemester;
        var meta = st.count > 0
          ? (st.actualGpa4 !== null ? G.formatNumber(st.actualGpa4, 2) : st.count + " môn")
          : "Trống";
        html += '<button type="button" class="sem-pill' +
          (active ? " active" : "") +
          (st.count > 0 ? " has-data" : "") +
          '" data-action="select-semester" data-semester="' + sm.code + '" title="' + escapeHtml(sm.fullLabel) + '">' +
          '<span class="sem-pill-code">' + sm.code + "</span>" +
          '<span class="sem-pill-meta">' + meta + "</span>" +
        "</button>";
      }
      html += "</div></div>";
    }
    html += "</div>";
    return html;
  }

  function renderCourseRow(c) {
    var hasActual = c.actualScore !== null && c.actualScore !== undefined;
    var actualInfo = hasActual ? G.convertScore10(c.actualScore) : null;
    var targetInfo = c.targetLetter ? G.getGradeByLetter(c.targetLetter) : null;

    var resultBadge = "";
    if (c.excludeFromGpa) {
      if (actualInfo) {
        resultBadge = '<span class="badge ' + (actualInfo.passed ? "badge-muted" : "badge-f") + '">' +
          (actualInfo.passed ? "Đạt" : "Không đạt") + " · Không tính GPA</span>";
      } else {
        resultBadge = '<span class="badge badge-muted">Không tính GPA</span>';
      }
    } else if (actualInfo) {
      resultBadge = '<span class="badge ' + actualInfo.badgeClass + '">' +
        actualInfo.letter + " · " + G.formatNumber(actualInfo.gpa4, 1) +
        " (" + actualInfo.label + ")</span>";
    } else if (targetInfo) {
      resultBadge = '<span class="badge badge-outline">Dự kiến: ' + targetInfo.letter +
        " (" + G.formatNumber(targetInfo.gpa4, 1) + ")</span>";
    } else {
      resultBadge = '<span class="badge badge-outline">Chưa có điểm</span>';
    }

    var col = getColor(c.colorIndex);
    var actualVal = hasActual ? String(c.actualScore) : "";
    var isExpanded = Boolean(expandedCourseIds[c.id]);
    var compList = Array.isArray(c.components) ? c.components : [];
    var compActive = G.isComponentModeActive(compList);
    var compSummary = compActive || isExpanded ? G.computeComponentSummary(compList, c.targetLetter) : null;

    var actualCellHtml = "";
    if (compActive && compSummary) {
      var lockHint = compSummary.isOverWeight
        ? "Lỗi: >100%"
        : compSummary.isComplete
          ? "Tự tính (100%)"
          : "Thành phần (" + compSummary.scoredWeight + "%/100%)";
      var lockedVal = compSummary.isComplete ? G.formatNumber(compSummary.finalScore10, 1) : "";
      actualCellHtml =
        '<div class="score-cell-wrap">' +
          '<input type="text" class="input input-sm input-locked" value="' + escapeHtml(lockedVal) + '" placeholder="—" readonly title="Điểm đang được tự tính từ các cột thành phần">' +
          '<span class="score-lock-hint' + (compSummary.isOverWeight ? " warn" : "") + '">' + escapeHtml(lockHint) + "</span>" +
        "</div>";
    } else {
      actualCellHtml =
        '<input type="text" inputmode="decimal" class="input input-sm" data-field="actualScore" placeholder="VD: 8,5" value="' + escapeHtml(actualVal) + '" aria-label="Điểm thực tế hệ 10">';
    }

    var compCountTag = compActive
      ? '<span class="small muted"> · ' + compList.length + " cột điểm</span>"
      : "";

    var mainRow = '<tr class="' + (c.excludeFromGpa ? "row-excluded" : "") + (isExpanded ? " row-expanded" : "") + '" data-course-id="' + escapeHtml(c.id) + '">' +
      "<td>" +
        '<div class="course-name-row">' +
          '<button type="button" class="expand-btn' + (isExpanded ? " open" : "") + '" data-action="toggle-components" data-id="' + escapeHtml(c.id) + '" title="' + (isExpanded ? "Thu gọn điểm thành phần" : "Mở nhập điểm thành phần") + '" aria-expanded="' + (isExpanded ? "true" : "false") + '">' +
            (isExpanded ? "▾" : "▸") +
          "</button>" +
          '<div class="course-name-cell">' +
            '<div style="display:flex;align-items:center;gap:6px;">' +
              '<span class="color-dot" style="background:' + col.border + '"></span>' +
              '<input type="text" class="course-name-input" data-field="name" value="' + escapeHtml(c.name) + '" aria-label="Tên môn học">' +
            "</div>" +
            '<div class="course-meta-line">' +
              '<input type="text" class="course-code-input" data-field="code" value="' + escapeHtml(c.code || "") + '" placeholder="Mã môn (tùy chọn)" aria-label="Mã môn học">' +
              compCountTag +
            "</div>" +
          "</div>" +
        "</div>" +
      "</td>" +
      '<td style="width:78px">' +
        '<input type="number" min="0" max="20" step="0.5" class="input input-sm" data-field="credits" value="' + c.credits + '" aria-label="Số tín chỉ">' +
      "</td>" +
      '<td style="width:128px">' + actualCellHtml + "</td>" +
      '<td style="width:140px">' +
        '<select class="select select-sm" data-field="targetLetter" aria-label="Điểm mong muốn">' +
          buildTargetOptions(c.targetLetter) +
        "</select>" +
      "</td>" +
      "<td>" + resultBadge + "</td>" +
      '<td class="text-center" style="width:92px">' +
        '<input type="checkbox" data-field="excludeFromGpa"' + (c.excludeFromGpa ? " checked" : "") + ' title="Đánh dấu môn không tính GPA (VD: Thể chất, Quốc phòng)">' +
      "</td>" +
      '<td style="width:128px">' +
        '<select class="select select-sm" data-field="semester" aria-label="Chuyển học kỳ">' +
          buildSemesterOptions(c.semester) +
        "</select>" +
      "</td>" +
      '<td class="text-center" style="width:46px">' +
        '<button type="button" class="btn-icon" data-action="delete-course" data-id="' + escapeHtml(c.id) + '" title="Xóa môn học" aria-label="Xóa môn">✕</button>' +
      "</td>" +
    "</tr>";

    if (!isExpanded) return mainRow;
    return mainRow + renderComponentsDetailRow(c, compSummary);
  }

  function renderComponentsDetailRow(c, summary) {
    var compList = Array.isArray(c.components) ? c.components : [];
    var s = summary || G.computeComponentSummary(compList, c.targetLetter);
    var remainPlaceholder = !s.isOverWeight && s.declaredWeight < 100
      ? String(Math.round((100 - s.declaredWeight) * 100) / 100)
      : "VD: 20";

    var rowsHtml = "";
    if (compList.length === 0) {
      rowsHtml = '<tr><td colspan="5" class="text-center muted" style="padding:12px">Chưa có cột điểm nào — dùng biểu mẫu bên dưới để thêm cột mới.</td></tr>';
    } else {
      rowsHtml = compList.map(function (comp) {
        var wVal = comp.weight === null || comp.weight === undefined ? "" : String(comp.weight);
        var scVal = comp.score === null || comp.score === undefined ? "" : String(comp.score);
        var wNum = comp.weight !== null && comp.weight !== undefined ? Number(comp.weight) : 0;
        var scNum = comp.score !== null && comp.score !== undefined ? G.parseScore10(comp.score) : null;
        var contrib = scNum !== null && wNum > 0
          ? G.formatNumber((scNum * wNum) / 100, 2)
          : "—";

        return '<tr data-comp-id="' + escapeHtml(comp.id) + '" data-comp-course-id="' + escapeHtml(c.id) + '">' +
          '<td><input type="text" class="input input-sm" data-comp-field="name" value="' + escapeHtml(comp.name) + '" placeholder="Tên cột điểm"></td>' +
          '<td style="width:118px"><input type="text" inputmode="decimal" class="input input-sm text-right" data-comp-field="weight" value="' + escapeHtml(wVal) + '" placeholder="%" aria-label="Trọng số phần trăm"></td>' +
          '<td style="width:118px"><input type="text" inputmode="decimal" class="input input-sm text-right" data-comp-field="score" value="' + escapeHtml(scVal) + '" placeholder="0 – 10" aria-label="Điểm cột thành phần"></td>' +
          '<td class="text-center muted" style="width:110px">' + contrib + "</td>" +
          '<td class="text-center" style="width:50px"><button type="button" class="btn-icon" data-action="delete-component" data-course-id="' + escapeHtml(c.id) + '" data-comp-id="' + escapeHtml(comp.id) + '" title="Xóa cột điểm">✕</button></td>' +
        "</tr>";
      }).join("");
    }

    var summaryHtml = "";
    if (!s.activeMode) {
      summaryHtml =
        '<div class="comp-summary-box">' +
          '<span>Điền <strong>trọng số (%)</strong> và <strong>điểm</strong> vào các cột phía trên để tự động tính điểm tổng kết (khi chưa điền, điểm nhập tay bên ngoài vẫn được giữ nguyên).</span>' +
        "</div>";
    } else if (s.isOverWeight) {
      summaryHtml =
        '<div class="comp-summary-box comp-summary-warn">' +
          "<strong>Cảnh báo:</strong> Tổng trọng số đang là <strong>" + s.declaredWeight + "%</strong> (vượt quá 100%). Vui lòng chỉnh lại trọng số để app tính điểm." +
        "</div>";
    } else if (s.isComplete && s.converted) {
      summaryHtml =
        '<div class="comp-summary-box comp-summary-done">' +
          '<span>Điểm gốc: <strong>' + G.formatNumber(s.rawTotal10, 2) + "</strong></span>" +
          "<span>→ Làm tròn (1 số thập phân): <strong>" + G.formatNumber(s.finalScore10, 1) + "</strong></span>" +
          '<span>→ <span class="badge ' + s.converted.badgeClass + '">' + s.converted.letter + " · " + G.formatNumber(s.converted.gpa4, 1) + " (" + s.converted.label + ")</span></span>" +
          '<span class="small muted">Đã tự cập nhật vào GPA thực tế.</span>' +
        "</div>";
    } else {
      var tempText = s.tempAvg10 !== null
        ? "Điểm tạm (trên " + s.scoredWeight + "% đã nhập): <strong>" + G.formatNumber(s.tempAvg10, 2) + "</strong>"
        : "Chưa có cột nào có đủ cả trọng số (%) và điểm.";
      var sugText = s.targetSuggestion
        ? "<span>· " + escapeHtml(s.targetSuggestion.text) + "</span>"
        : (c.targetLetter ? "" : '<span class="small muted">· Chọn Điểm mong muốn ở bảng ngoài để xem điểm cần đạt.</span>');
      var missingDeclared = s.declaredWeight < 100 - 0.001
        ? '<span class="small muted">· Trọng số còn thiếu: ' + Math.round((100 - s.declaredWeight) * 100) / 100 + "%</span>"
        : "";
      summaryHtml =
        '<div class="comp-summary-box">' +
          "<span>" + tempText + "</span>" +
          missingDeclared +
          sugText +
        "</div>";
    }

    var switchBtn = s.activeMode
      ? '<button type="button" class="btn btn-secondary btn-sm" data-action="switch-direct-score" data-id="' + escapeHtml(c.id) + '">Chuyển về nhập trực tiếp</button>'
      : "";

    return '<tr class="comp-detail-row" data-comp-panel-for="' + escapeHtml(c.id) + '">' +
      '<td colspan="8">' +
        '<div class="comp-panel">' +
          '<div class="comp-header">' +
            '<div>' +
              '<strong>Điểm thành phần — ' + escapeHtml(c.name) + "</strong>" +
              '<span class="comp-weight-meta">Đã khai báo: <strong>' + s.declaredWeight + "%</strong> / 100% · Đã có điểm: <strong>" + s.scoredWeight + "%</strong> / 100%</span>" +
            "</div>" +
            switchBtn +
          "</div>" +
          '<div class="table-wrap">' +
            '<table class="comp-table">' +
              "<thead><tr>" +
                "<th>Tên bài thi / Cột điểm</th>" +
                '<th class="text-right">Trọng số (%)</th>' +
                '<th class="text-right">Điểm (Hệ 10)</th>' +
                '<th class="text-center">Đóng góp</th>' +
                '<th class="text-center">Xóa</th>' +
              "</tr></thead>" +
              "<tbody>" + rowsHtml + "</tbody>" +
            "</table>" +
          "</div>" +
          '<form class="comp-add-form" data-comp-course-id="' + escapeHtml(c.id) + '" autocomplete="off">' +
            '<input type="text" class="input input-sm" name="compName" placeholder="Thêm cột mới (VD: Thí nghiệm, BTL...)" required>' +
            '<input type="text" inputmode="decimal" class="input input-sm text-right" name="compWeight" placeholder="Trọng số (' + escapeHtml(remainPlaceholder) + ')">' +
            '<input type="text" inputmode="decimal" class="input input-sm text-right" name="compScore" placeholder="Điểm 0–10">' +
            '<button type="submit" class="btn btn-primary btn-sm">+ Thêm cột</button>' +
          "</form>" +
          summaryHtml +
        "</div>" +
      "</td>" +
    "</tr>";
  }

  function findExistingByCode(code) {
    if (!code) return null;
    var upper = String(code).trim().toUpperCase();
    for (var i = 0; i < state.courses.length; i++) {
      if (state.courses[i].code && state.courses[i].code.toUpperCase() === upper) {
        return state.courses[i];
      }
    }
    return null;
  }

  function addCatalogCourse(code, targetSemester) {
    var item = C ? C.findByCode(code) : null;
    if (!item) return false;
    var existing = findExistingByCode(item.code);
    if (existing) {
      showToast(item.code + " đã có ở kỳ " + existing.semester);
      return false;
    }
    state.courses.push({
      id: S.uid("c"),
      semester: targetSemester || state.activeSemester,
      name: item.name,
      code: item.code,
      credits: item.credits,
      excludeFromGpa: Boolean(item.excludeFromGpa),
      actualScore: null,
      targetLetter: item.excludeFromGpa ? "" : "A",
      colorIndex: state.courses.length % G.COURSE_COLORS.length,
      components: [],
    });
    return true;
  }

  function buildSuggestListHtml(query) {
    if (!C) return "";
    var matches = C.search(query, "all", "", "all").slice(0, 14);
    if (matches.length === 0) {
      return '<div class="suggest-empty">Không có trong danh mục CTĐT — bạn vẫn có thể tự nhập bình thường.</div>';
    }
    return matches.map(function (item) {
      var existing = findExistingByCode(item.code);
      var majorText = C.getMajorBadgeText(item);
      var metaParts = [item.code, majorText, item.credits + " TC"];
      if (item.planSem) metaParts.push("HK" + item.planSem);
      if (item.excludeFromGpa) metaParts.push("Không tính GPA");
      if (item.prereq) metaParts.push("ĐK: " + item.prereq);
      return '<button type="button" class="suggest-item" data-action="pick-catalog-suggest" data-code="' + escapeHtml(item.code) + '">' +
        '<span class="suggest-item-main">' +
          '<span class="suggest-item-title">' + escapeHtml(item.name) + "</span>" +
          '<span class="suggest-item-meta">' + escapeHtml(metaParts.join(" · ")) + "</span>" +
        "</span>" +
        (existing
          ? '<span class="badge badge-muted">Đã có (' + escapeHtml(existing.semester) + ")</span>"
          : '<span class="badge badge-outline">Chọn</span>') +
      "</button>";
    }).join("");
  }

  function renderCatalogRowsHtml(items) {
    if (items.length === 0) {
      return '<tr><td colspan="5" class="text-center muted" style="padding:28px">Không tìm thấy môn học phù hợp.</td></tr>';
    }
    return items.map(function (item) {
      var existing = findExistingByCode(item.code);
      var effSem = C.getPlanSemForMajor(item, catalogMajor);
      var majorText = C.getMajorBadgeText(item);
      var sub = [majorText];
      if (effSem) sub.push("HK" + effSem + " (gợi ý kỳ " + C.getPlanSemCode(effSem) + ")");
      if (item.planSemByMajor && catalogMajor === "all") {
        sub.push("CĐT: HK" + item.planSemByMajor.CDT + " / KHMT: HK" + item.planSemByMajor.KHMT);
      }
      if (item.excludeFromGpa) sub.push("Không tính GPA");
      if (item.note) sub.push(item.note);
      if (item.prereq) sub.push("ĐK: " + item.prereq);
      return "<tr>" +
        '<td><strong>' + escapeHtml(item.code) + "</strong></td>" +
        "<td>" +
          "<div><strong>" + escapeHtml(item.name) + "</strong></div>" +
          '<div class="small muted">' + escapeHtml(sub.join(" · ")) + "</div>" +
        "</td>" +
        '<td class="text-center">' + item.credits + "</td>" +
        '<td class="text-center">' + (effSem ? "HK" + effSem : "—") + "</td>" +
        '<td class="text-right">' +
          (existing
            ? '<span class="badge badge-muted">Đã thêm (' + escapeHtml(existing.semester) + ")</span>"
            : '<button type="button" class="btn btn-primary btn-sm" data-action="modal-add-course" data-code="' + escapeHtml(item.code) + '">+ Thêm vào ' + escapeHtml(state.activeSemester) + "</button>") +
        "</td>" +
      "</tr>";
    }).join("");
  }

  function updateCatalogTableOnly() {
    var tbody = document.getElementById("catalogTableBody");
    var footerSpan = document.querySelector("#catalogModal .modal-footer span");
    if (!tbody || !C) return;
    var items = C.search(catalogQuery, catalogGroup, catalogPlanSem, catalogMajor);
    tbody.innerHTML = renderCatalogRowsHtml(items);
    if (footerSpan) {
      footerSpan.innerHTML = "Hiển thị <strong>" + items.length + "</strong> / " + C.COURSES.length + " mã học phần";
    }
  }

  function renderCatalogModal() {
    var existingModal = document.getElementById("catalogModal");
    if (!catalogModalOpen || !C) {
      if (existingModal) existingModal.remove();
      return;
    }

    var majorOpts = C.MAJORS.map(function (m) {
      return '<option value="' + escapeHtml(m.id) + '"' + (catalogMajor === m.id ? " selected" : "") + ">" +
        escapeHtml(m.label) + "</option>";
    }).join("");

    var availGroups = C.getGroupsForMajor(catalogMajor);
    var groupStillValid = availGroups.some(function (g) { return g.id === catalogGroup; });
    if (!groupStillValid) catalogGroup = "all";

    var groupOpts = availGroups.map(function (g) {
      return '<option value="' + escapeHtml(g.id) + '"' + (catalogGroup === g.id ? " selected" : "") + ">" +
        escapeHtml(g.label) + "</option>";
    }).join("");

    var planOpts = '<option value="">Tất cả học kỳ gợi ý</option>' + C.PLAN_SEMESTERS.map(function (ps) {
      return '<option value="' + ps.plan + '"' + (String(catalogPlanSem) === String(ps.plan) ? " selected" : "") + ">" +
        escapeHtml(ps.label) + "</option>";
    }).join("");

    var items = C.search(catalogQuery, catalogGroup, catalogPlanSem, catalogMajor);
    var rowsHtml = renderCatalogRowsHtml(items);

    var bulkBtnHtml = catalogPlanSem
      ? '<button type="button" class="btn btn-secondary btn-sm" data-action="modal-add-plan-sem" data-plan-sem="' + escapeHtml(catalogPlanSem) + '">+ Thêm HK' + escapeHtml(catalogPlanSem) + " vào " + escapeHtml(state.activeSemester) + "</button>"
      : "";

    var html =
      '<div class="modal-header">' +
        '<div>' +
          "<h2>Danh mục gợi ý — CTĐT CĐT &amp; KHMT (2026)</h2>" +
          '<p class="small muted mt-0 mb-0">Bao gồm đủ ' + C.COURSES.length + " mã học phần (Cơ điện tử &amp; Khoa học Máy tính). Bấm thêm vào kỳ <strong>" + escapeHtml(state.activeSemester) + "</strong> hoặc tự nhập môn ngoài danh mục.</p>" +
        "</div>" +
        '<button type="button" class="btn btn-secondary btn-sm" data-action="close-catalog-modal">Đóng</button>' +
      "</div>" +
      '<div class="modal-filters">' +
        '<div class="form-field">' +
          '<label for="catSearch">Tìm mã hoặc tên môn</label>' +
          '<input id="catSearch" type="text" class="input" placeholder="VD: MT1003, CO2003, AI, Robot..." value="' + escapeHtml(catalogQuery) + '">' +
        "</div>" +
        '<div class="form-field">' +
          '<label for="catMajor">Ngành</label>' +
          '<select id="catMajor" class="select">' + majorOpts + "</select>" +
        "</div>" +
        '<div class="form-field">' +
          '<label for="catGroup">Khối kiến thức</label>' +
          '<select id="catGroup" class="select">' + groupOpts + "</select>" +
        "</div>" +
        '<div class="form-field">' +
          '<label for="catPlanSem">HK gợi ý (D.2)</label>' +
          '<select id="catPlanSem" class="select">' + planOpts + "</select>" +
        "</div>" +
        '<div>' + bulkBtnHtml + "</div>" +
      "</div>" +
      '<div class="modal-body">' +
        '<table class="catalog-table">' +
          "<thead><tr>" +
            '<th style="width:110px">Mã HP</th>' +
            "<th>Tên học phần &amp; Điều kiện</th>" +
            '<th class="text-center" style="width:60px">TC</th>' +
            '<th class="text-center" style="width:74px">HK gợi ý</th>' +
            '<th class="text-right" style="width:155px">Thao tác</th>' +
          "</tr></thead>" +
          '<tbody id="catalogTableBody">' + rowsHtml + "</tbody>" +
        "</table>" +
      "</div>" +
      '<div class="modal-footer">' +
        "<span>Hiển thị <strong>" + items.length + "</strong> / " + C.COURSES.length + " mã học phần</span>" +
        '<span class="small">Môn 0 tín chỉ (GDTC, GDQP, Kỹ năng, HĐSV...) tự động đánh dấu Không tính GPA.</span>' +
      "</div>";

    if (!existingModal) {
      var backdrop = document.createElement("div");
      backdrop.id = "catalogModal";
      backdrop.className = "modal-backdrop";
      backdrop.innerHTML = '<div class="modal-panel" role="dialog" aria-modal="true" aria-label="Danh mục môn học CTĐT">' + html + "</div>";
      document.body.appendChild(backdrop);

      backdrop.addEventListener("click", function (ev) {
        if (ev.target === backdrop) {
          catalogModalOpen = false;
          renderCatalogModal();
          return;
        }
        var btn = ev.target.closest("[data-action]");
        if (!btn) return;
        var act = btn.getAttribute("data-action");
        if (act === "close-catalog-modal") {
          catalogModalOpen = false;
          renderCatalogModal();
        } else if (act === "modal-add-course") {
          var code = btn.getAttribute("data-code");
          if (addCatalogCourse(code, state.activeSemester)) {
            persist();
            renderKpiStrip();
            renderPlannerTab();
            renderCatalogModal();
            showToast("Đã thêm " + code + " vào kỳ " + state.activeSemester);
          }
        } else if (act === "modal-add-plan-sem") {
          var ps = Number(btn.getAttribute("data-plan-sem"));
          var list = C.search("", catalogGroup, ps, catalogMajor);
          var added = 0;
          for (var i = 0; i < list.length; i++) {
            if (addCatalogCourse(list[i].code, state.activeSemester)) added++;
          }
          if (added > 0) {
            persist();
            renderKpiStrip();
            renderPlannerTab();
            renderCatalogModal();
            showToast("Đã thêm " + added + " môn HK" + ps + " vào kỳ " + state.activeSemester);
          } else {
            showToast("Các môn HK" + ps + " trong danh sách đã có sẵn");
          }
        }
      });

      backdrop.addEventListener("input", function (ev) {
        if (ev.target.id === "catSearch") {
          catalogQuery = ev.target.value;
          updateCatalogTableOnly();
        }
      });

      backdrop.addEventListener("change", function (ev) {
        if (ev.target.id === "catMajor") {
          catalogMajor = ev.target.value;
          renderCatalogModal();
        } else if (ev.target.id === "catGroup") {
          catalogGroup = ev.target.value;
          renderCatalogModal();
        } else if (ev.target.id === "catPlanSem") {
          catalogPlanSem = ev.target.value;
          renderCatalogModal();
        }
      });
    } else {
      existingModal.querySelector(".modal-panel").innerHTML = html;
    }
  }

  function renderPlannerSemesterView() {
    var sm = getSemesterInfo(state.activeSemester);
    var items = state.courses.filter(function (c) { return c.semester === state.activeSemester; });
    var stats = G.computeSemesterStats(state.courses, state.activeSemester);

    var addForm =
      '<div class="card card-overflow-visible">' +
        '<div class="card-header">' +
          '<div>' +
            '<h2 class="card-title">Thêm môn học vào ' + escapeHtml(sm.fullLabel) + "</h2>" +
            '<p class="card-subtitle">Gõ để chọn gợi ý từ CTĐT Cơ điện tử &amp; Khoa học Máy tính (2026), bấm mở danh mục, hoặc tự nhập môn bất kỳ.</p>' +
          "</div>" +
          '<button type="button" class="btn btn-secondary btn-sm" data-action="open-catalog-modal">Chọn từ danh mục CTĐT (' + (C ? C.COURSES.length : 0) + " môn)</button>" +
        "</div>" +
        '<div class="card-body">' +
          '<form id="addCourseForm" class="inline-form" autocomplete="off">' +
            '<div class="form-field autocomplete-wrap">' +
              '<label for="newCourseName">Tên môn học (gõ để tìm hoặc tự nhập) *</label>' +
              '<input id="newCourseName" type="text" class="input" placeholder="VD: MT1003 hoặc Giải tích 1..." required>' +
              '<div id="courseSuggestBox" class="suggest-dropdown" role="listbox" aria-label="Gợi ý môn học"></div>' +
            "</div>" +
            '<div class="form-field">' +
              '<label for="newCourseCode">Mã môn</label>' +
              '<input id="newCourseCode" type="text" class="input" placeholder="VD: MT1003">' +
            "</div>" +
            '<div class="form-field">' +
              '<label for="newCourseCredits">Số TC *</label>' +
              '<input id="newCourseCredits" type="number" min="0" max="20" step="0.5" class="input" value="3" required>' +
            "</div>" +
            '<div class="form-field">' +
              '<label for="newCourseActual">Thực tế (Hệ 10)</label>' +
              '<input id="newCourseActual" type="text" inputmode="decimal" class="input" placeholder="VD: 8,5">' +
            "</div>" +
            '<div class="form-field">' +
              '<label for="newCourseTarget">Mong muốn</label>' +
              '<select id="newCourseTarget" class="select">' + buildTargetOptions("A") + "</select>" +
            "</div>" +
            '<label class="checkbox-field" title="VD: Giáo dục thể chất, Giáo dục quốc phòng">' +
              '<input id="newCourseExclude" type="checkbox">' +
              "<span>Không tính GPA</span>" +
            "</label>" +
            '<button type="submit" class="btn btn-primary">+ Thêm môn</button>' +
          "</form>" +
          (selectedPrereqHint
            ? '<div class="prereq-note" id="prereqHint">' + escapeHtml(selectedPrereqHint) + "</div>"
            : '<div class="prereq-note" id="prereqHint" style="display:none"></div>') +
        "</div>" +
      "</div>";

    var tableHtml = "";
    if (items.length === 0) {
      tableHtml =
        '<div class="empty-state">' +
          "<h3>Chưa có môn học nào trong kỳ " + sm.code + "</h3>" +
          "<p>Dùng biểu mẫu phía trên để thêm môn, hoặc bấm <strong>Dữ liệu mẫu</strong> ở góc trên để xem ví dụ.</p>" +
        "</div>";
    } else {
      tableHtml =
        '<div class="table-wrap">' +
          '<table class="data-table">' +
            "<thead><tr>" +
              "<th>Môn học</th>" +
              "<th>Số TC</th>" +
              "<th>Thực tế (Hệ 10)</th>" +
              "<th>Mong muốn</th>" +
              "<th>Quy đổi / Trạng thái</th>" +
              '<th class="text-center">K.tính GPA</th>' +
              "<th>Học kỳ</th>" +
              '<th class="text-center">Xóa</th>' +
            "</tr></thead>" +
            "<tbody>" + items.map(renderCourseRow).join("") + "</tbody>" +
          "</table>" +
        "</div>";
    }

    var summaryStrip =
      '<div class="sem-summary-strip">' +
        '<span class="summary-chip">Tổng tín chỉ kỳ <strong>' + sm.code + "</strong>: <strong>" + stats.totalCreditsAll + " TC</strong></span>" +
        '<span class="summary-chip">GPA thực tế HK: <strong>' + (stats.actualGpa4 !== null ? G.formatNumber(stats.actualGpa4, 2) + " / 4.0" : "—") + "</strong></span>" +
        '<span class="summary-chip">Hệ 10 thực tế HK: <strong>' + (stats.actualGpa10 !== null ? G.formatNumber(stats.actualGpa10, 2) : "—") + "</strong></span>" +
        '<span class="summary-chip">GPA dự kiến HK: <strong>' + (stats.projGpa4 !== null ? G.formatNumber(stats.projGpa4, 2) + " / 4.0" : "—") + "</strong></span>" +
      "</div>";

    return addForm +
      '<div class="card">' +
        '<div class="card-header">' +
          '<div>' +
            '<h2 class="card-title">Danh sách môn kỳ ' + sm.code + "</h2>" +
            '<p class="card-subtitle">Sửa trực tiếp điểm, số tín chỉ hoặc chuyển học kỳ ngay trên bảng — tự động lưu.</p>' +
          "</div>" +
          '<button type="button" class="btn btn-secondary btn-sm" data-action="go-schedule">Xếp lịch kỳ ' + sm.code + "</button>" +
        "</div>" +
        tableHtml +
        summaryStrip +
      "</div>";
  }

  function renderRoadmapView() {
    var html = '<div class="roadmap-years">';
    for (var y = 1; y <= 6; y++) {
      var yearSems = SEMESTERS.filter(function (s) { return s.yearIndex === y; });
      var yearCredits = 0;
      yearSems.forEach(function (sm) {
        yearCredits += G.computeSemesterStats(state.courses, sm.code).totalCreditsAll;
      });

      html += '<div class="roadmap-year-card">';
      html += '<div class="roadmap-year-head">' +
        "<span>Năm " + y + " (" + yearSems[0].academicYear + ")</span>" +
        '<span class="small muted">' + yearCredits + " tín chỉ</span>" +
      "</div>";
      html += '<div class="roadmap-sem-grid">';

      for (var i = 0; i < yearSems.length; i++) {
        var sm = yearSems[i];
        var items = state.courses.filter(function (c) { return c.semester === sm.code; });
        var st = G.computeSemesterStats(state.courses, sm.code);
        var active = sm.code === state.activeSemester;

        html += '<div class="roadmap-sem-col' + (active ? " active" : "") + '" data-action="open-roadmap-sem" data-semester="' + sm.code + '">';
        html += '<div class="roadmap-sem-top">' +
          '<span class="roadmap-sem-title">Kỳ ' + sm.code + " · " + sm.termLabel + "</span>" +
          '<span class="badge ' + (st.actualGpa4 !== null ? "badge-b" : "badge-muted") + '">' +
            (st.actualGpa4 !== null ? "GPA " + G.formatNumber(st.actualGpa4, 2) : st.totalCreditsAll + " TC") +
          "</span>" +
        "</div>";

        if (items.length === 0) {
          html += '<div class="roadmap-empty">Chưa có môn — bấm để thêm</div>';
        } else {
          html += '<div class="roadmap-course-list">';
          for (var j = 0; j < items.length; j++) {
            var c = items[j];
            var tag = "";
            if (c.actualScore !== null && c.actualScore !== undefined) {
              var g = G.convertScore10(c.actualScore);
              tag = c.excludeFromGpa
                ? '<span class="badge badge-muted">K.GPA</span>'
                : '<span class="badge ' + (g ? g.badgeClass : "badge-muted") + '">' + (g ? g.letter : c.actualScore) + "</span>";
            } else if (c.excludeFromGpa) {
              tag = '<span class="badge badge-muted">K.GPA</span>';
            } else {
              tag = '<span class="badge badge-outline">' + escapeHtml(c.targetLetter || "—") + "</span>";
            }
            html += '<div class="roadmap-course-item">' +
              '<span class="roadmap-course-name" title="' + escapeHtml(c.name) + '">' + escapeHtml(c.name) + " (" + c.credits + "TC)</span>" +
              tag +
            "</div>";
          }
          html += "</div>";
        }

        html += "</div>";
      }

      html += "</div></div>";
    }
    html += "</div>";
    return html;
  }

  function renderPlannerTab() {
    var container = document.getElementById("tab-planner");
    if (!container) return;

    var welcome = state.courses.length === 0
      ? '<div class="info-banner">' +
          "<p>Bắt đầu bằng cách thêm môn học ở kỳ <strong>261</strong>, hoặc nạp nhanh dữ liệu mẫu để trải nghiệm ngay.</p>" +
          '<button type="button" class="btn btn-primary btn-sm" data-action="load-sample">Nạp dữ liệu mẫu</button>' +
        "</div>"
      : "";

    var headerCard =
      '<div class="card">' +
        '<div class="card-header">' +
          '<div>' +
            '<h2 class="card-title">Lộ trình học kỳ 6 năm (261 → 313)</h2>' +
            '<p class="card-subtitle">Mỗi năm gồm 3 học kỳ (HK1, HK2, HK Hè) từ năm học 2026–2027 đến 2031–2032.</p>' +
          "</div>" +
          '<div class="segmented" role="tablist" aria-label="Chế độ xem lộ trình">' +
            '<button type="button" class="' + (state.plannerView === "semester" ? "active" : "") + '" data-action="set-planner-view" data-view="semester">Chi tiết kỳ</button>' +
            '<button type="button" class="' + (state.plannerView === "roadmap" ? "active" : "") + '" data-action="set-planner-view" data-view="roadmap">Toàn cảnh 6 năm</button>' +
          "</div>" +
        "</div>" +
        '<div class="card-body">' + renderYearPicker() + "</div>" +
      "</div>";

    var body = state.plannerView === "roadmap" ? renderRoadmapView() : renderPlannerSemesterView();
    container.innerHTML = welcome + headerCard + body;
  }

  function renderGoalResultCard(title, desc, scenario) {
    var bigText = "—";
    var sugText = "—";
    if (scenario.remainingCredits === 0) {
      bigText = scenario.currentGpa !== null ? G.formatNumber(scenario.currentGpa, 2) : "—";
      sugText = "Đã đủ số tín chỉ mục tiêu";
    } else if (scenario.requiredGpa4 !== null) {
      bigText = scenario.requiredGpa4 <= 0 ? "≤ 0.00" : G.formatNumber(scenario.requiredGpa4, 2);
      sugText = scenario.suggestion
        ? scenario.suggestion.letter + " (" + scenario.suggestion.rangeText + ")"
        : "—";
    }

    var badgeClass = scenario.colorClass === "ok"
      ? "badge-a"
      : scenario.colorClass === "warn"
        ? "badge-c"
        : scenario.colorClass === "hard"
          ? "badge-d"
          : "badge-f";

    return '<div class="goal-result-card">' +
      "<div>" +
        "<h3>" + escapeHtml(title) + "</h3>" +
        '<p class="small muted mt-0 mb-0">' + escapeHtml(desc) + "</p>" +
      "</div>" +
      '<div class="goal-big-num ' + scenario.colorClass + '">' + bigText + '<span style="font-size:16px;font-weight:600;color:var(--text-soft)"> / 4.00</span></div>' +
      '<div><span class="badge ' + badgeClass + '">' + escapeHtml(scenario.statusLabel) + "</span></div>" +
      '<ul class="goal-detail-list">' +
        "<li><span>GPA hiện tính</span><strong>" + (scenario.currentGpa !== null ? G.formatNumber(scenario.currentGpa, 2) : "Chưa có") + "</strong></li>" +
        "<li><span>Số tín chỉ đã tính</span><strong>" + scenario.countedCredits + " TC</strong></li>" +
        "<li><span>Số tín chỉ còn lại</span><strong>" + scenario.remainingCredits + " TC</strong></li>" +
        "<li><span>Mức điểm tối thiểu gợi ý</span><strong>" + escapeHtml(sugText) + "</strong></li>" +
      "</ul>" +
    "</div>";
  }

  function renderGoalTab() {
    var container = document.getElementById("tab-goal");
    if (!container) return;

    var m = G.computeMetrics(state.courses, state.settings);
    var presets = [
      { value: 3.6, label: "Xuất sắc" },
      { value: 3.2, label: "Giỏi" },
      { value: 2.5, label: "Khá" },
      { value: 2.0, label: "Trung bình" },
    ];

    var presetHtml = presets.map(function (p) {
      var active = Math.abs(Number(state.settings.targetGpa) - p.value) < 0.005;
      return '<button type="button" class="preset-btn' + (active ? " active" : "") + '" data-action="set-target-preset" data-value="' + p.value + '">' +
        "<strong>" + G.formatNumber(p.value, 2) + "</strong>" +
        "<span>" + p.label + "</span>" +
      "</button>";
    }).join("");

    container.innerHTML =
      '<div class="goal-layout">' +
        '<div class="card mb-0">' +
          '<div class="card-header"><h2 class="card-title">Thiết lập mục tiêu ra trường</h2></div>' +
          '<div class="card-body">' +
            '<div class="preset-row">' + presetHtml + "</div>" +
            '<div class="form-field mb-12">' +
              '<label for="inputTargetGpa">GPA mục tiêu (thang 4, từ 0 đến 4.0)</label>' +
              '<input id="inputTargetGpa" type="number" min="0" max="4" step="0.01" class="input" value="' + state.settings.targetGpa + '">' +
            "</div>" +
            '<div class="form-field">' +
              '<label for="inputTotalCredits">Tổng số tín chỉ tính GPA toàn khóa</label>' +
              '<input id="inputTotalCredits" type="number" min="1" max="250" step="1" class="input" value="' + state.settings.totalCredits + '">' +
            "</div>" +
            '<p class="small muted mt-12 mb-0">Lưu ý: Các môn được đánh dấu <strong>Không tính GPA</strong> (VD: Thể chất, Quốc phòng) sẽ tự động được loại khỏi phép tính mục tiêu.</p>' +
          "</div>" +
        "</div>" +

        '<div>' +
          '<div class="goal-result-grid">' +
            renderGoalResultCard(
              "Dựa trên điểm THỰC TẾ hiện tại",
              "Điểm trung bình hệ 4 tối thiểu bạn cần đạt trong tất cả các tín chỉ tính GPA chưa có điểm.",
              m.goalFromActual
            ) +
            renderGoalResultCard(
              "Dựa trên kịch bản ĐIỂM MONG MUỐN",
              "Sau khi cộng thêm các môn bạn đã chọn điểm mong muốn ở các kỳ tới, phần còn lại bạn cần bao nhiêu?",
              m.goalFromProjected
            ) +
          "</div>" +

          '<div class="card mt-12">' +
            '<div class="card-header">' +
              '<div>' +
                '<h3 class="card-title">Tóm tắt nhanh</h3>' +
                '<p class="card-subtitle">Số liệu đối chiếu trực tiếp từ danh sách môn học của bạn.</p>' +
              "</div>" +
            "</div>" +
            '<div class="card-body">' +
              '<ul class="goal-detail-list">' +
                "<li><span>Tổng môn học đã nhập</span><strong>" + m.totalCourses + " môn</strong></li>" +
                "<li><span>Tín chỉ Đạt (gồm cả môn không tính GPA)</span><strong>" + m.passedCreditsAll + " TC</strong></li>" +
                "<li><span>Tín chỉ không tính GPA</span><strong>" + m.excludedCredits + " TC</strong></li>" +
                "<li><span>Tín chỉ đang rớt (điểm F &lt; 4,0)</span><strong>" + m.failedCredits + " TC</strong></li>" +
                "<li><span>GPA dự kiến toàn bộ môn đã lên lịch</span><strong>" + (m.projGpa4 !== null ? G.formatNumber(m.projGpa4, 2) + " / 4.00 (" + m.projRank.text + ")" : "Chưa có dữ liệu") + "</strong></li>" +
              "</ul>" +
            "</div>" +
          "</div>" +
        "</div>" +
      "</div>";
  }

  function renderScheduleTab() {
    var container = document.getElementById("tab-schedule");
    if (!container) return;

    var sm = getSemesterInfo(state.activeSemester);
    var semCourses = state.courses.filter(function (c) { return c.semester === state.activeSemester; });
    var semSchedules = state.schedules.filter(function (s) { return s.semester === state.activeSemester; });
    var conflictInfo = G.detectConflicts(semSchedules);

    var courseSelectOpts = '<option value="">— Tự nhập tên môn bên cạnh —</option>';
    for (var i = 0; i < semCourses.length; i++) {
      courseSelectOpts += '<option value="' + escapeHtml(semCourses[i].id) + '">' + escapeHtml(semCourses[i].name) + "</option>";
    }

    var dayOpts = G.DAYS.map(function (d) {
      return '<option value="' + d.value + '">' + d.label + "</option>";
    }).join("");

    var periodOpts = G.PERIOD_TIMES.map(function (p) {
      return '<option value="' + p.period + '">Tiết ' + p.period + " (" + p.start + ")</option>";
    }).join("");

    var endPeriodOpts = G.PERIOD_TIMES.map(function (p) {
      return '<option value="' + p.period + '"' + (p.period === 3 ? " selected" : "") + ">Tiết " + p.period + " (" + p.end + ")</option>";
    }).join("");

    var conflictBanner = "";
    if (conflictInfo.pairs.length > 0) {
      var listHtml = conflictInfo.pairs.map(function (p) {
        var dayObj = G.DAYS.filter(function (d) { return d.value === p.day; })[0];
        return "<li><strong>" + escapeHtml(p.a.title) + "</strong> trùng với <strong>" + escapeHtml(p.b.title) +
          "</strong> vào " + (dayObj ? dayObj.label : "Thứ " + p.day) + " (" + p.overlapText + ").</li>";
      }).join("");
      conflictBanner = '<div class="alert-banner"><h4>Phát hiện ' + conflictInfo.pairs.length + " cặp lịch bị trùng</h4><ul>" + listHtml + "</ul></div>";
    } else if (semSchedules.length > 0) {
      conflictBanner = '<div class="success-banner">Lịch học kỳ ' + sm.code + " hiện không có buổi nào bị trùng.</div>";
    }

    // Build timetable grid
    var gridCells = '<div class="tt-corner">Tiết / Giờ</div>';
    for (var d = 0; d < G.DAYS.length; d++) {
      gridCells += '<div class="tt-day-head" style="grid-column:' + (d + 2) + '">' + G.DAYS[d].label + "</div>";
    }

    for (var pIdx = 0; pIdx < G.PERIOD_TIMES.length; pIdx++) {
      var pt = G.PERIOD_TIMES[pIdx];
      var rowNum = pIdx + 2;
      gridCells += '<div class="tt-period-label" style="grid-row:' + rowNum + '"><strong>Tiết ' + pt.period + "</strong><span>" + pt.start + "</span></div>";
      for (var dIdx = 0; dIdx < G.DAYS.length; dIdx++) {
        gridCells += '<div class="tt-cell" style="grid-column:' + (dIdx + 2) + ";grid-row:" + rowNum + '"></div>';
      }
    }

    for (var sIdx = 0; sIdx < semSchedules.length; sIdx++) {
      var ev = semSchedules[sIdx];
      var colIdx = Number(ev.day); // Thứ 2 -> col 2, CN -> col 8
      var rowStart = Number(ev.startPeriod) + 1;
      var rowEnd = Number(ev.endPeriod) + 2;
      var cStyle = getColor(ev.colorIndex);
      var isConflict = Boolean(conflictInfo.conflictIds[ev.id]);
      var tStart = G.PERIOD_TIMES[ev.startPeriod - 1].start;
      var tEnd = G.PERIOD_TIMES[ev.endPeriod - 1].end;

      gridCells +=
        '<div class="tt-event' + (isConflict ? " conflict" : "") + '" ' +
          'style="grid-column:' + colIdx + ";grid-row:" + rowStart + " / " + rowEnd +
          ";background:" + cStyle.bg + ";border-left-color:" + cStyle.border + ";color:" + cStyle.text + ';" ' +
          'title="' + escapeHtml(ev.title) + " · Tiết " + ev.startPeriod + "–" + ev.endPeriod + " (" + tStart + "–" + tEnd + ")" + (ev.room ? " · Phòng " + escapeHtml(ev.room) : "") + '">' +
          '<button type="button" class="tt-event-del" data-action="delete-schedule" data-id="' + escapeHtml(ev.id) + '" title="Xóa buổi học">×</button>' +
          '<div class="tt-event-title">' + escapeHtml(ev.title) + "</div>" +
          '<div class="tt-event-meta">' + tStart + "–" + tEnd + (ev.room ? " · " + escapeHtml(ev.room) : "") + "</div>" +
        "</div>";
    }

    container.innerHTML =
      '<div class="card">' +
        '<div class="card-header">' +
          '<div>' +
            '<h2 class="card-title">Xếp thời khóa biểu tuần — ' + escapeHtml(sm.fullLabel) + "</h2>" +
            '<p class="card-subtitle">Tự động phát hiện trùng lịch và tô đỏ ngay trên lưới thời khóa biểu (Tiết 1–14: 06:00–19:50).</p>' +
          "</div>" +
          '<div class="form-field" style="min-width:170px">' +
            '<select id="scheduleSemSelect" class="select select-sm">' + buildSemesterOptions(state.activeSemester) + "</select>" +
          "</div>" +
        "</div>" +
        '<div class="card-body">' +
          '<form id="addScheduleForm" class="schedule-form">' +
            '<div class="form-field">' +
              '<label for="schCoursePick">Chọn môn trong kỳ</label>' +
              '<select id="schCoursePick" class="select">' + courseSelectOpts + "</select>" +
            "</div>" +
            '<div class="form-field">' +
              '<label for="schTitle">Tên môn / buổi học *</label>' +
              '<input id="schTitle" type="text" class="input" placeholder="VD: Giải tích 1 (LT)" required>' +
            "</div>" +
            '<div class="form-field">' +
              '<label for="schDay">Thứ</label>' +
              '<select id="schDay" class="select">' + dayOpts + "</select>" +
            "</div>" +
            '<div class="form-field">' +
              '<label for="schStart">Tiết BĐ</label>' +
              '<select id="schStart" class="select">' + periodOpts + "</select>" +
            "</div>" +
            '<div class="form-field">' +
              '<label for="schEnd">Tiết KT</label>' +
              '<select id="schEnd" class="select">' + endPeriodOpts + "</select>" +
            "</div>" +
            '<div class="form-field">' +
              '<label for="schRoom">Phòng học</label>' +
              '<input id="schRoom" type="text" class="input" placeholder="VD: H1-201">' +
            "</div>" +
            '<button type="submit" class="btn btn-primary">+ Thêm lịch</button>' +
          "</form>" +
        "</div>" +
      "</div>" +
      conflictBanner +
      '<div class="timetable-wrap"><div class="timetable-grid">' + gridCells + "</div></div>";
  }

  function renderConverterTab() {
    var container = document.getElementById("tab-converter");
    if (!container) return;

    var converted = G.convertScore10(converterInput);
    var activeLetter = converted ? converted.letter : selectedConverterLetter;

    var resultHtml = "";
    if (converted) {
      resultHtml =
        '<div class="conv-result-box">' +
          '<div class="small muted">Kết quả quy đổi cho điểm <strong>' + converted.score10 + "</strong></div>" +
          '<div class="conv-result-grid">' +
            '<div class="conv-stat"><span>Thang 4</span><strong>' + G.formatNumber(converted.gpa4, 1) + "</strong></div>" +
            '<div class="conv-stat"><span>Thang chữ</span><strong>' + converted.letter + "</strong></div>" +
            '<div class="conv-stat"><span>Xếp loại</span><strong><span class="badge ' + converted.badgeClass + '">' + converted.label + "</span></strong></div>" +
          "</div>" +
          '<p class="small muted mt-12 mb-0">Khoảng điểm áp dụng: ' + converted.rangeText + "</p>" +
        "</div>";
    } else if (converterInput.trim() !== "") {
      resultHtml = '<div class="conv-result-box"><span class="badge badge-f">Điểm không hợp lệ — nhập số từ 0 đến 10</span></div>';
    } else {
      resultHtml = '<div class="conv-result-box"><span class="muted small">Nhập điểm hệ 10 phía trên (hỗ trợ cả dấu phẩy như <strong>8,5</strong> hoặc dấu chấm <strong>8.5</strong>).</span></div>';
    }

    var rowsHtml = G.GRADE_TABLE.map(function (r) {
      var highlight = activeLetter === r.letter;
      return '<tr class="clickable-row' + (highlight ? " row-highlight" : "") + '" data-action="pick-grade-row" data-letter="' + r.letter + '">' +
        "<td>" + (r.passed ? '<span class="badge badge-a">Đạt</span>' : '<span class="badge badge-f">Không đạt</span>') + "</td>" +
        "<td><strong>" + r.rangeText + "</strong></td>" +
        '<td class="text-center"><strong>' + G.formatNumber(r.gpa4, 1) + "</strong></td>" +
        '<td class="text-center"><span class="badge ' + r.badgeClass + '">' + r.letter + "</span></td>" +
      "</tr>";
    }).join("");

    container.innerHTML =
      '<div class="converter-layout">' +
        '<div class="card mb-0">' +
          '<div class="card-header"><h2 class="card-title">Quy đổi nhanh điểm hệ 10</h2></div>' +
          '<div class="card-body">' +
            '<div class="form-field">' +
              '<label for="convInput">Nhập điểm hệ 10 (0 – 10)</label>' +
              '<input id="convInput" type="text" inputmode="decimal" class="input" style="font-size:18px;font-weight:700;padding:12px" placeholder="VD: 8,5" value="' + escapeHtml(converterInput) + '">' +
            "</div>" +
            '<div id="convResultArea">' + resultHtml + "</div>" +
          "</div>" +
        "</div>" +

        '<div class="card mb-0">' +
          '<div class="card-header">' +
            '<div>' +
              '<h2 class="card-title">Bảng quy đổi điểm chuẩn</h2>' +
              '<p class="card-subtitle">Chính xác theo bảng điểm hệ 10 → hệ 4 → thang chữ bạn đã gửi. Bấm vào dòng để xem thử.</p>' +
            "</div>" +
          "</div>" +
          '<div class="table-wrap">' +
            '<table class="data-table" style="min-width:460px">' +
              "<thead><tr>" +
                "<th>Xếp loại</th>" +
                "<th>Điểm theo thang 10</th>" +
                '<th class="text-center">Điểm theo thang 4</th>' +
                '<th class="text-center">Điểm theo thang chữ</th>' +
              "</tr></thead>" +
              "<tbody>" + rowsHtml + "</tbody>" +
            "</table>" +
          "</div>" +
        "</div>" +
      "</div>";
  }

  function renderAll() {
    renderTabsHeader();
    renderKpiStrip();
    if (state.activeTab === "planner") renderPlannerTab();
    if (state.activeTab === "goal") renderGoalTab();
    if (state.activeTab === "schedule") renderScheduleTab();
    if (state.activeTab === "converter") renderConverterTab();
  }

  function bindGlobalEvents() {
    // Header buttons
    var btnSample = document.getElementById("btnLoadSample");
    if (btnSample) {
      btnSample.addEventListener("click", function () {
        if (state.courses.length > 0 && !confirm("Nạp dữ liệu mẫu sẽ thay thế dữ liệu hiện tại. Bạn có chắc muốn tiếp tục?")) {
          return;
        }
        state = S.getSampleData();
        persist();
        renderAll();
        showToast("Đã nạp dữ liệu mẫu kỳ 261 & 262");
      });
    }

    var btnClear = document.getElementById("btnClearAll");
    if (btnClear) {
      btnClear.addEventListener("click", function () {
        if (!confirm("Xóa toàn bộ môn học và lịch đã lưu trên trình duyệt?")) return;
        state = S.clear();
        persist();
        renderAll();
        showToast("Đã xóa toàn bộ dữ liệu");
      });
    }

    // Tab switching
    var tabNav = document.querySelector(".tab-nav");
    if (tabNav) {
      tabNav.addEventListener("click", function (e) {
        var btn = e.target.closest(".tab-btn");
        if (!btn) return;
        state.activeTab = btn.getAttribute("data-tab");
        persist(true);
        renderAll();
      });
    }

    // Delegated click handler inside main
    var main = document.querySelector("main");
    if (!main) return;

    main.addEventListener("click", function (e) {
      var actionEl = e.target.closest("[data-action]");
      if (!actionEl) return;
      var action = actionEl.getAttribute("data-action");

      if (action === "load-sample") {
        state = S.getSampleData();
        persist();
        renderAll();
        showToast("Đã nạp dữ liệu mẫu kỳ 261 & 262");
        return;
      }

      if (action === "open-catalog-modal") {
        catalogModalOpen = true;
        renderCatalogModal();
        var catSearch = document.getElementById("catSearch");
        if (catSearch) catSearch.focus();
        return;
      }

      if (action === "pick-catalog-suggest") {
        var pickCode = actionEl.getAttribute("data-code");
        var picked = C ? C.findByCode(pickCode) : null;
        if (picked) {
          var nEl = document.getElementById("newCourseName");
          var codeEl = document.getElementById("newCourseCode");
          var crEl = document.getElementById("newCourseCredits");
          var exEl = document.getElementById("newCourseExclude");
          var hintEl = document.getElementById("prereqHint");
          var boxEl = document.getElementById("courseSuggestBox");
          if (nEl) nEl.value = picked.name;
          if (codeEl) codeEl.value = picked.code;
          if (crEl) crEl.value = picked.credits;
          if (exEl) exEl.checked = Boolean(picked.excludeFromGpa);
          var hintParts = [picked.code + " · " + picked.credits + " TC"];
          if (picked.planSem) hintParts.push("Kế hoạch giảng dạy: HK" + picked.planSem + " (gợi ý kỳ " + C.getPlanSemCode(picked.planSem) + ")");
          if (picked.prereq) hintParts.push("Điều kiện đăng ký: " + picked.prereq);
          if (picked.excludeFromGpa) hintParts.push("Môn không tính GPA");
          selectedPrereqHint = hintParts.join(" · ");
          if (hintEl) {
            hintEl.textContent = selectedPrereqHint;
            hintEl.style.display = "block";
          }
          if (boxEl) boxEl.classList.remove("open");
          var actEl = document.getElementById("newCourseActual");
          if (actEl) actEl.focus();
        }
        return;
      }

      if (action === "select-semester") {
        state.activeSemester = actionEl.getAttribute("data-semester");
        persist(true);
        renderPlannerTab();
        return;
      }

      if (action === "set-planner-view") {
        state.plannerView = actionEl.getAttribute("data-view");
        persist(true);
        renderPlannerTab();
        return;
      }

      if (action === "open-roadmap-sem") {
        state.activeSemester = actionEl.getAttribute("data-semester");
        state.plannerView = "semester";
        persist(true);
        renderPlannerTab();
        return;
      }

      if (action === "go-schedule") {
        state.activeTab = "schedule";
        persist(true);
        renderAll();
        return;
      }

      if (action === "toggle-components") {
        var tid = actionEl.getAttribute("data-id");
        var tc = findCourseById(tid);
        if (!tc) return;
        if (expandedCourseIds[tid]) {
          delete expandedCourseIds[tid];
        } else {
          expandedCourseIds[tid] = true;
          if (!Array.isArray(tc.components) || tc.components.length === 0) {
            tc.components = createDefaultComponents();
            persist(true);
          }
        }
        renderPlannerTab();
        return;
      }

      if (action === "switch-direct-score") {
        var swId = actionEl.getAttribute("data-id");
        var swCourse = findCourseById(swId);
        if (!swCourse) return;
        var swSummary = G.computeComponentSummary(swCourse.components, swCourse.targetLetter);
        if (swSummary.isComplete) {
          swCourse.actualScore = swSummary.finalScore10;
        }
        swCourse.components = [];
        delete expandedCourseIds[swId];
        persist();
        renderKpiStrip();
        renderPlannerTab();
        showToast("Đã chuyển sang nhập điểm trực tiếp");
        return;
      }

      if (action === "delete-component") {
        var dCourseId = actionEl.getAttribute("data-course-id");
        var dCompId = actionEl.getAttribute("data-comp-id");
        var dCourse = findCourseById(dCourseId);
        if (!dCourse || !Array.isArray(dCourse.components)) return;
        dCourse.components = dCourse.components.filter(function (cp) { return cp.id !== dCompId; });
        syncCourseFromComponents(dCourse);
        persist();
        renderKpiStrip();
        renderPlannerTab();
        showToast("Đã xóa cột điểm");
        return;
      }

      if (action === "delete-course") {
        var id = actionEl.getAttribute("data-id");
        delete expandedCourseIds[id];
        state.courses = state.courses.filter(function (c) { return c.id !== id; });
        state.schedules = state.schedules.filter(function (s) { return s.courseId !== id; });
        persist();
        renderKpiStrip();
        renderPlannerTab();
        showToast("Đã xóa môn học");
        return;
      }

      if (action === "delete-schedule") {
        e.stopPropagation();
        var sid = actionEl.getAttribute("data-id");
        state.schedules = state.schedules.filter(function (s) { return s.id !== sid; });
        persist();
        renderScheduleTab();
        showToast("Đã xóa buổi học khỏi lịch");
        return;
      }

      if (action === "set-target-preset") {
        state.settings.targetGpa = Number(actionEl.getAttribute("data-value"));
        persist();
        renderKpiStrip();
        renderGoalTab();
        return;
      }

      if (action === "pick-grade-row") {
        var letter = actionEl.getAttribute("data-letter");
        var info = G.getGradeByLetter(letter);
        if (info) {
          selectedConverterLetter = info.letter;
          converterInput = String(info.midScore10);
          renderConverterTab();
        }
        return;
      }
    });

    // Delegated form submissions
    main.addEventListener("submit", function (e) {
      if (e.target.id === "addCourseForm") {
        e.preventDefault();
        var nameInput = document.getElementById("newCourseName");
        var codeInput = document.getElementById("newCourseCode");
        var creditsInput = document.getElementById("newCourseCredits");
        var actualInput = document.getElementById("newCourseActual");
        var targetSelect = document.getElementById("newCourseTarget");
        var excludeCheck = document.getElementById("newCourseExclude");

        var name = nameInput.value.trim();
        if (!name) return;

        var rawActual = actualInput.value.trim();
        var actualScore = null;
        if (rawActual !== "") {
          actualScore = G.parseScore10(rawActual);
          if (actualScore === null) {
            showToast("Điểm thực tế phải từ 0 đến 10 (VD: 8,5)");
            actualInput.focus();
            return;
          }
        }

        state.courses.push({
          id: S.uid("c"),
          semester: state.activeSemester,
          name: name,
          code: codeInput ? codeInput.value.trim().toUpperCase() : "",
          credits: Math.max(0, Math.min(20, Number(creditsInput.value) || 0)),
          excludeFromGpa: Boolean(excludeCheck.checked),
          actualScore: actualScore,
          targetLetter: targetSelect.value || "A",
          colorIndex: state.courses.length % G.COURSE_COLORS.length,
          components: [],
        });

        selectedPrereqHint = "";
        persist();
        renderKpiStrip();
        renderPlannerTab();
        showToast("Đã thêm môn " + name);
        var nextName = document.getElementById("newCourseName");
        if (nextName) nextName.focus();
        return;
      }

      if (e.target.id === "addScheduleForm") {
        e.preventDefault();
        var coursePick = document.getElementById("schCoursePick");
        var titleInput = document.getElementById("schTitle");
        var daySel = document.getElementById("schDay");
        var startSel = document.getElementById("schStart");
        var endSel = document.getElementById("schEnd");
        var roomInput = document.getElementById("schRoom");

        var title = titleInput.value.trim();
        if (!title) return;

        var st = Number(startSel.value);
        var en = Number(endSel.value);
        if (en < st) {
          showToast("Tiết kết thúc phải lớn hơn hoặc bằng tiết bắt đầu");
          return;
        }

        var colorIdx = state.schedules.length % G.COURSE_COLORS.length;
        var courseId = coursePick.value || "";
        if (courseId) {
          var found = state.courses.filter(function (c) { return c.id === courseId; })[0];
          if (found) colorIdx = found.colorIndex;
        }

        state.schedules.push({
          id: S.uid("s"),
          semester: state.activeSemester,
          courseId: courseId,
          title: title,
          day: Number(daySel.value),
          startPeriod: st,
          endPeriod: en,
          room: roomInput.value.trim(),
          colorIndex: colorIdx,
        });

        persist();
        renderScheduleTab();
        showToast("Đã thêm lịch học: " + title);
        return;
      }

      if (e.target.classList && e.target.classList.contains("comp-add-form")) {
        e.preventDefault();
        var fCourseId = e.target.getAttribute("data-comp-course-id");
        var fCourse = findCourseById(fCourseId);
        if (!fCourse) return;
        if (!Array.isArray(fCourse.components)) fCourse.components = [];

        var compNameEl = e.target.elements.compName;
        var compWeightEl = e.target.elements.compWeight;
        var compScoreEl = e.target.elements.compScore;

        var compName = compNameEl.value.trim();
        if (!compName) return;

        var rawW = compWeightEl.value.trim().replace(/,/g, ".");
        var weightVal = null;
        if (rawW !== "") {
          if (!/^\d+(\.\d+)?$/.test(rawW)) {
            showToast("Trọng số (%) không hợp lệ");
            compWeightEl.focus();
            return;
          }
          weightVal = parseFloat(rawW);
          if (isNaN(weightVal) || weightVal < 0 || weightVal > 100) {
            showToast("Trọng số (%) phải từ 0 đến 100");
            compWeightEl.focus();
            return;
          }
          weightVal = Math.round(weightVal * 100) / 100;
        }

        var rawS = compScoreEl.value.trim();
        var scoreVal = null;
        if (rawS !== "") {
          scoreVal = G.parseScore10(rawS);
          if (scoreVal === null) {
            showToast("Điểm thành phần phải từ 0 đến 10 (VD: 8,5)");
            compScoreEl.focus();
            return;
          }
        }

        fCourse.components.push({
          id: S.uid("cp"),
          name: compName,
          weight: weightVal,
          score: scoreVal,
        });

        expandedCourseIds[fCourseId] = true;
        syncCourseFromComponents(fCourse);
        persist();
        renderKpiStrip();
        renderPlannerTab();
        showToast("Đã thêm cột " + compName);
      }
    });

    // Delegated changes (inline course edits, goal inputs, schedule pick)
    main.addEventListener("change", function (e) {
      var target = e.target;

      if (target.id === "scheduleSemSelect") {
        state.activeSemester = target.value;
        persist(true);
        renderScheduleTab();
        return;
      }

      if (target.id === "schCoursePick") {
        var cid = target.value;
        if (cid) {
          var cFound = state.courses.filter(function (c) { return c.id === cid; })[0];
          var titleEl = document.getElementById("schTitle");
          if (cFound && titleEl) titleEl.value = cFound.name;
        }
        return;
      }

      if (target.id === "schStart") {
        var endEl = document.getElementById("schEnd");
        if (endEl && Number(endEl.value) < Number(target.value)) {
          endEl.value = target.value;
        }
        return;
      }

      if (target.id === "inputTargetGpa") {
        var val = parseFloat(String(target.value).replace(/,/g, "."));
        if (isFinite(val)) {
          state.settings.targetGpa = Math.min(4.0, Math.max(0, Math.round(val * 100) / 100));
          persist();
          renderKpiStrip();
          renderGoalTab();
        }
        return;
      }

      if (target.id === "inputTotalCredits") {
        var crVal = Math.round(Number(target.value));
        if (isFinite(crVal) && crVal >= 1) {
          state.settings.totalCredits = Math.min(250, crVal);
          persist();
          renderKpiStrip();
          renderGoalTab();
        }
        return;
      }

      // Inline component row edit
      var compRow = target.closest("tr[data-comp-id]");
      if (compRow) {
        var cCourseId = compRow.getAttribute("data-comp-course-id");
        var cCompId = compRow.getAttribute("data-comp-id");
        var cField = target.getAttribute("data-comp-field");
        var cCourse = findCourseById(cCourseId);
        if (!cCourse || !Array.isArray(cCourse.components) || !cField) return;
        var compItem = null;
        for (var k = 0; k < cCourse.components.length; k++) {
          if (cCourse.components[k].id === cCompId) {
            compItem = cCourse.components[k];
            break;
          }
        }
        if (!compItem) return;

        if (cField === "name") {
          var nm = target.value.trim();
          if (nm) compItem.name = nm;
        } else if (cField === "weight") {
          var wStr = target.value.trim().replace(/,/g, ".");
          if (wStr === "") {
            compItem.weight = null;
          } else if (!/^\d+(\.\d+)?$/.test(wStr) || parseFloat(wStr) < 0 || parseFloat(wStr) > 100) {
            showToast("Trọng số (%) phải từ 0 đến 100");
            target.value = compItem.weight !== null && compItem.weight !== undefined ? String(compItem.weight) : "";
            return;
          } else {
            compItem.weight = Math.round(parseFloat(wStr) * 100) / 100;
          }
        } else if (cField === "score") {
          var sStr = target.value.trim();
          if (sStr === "") {
            compItem.score = null;
          } else {
            var sParsed = G.parseScore10(sStr);
            if (sParsed === null) {
              showToast("Điểm phải nằm trong khoảng 0 đến 10");
              target.value = compItem.score !== null && compItem.score !== undefined ? String(compItem.score) : "";
              return;
            }
            compItem.score = sParsed;
          }
        }

        syncCourseFromComponents(cCourse);
        persist();
        renderKpiStrip();
        renderPlannerTab();
        return;
      }

      // Inline course row edit
      var row = target.closest("tr[data-course-id]");
      if (!row) return;
      var courseId = row.getAttribute("data-course-id");
      var field = target.getAttribute("data-field");
      if (!field) return;

      var course = null;
      for (var i = 0; i < state.courses.length; i++) {
        if (state.courses[i].id === courseId) {
          course = state.courses[i];
          break;
        }
      }
      if (!course) return;

      if (field === "name") {
        var newName = target.value.trim();
        if (newName) course.name = newName;
      } else if (field === "code") {
        course.code = target.value.trim().toUpperCase();
      } else if (field === "credits") {
        course.credits = Math.max(0, Math.min(20, Number(target.value) || 0));
      } else if (field === "actualScore") {
        var raw = target.value.trim();
        if (raw === "") {
          course.actualScore = null;
        } else {
          var parsed = G.parseScore10(raw);
          if (parsed === null) {
            showToast("Điểm phải nằm trong khoảng 0 đến 10");
            target.value = course.actualScore !== null ? String(course.actualScore) : "";
            return;
          }
          course.actualScore = parsed;
        }
      } else if (field === "targetLetter") {
        course.targetLetter = target.value;
      } else if (field === "excludeFromGpa") {
        course.excludeFromGpa = Boolean(target.checked);
      } else if (field === "semester") {
        course.semester = target.value;
        showToast("Đã chuyển " + course.name + " sang kỳ " + target.value);
      }

      persist();
      renderKpiStrip();
      renderPlannerTab();
    });

    // Live converter input & course autocomplete
    main.addEventListener("input", function (e) {
      if (e.target.id === "newCourseName" || e.target.id === "newCourseCode") {
        var box = document.getElementById("courseSuggestBox");
        if (box && C) {
          box.innerHTML = buildSuggestListHtml(e.target.value);
          box.classList.add("open");
        }
        return;
      }

      if (e.target.id === "convInput") {
        converterInput = e.target.value;
        var converted = G.convertScore10(converterInput);
        var activeLetter = converted ? converted.letter : null;
        selectedConverterLetter = activeLetter;

        var resArea = document.getElementById("convResultArea");
        if (resArea) {
          if (converted) {
            resArea.innerHTML =
              '<div class="conv-result-box">' +
                '<div class="small muted">Kết quả quy đổi cho điểm <strong>' + converted.score10 + "</strong></div>" +
                '<div class="conv-result-grid">' +
                  '<div class="conv-stat"><span>Thang 4</span><strong>' + G.formatNumber(converted.gpa4, 1) + "</strong></div>" +
                  '<div class="conv-stat"><span>Thang chữ</span><strong>' + converted.letter + "</strong></div>" +
                  '<div class="conv-stat"><span>Xếp loại</span><strong><span class="badge ' + converted.badgeClass + '">' + converted.label + "</span></strong></div>" +
                "</div>" +
                '<p class="small muted mt-12 mb-0">Khoảng điểm áp dụng: ' + converted.rangeText + "</p>" +
              "</div>";
          } else if (converterInput.trim() !== "") {
            resArea.innerHTML = '<div class="conv-result-box"><span class="badge badge-f">Điểm không hợp lệ — nhập số từ 0 đến 10</span></div>';
          } else {
            resArea.innerHTML = '<div class="conv-result-box"><span class="muted small">Nhập điểm hệ 10 phía trên (hỗ trợ cả dấu phẩy như <strong>8,5</strong> hoặc dấu chấm <strong>8.5</strong>).</span></div>';
          }
        }

        var rows = document.querySelectorAll('#tab-converter tr[data-action="pick-grade-row"]');
        for (var i = 0; i < rows.length; i++) {
          rows[i].classList.toggle("row-highlight", rows[i].getAttribute("data-letter") === activeLetter);
        }
      }
    });

    // Open autocomplete on focus inside course name input
    main.addEventListener("focusin", function (e) {
      if (e.target.id === "newCourseName") {
        var box = document.getElementById("courseSuggestBox");
        if (box && C) {
          box.innerHTML = buildSuggestListHtml(e.target.value);
          box.classList.add("open");
        }
      }
    });

    // Close autocomplete dropdown on outside click
    document.addEventListener("click", function (e) {
      if (!e.target.closest(".autocomplete-wrap")) {
        var box = document.getElementById("courseSuggestBox");
        if (box) box.classList.remove("open");
      }
    });

    // Close modal / autocomplete on Escape
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        if (catalogModalOpen) {
          catalogModalOpen = false;
          renderCatalogModal();
        }
        var box = document.getElementById("courseSuggestBox");
        if (box) box.classList.remove("open");
      }
    });
  }

  function init() {
    bindGlobalEvents();
    persist(true);
    renderAll();
  }

  window.BKalc.App = {
    init: init,
    renderAll: renderAll,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

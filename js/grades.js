(function () {
  window.BKalc = window.BKalc || {};

  // Bảng quy đổi chính xác theo hình ảnh người dùng cung cấp
  var GRADE_TABLE = [
    {
      letter: "A+",
      gpa4: 4.0,
      min: 9.5,
      max: 10.0,
      maxInclusive: true,
      midScore10: 9.75,
      rangeText: "Từ 9,5 đến 10,0",
      shortRange: "9,5 – 10,0",
      passed: true,
      label: "Đạt",
      badgeClass: "badge-a",
    },
    {
      letter: "A",
      gpa4: 4.0,
      min: 8.5,
      max: 9.5,
      maxInclusive: false,
      midScore10: 9.0,
      rangeText: "Từ 8,5 đến dưới 9,5",
      shortRange: "8,5 – 9,49",
      passed: true,
      label: "Đạt",
      badgeClass: "badge-a",
    },
    {
      letter: "B+",
      gpa4: 3.5,
      min: 8.0,
      max: 8.5,
      maxInclusive: false,
      midScore10: 8.2,
      rangeText: "Từ 8,0 đến dưới 8,5",
      shortRange: "8,0 – 8,49",
      passed: true,
      label: "Đạt",
      badgeClass: "badge-b",
    },
    {
      letter: "B",
      gpa4: 3.0,
      min: 7.0,
      max: 8.0,
      maxInclusive: false,
      midScore10: 7.5,
      rangeText: "Từ 7,0 đến dưới 8,0",
      shortRange: "7,0 – 7,99",
      passed: true,
      label: "Đạt",
      badgeClass: "badge-b",
    },
    {
      letter: "C+",
      gpa4: 2.5,
      min: 6.5,
      max: 7.0,
      maxInclusive: false,
      midScore10: 6.75,
      rangeText: "Từ 6,5 đến dưới 7,0",
      shortRange: "6,5 – 6,99",
      passed: true,
      label: "Đạt",
      badgeClass: "badge-c",
    },
    {
      letter: "C",
      gpa4: 2.0,
      min: 5.5,
      max: 6.5,
      maxInclusive: false,
      midScore10: 6.0,
      rangeText: "Từ 5,5 đến dưới 6,5",
      shortRange: "5,5 – 6,49",
      passed: true,
      label: "Đạt",
      badgeClass: "badge-c",
    },
    {
      letter: "D+",
      gpa4: 1.5,
      min: 5.0,
      max: 5.5,
      maxInclusive: false,
      midScore10: 5.25,
      rangeText: "Từ 5,0 đến dưới 5,5",
      shortRange: "5,0 – 5,49",
      passed: true,
      label: "Đạt",
      badgeClass: "badge-d",
    },
    {
      letter: "D",
      gpa4: 1.0,
      min: 4.0,
      max: 5.0,
      maxInclusive: false,
      midScore10: 4.5,
      rangeText: "Từ 4,0 đến dưới 5,0",
      shortRange: "4,0 – 4,99",
      passed: true,
      label: "Đạt",
      badgeClass: "badge-d",
    },
    {
      letter: "F",
      gpa4: 0.0,
      min: 0.0,
      max: 4.0,
      maxInclusive: false,
      midScore10: 2.0,
      rangeText: "< 4,0",
      shortRange: "0 – 3,99",
      passed: false,
      label: "Không đạt",
      badgeClass: "badge-f",
    },
  ];

  // Các mức điểm mong muốn (mặc định chỉ liệt kê mức Đạt)
  var TARGET_LETTERS = ["A+", "A", "B+", "B", "C+", "C", "D+", "D"];

  // Bảng khung giờ 14 tiết HCMUT (06:00 – 19:50)
  var PERIOD_TIMES = [
    { period: 1, start: "06:00", end: "06:50" },
    { period: 2, start: "07:00", end: "07:50" },
    { period: 3, start: "08:00", end: "08:50" },
    { period: 4, start: "09:00", end: "09:50" },
    { period: 5, start: "10:00", end: "10:50" },
    { period: 6, start: "11:00", end: "11:50" },
    { period: 7, start: "12:00", end: "12:50" },
    { period: 8, start: "13:00", end: "13:50" },
    { period: 9, start: "14:00", end: "14:50" },
    { period: 10, start: "15:00", end: "15:50" },
    { period: 11, start: "16:00", end: "16:50" },
    { period: 12, start: "17:00", end: "17:50" },
    { period: 13, start: "18:00", end: "18:50" },
    { period: 14, start: "19:00", end: "19:50" },
  ];

  var DAYS = [
    { value: 2, label: "Thứ 2", short: "T2" },
    { value: 3, label: "Thứ 3", short: "T3" },
    { value: 4, label: "Thứ 4", short: "T4" },
    { value: 5, label: "Thứ 5", short: "T5" },
    { value: 6, label: "Thứ 6", short: "T6" },
    { value: 7, label: "Thứ 7", short: "T7" },
    { value: 8, label: "Chủ Nhật", short: "CN" },
  ];

  var COURSE_COLORS = [
    { border: "#111111", bg: "#f2f2f2", text: "#111111" },
    { border: "#333333", bg: "#e8e8e8", text: "#1a1a1a" },
    { border: "#4d4d4d", bg: "#f7f7f7", text: "#1f1f1f" },
    { border: "#262626", bg: "#e3e3e3", text: "#111111" },
    { border: "#595959", bg: "#efefef", text: "#262626" },
    { border: "#404040", bg: "#f4f4f4", text: "#1a1a1a" },
    { border: "#666666", bg: "#ebebeb", text: "#222222" },
    { border: "#1f1f1f", bg: "#f9f9f9", text: "#111111" },
  ];

  function parseScore10(raw) {
    if (raw === null || raw === undefined) return null;
    if (typeof raw === "number") {
      if (isNaN(raw) || !isFinite(raw) || raw < 0 || raw > 10) return null;
      return Math.round(raw * 100) / 100;
    }
    var cleaned = String(raw).trim().replace(/,/g, ".");
    if (cleaned === "") return null;
    if (!/^\d+(\.\d+)?$/.test(cleaned)) return null;
    var num = parseFloat(cleaned);
    if (isNaN(num) || num < 0 || num > 10) return null;
    return Math.round(num * 100) / 100;
  }

  function convertScore10(score10) {
    var s = parseScore10(score10);
    if (s === null) return null;
    for (var i = 0; i < GRADE_TABLE.length; i++) {
      var row = GRADE_TABLE[i];
      var matchMax = row.maxInclusive ? s <= row.max : s < row.max;
      if (s >= row.min && matchMax) {
        return {
          score10: s,
          letter: row.letter,
          gpa4: row.gpa4,
          passed: row.passed,
          label: row.label,
          rangeText: row.rangeText,
          shortRange: row.shortRange,
          badgeClass: row.badgeClass,
        };
      }
    }
    return null;
  }

  function getGradeByLetter(letter) {
    if (!letter) return null;
    var upper = String(letter).trim().toUpperCase();
    for (var i = 0; i < GRADE_TABLE.length; i++) {
      if (GRADE_TABLE[i].letter === upper) {
        return GRADE_TABLE[i];
      }
    }
    return null;
  }

  function suggestLetterForGpa4(neededGpa4) {
    if (neededGpa4 <= 0) return { letter: "D", rangeText: "Chỉ cần Đạt (≥ 4,0)" };
    if (neededGpa4 > 4.0) return { letter: "—", rangeText: "Vượt quá tối đa 4,0" };
    // Tìm mức điểm chữ thấp nhất có gpa4 >= neededGpa4
    for (var i = GRADE_TABLE.length - 1; i >= 0; i--) {
      if (GRADE_TABLE[i].gpa4 >= neededGpa4 - 1e-9 && GRADE_TABLE[i].passed) {
        if (GRADE_TABLE[i].letter === "A+") continue;
        return {
          letter: GRADE_TABLE[i].letter,
          rangeText: GRADE_TABLE[i].rangeText,
          gpa4: GRADE_TABLE[i].gpa4,
        };
      }
    }
    return { letter: "A", rangeText: "Từ 8,5 trở lên", gpa4: 4.0 };
  }

  function classifyGpa4(gpa4) {
    if (gpa4 === null || gpa4 === undefined || isNaN(gpa4)) {
      return { text: "Chưa có điểm", badgeClass: "badge-muted" };
    }
    if (gpa4 >= 3.6) return { text: "Xuất sắc", badgeClass: "badge-a" };
    if (gpa4 >= 3.2) return { text: "Giỏi", badgeClass: "badge-b" };
    if (gpa4 >= 2.5) return { text: "Khá", badgeClass: "badge-c" };
    if (gpa4 >= 2.0) return { text: "Trung bình", badgeClass: "badge-d" };
    return { text: "Yếu / Cảnh báo", badgeClass: "badge-f" };
  }

  // Sinh đủ 18 học kỳ cho 6 năm học (261 → 313)
  function generateSemesters() {
    var list = [];
    for (var y = 0; y < 6; y++) {
      var startYear = 2026 + y;
      var prefix = String(startYear).slice(-2);
      var yearIndex = y + 1;
      for (var t = 1; t <= 3; t++) {
        var code = prefix + String(t);
        var termLabel = t === 3 ? "HK Hè" : "HK" + t;
        var fullTermLabel = t === 3 ? "Học kỳ hè" : "Học kỳ " + t;
        list.push({
          code: code,
          yearIndex: yearIndex,
          academicYear: startYear + "–" + (startYear + 1),
          term: t,
          termLabel: termLabel,
          fullLabel: "Kỳ " + code + " (" + fullTermLabel + ", " + startYear + "–" + (startYear + 1) + ")",
        });
      }
    }
    return list;
  }

  function formatNumber(num, digits) {
    if (num === null || num === undefined || isNaN(num)) return "—";
    return Number(num).toFixed(digits === undefined ? 2 : digits);
  }

  function computeSemesterStats(courses, semesterCode) {
    var items = courses.filter(function (c) {
      return c.semester === semesterCode;
    });

    var totalCreditsAll = 0;
    var actualWeighted4 = 0;
    var actualWeighted10 = 0;
    var actualGpaCredits = 0;
    var passedCreditsAll = 0;

    var projWeighted4 = 0;
    var projWeighted10 = 0;
    var projGpaCredits = 0;

    for (var i = 0; i < items.length; i++) {
      var c = items[i];
      var cr = Number(c.credits) || 0;
      totalCreditsAll += cr;

      var hasActual = c.actualScore !== null && c.actualScore !== undefined;
      if (hasActual) {
        var g = convertScore10(c.actualScore);
        if (g) {
          if (g.passed) passedCreditsAll += cr;
          if (!c.excludeFromGpa) {
            actualWeighted4 += g.gpa4 * cr;
            actualWeighted10 += g.score10 * cr;
            actualGpaCredits += cr;

            projWeighted4 += g.gpa4 * cr;
            projWeighted10 += g.score10 * cr;
            projGpaCredits += cr;
          }
        }
      } else if (!c.excludeFromGpa && c.targetLetter) {
        var tg = getGradeByLetter(c.targetLetter);
        if (tg) {
          projWeighted4 += tg.gpa4 * cr;
          projWeighted10 += tg.midScore10 * cr;
          projGpaCredits += cr;
        }
      }
    }

    return {
      count: items.length,
      totalCreditsAll: totalCreditsAll,
      passedCreditsAll: passedCreditsAll,
      actualGpaCredits: actualGpaCredits,
      actualGpa4: actualGpaCredits > 0 ? actualWeighted4 / actualGpaCredits : null,
      actualGpa10: actualGpaCredits > 0 ? actualWeighted10 / actualGpaCredits : null,
      projGpaCredits: projGpaCredits,
      projGpa4: projGpaCredits > 0 ? projWeighted4 / projGpaCredits : null,
      projGpa10: projGpaCredits > 0 ? projWeighted10 / projGpaCredits : null,
    };
  }

  function calculateGoalScenario(currentWeighted4, countedCredits, targetGpa, totalGradCredits) {
    var total = Math.max(1, Number(totalGradCredits) || 132);
    var target = Math.min(4.0, Math.max(0, Number(targetGpa) || 3.2));
    var remaining = Math.max(0, total - countedCredits);
    var currentGpa = countedCredits > 0 ? currentWeighted4 / countedCredits : null;

    if (remaining === 0) {
      var achieved = currentGpa !== null && currentGpa + 1e-9 >= target;
      return {
        currentGpa: currentGpa,
        countedCredits: countedCredits,
        remainingCredits: 0,
        requiredGpa4: null,
        status: achieved ? "achieved" : "missed",
        statusLabel: achieved ? "Đã đạt mục tiêu!" : "Đã đủ tín chỉ nhưng chưa đạt mục tiêu",
        colorClass: achieved ? "ok" : "bad",
        suggestion: null,
      };
    }

    var required = (target * total - currentWeighted4) / remaining;
    var status = "feasible";
    var statusLabel = "Khả thi";
    var colorClass = "ok";

    if (required <= 0) {
      status = "achieved";
      statusLabel = "Đã vượt mục tiêu (chỉ cần qua môn)";
      colorClass = "ok";
    } else if (required > 4.0001) {
      status = "impossible";
      statusLabel = "Không khả thi (> 4,0)";
      colorClass = "bad";
    } else if (required >= 3.6) {
      status = "hard";
      statusLabel = "Rất thử thách (cần gần như toàn A)";
      colorClass = "hard";
    } else if (required >= 3.2) {
      status = "effort";
      statusLabel = "Cần cố gắng cao";
      colorClass = "warn";
    } else {
      status = "feasible";
      statusLabel = "Rất khả thi";
      colorClass = "ok";
    }

    return {
      currentGpa: currentGpa,
      countedCredits: countedCredits,
      remainingCredits: remaining,
      requiredGpa4: required,
      status: status,
      statusLabel: statusLabel,
      colorClass: colorClass,
      suggestion: suggestLetterForGpa4(required),
    };
  }

  function computeMetrics(courses, settings) {
    var totalCreditsPlannedAll = 0;
    var passedCreditsAll = 0;
    var passedGpaCredits = 0;
    var failedCredits = 0;
    var excludedCredits = 0;

    var actualWeighted4 = 0;
    var actualWeighted10 = 0;
    var actualGpaCredits = 0;

    var projWeighted4 = 0;
    var projWeighted10 = 0;
    var projGpaCredits = 0;
    var plannedGpaCredits = 0;

    for (var i = 0; i < courses.length; i++) {
      var c = courses[i];
      var cr = Number(c.credits) || 0;
      totalCreditsPlannedAll += cr;

      if (c.excludeFromGpa) {
        excludedCredits += cr;
      }

      var hasActual = c.actualScore !== null && c.actualScore !== undefined;
      if (hasActual) {
        var g = convertScore10(c.actualScore);
        if (g) {
          if (g.passed) {
            passedCreditsAll += cr;
            if (!c.excludeFromGpa) passedGpaCredits += cr;
          } else {
            failedCredits += cr;
          }

          if (!c.excludeFromGpa) {
            actualWeighted4 += g.gpa4 * cr;
            actualWeighted10 += g.score10 * cr;
            actualGpaCredits += cr;

            projWeighted4 += g.gpa4 * cr;
            projWeighted10 += g.score10 * cr;
            projGpaCredits += cr;
          }
        }
      } else if (!c.excludeFromGpa) {
        plannedGpaCredits += cr;
        if (c.targetLetter) {
          var tg = getGradeByLetter(c.targetLetter);
          if (tg) {
            projWeighted4 += tg.gpa4 * cr;
            projWeighted10 += tg.midScore10 * cr;
            projGpaCredits += cr;
          }
        }
      }
    }

    var actualGpa4 = actualGpaCredits > 0 ? actualWeighted4 / actualGpaCredits : null;
    var actualGpa10 = actualGpaCredits > 0 ? actualWeighted10 / actualGpaCredits : null;
    var projGpa4 = projGpaCredits > 0 ? projWeighted4 / projGpaCredits : null;
    var projGpa10 = projGpaCredits > 0 ? projWeighted10 / projGpaCredits : null;

    var targetGpa = settings && settings.targetGpa !== undefined ? Number(settings.targetGpa) : 3.2;
    var totalGradCredits = settings && settings.totalCredits !== undefined ? Number(settings.totalCredits) : 132;

    return {
      totalCourses: courses.length,
      totalCreditsPlannedAll: totalCreditsPlannedAll,
      passedCreditsAll: passedCreditsAll,
      passedGpaCredits: passedGpaCredits,
      failedCredits: failedCredits,
      excludedCredits: excludedCredits,
      plannedGpaCredits: plannedGpaCredits,

      actualGpaCredits: actualGpaCredits,
      actualWeighted4: actualWeighted4,
      actualGpa4: actualGpa4,
      actualGpa10: actualGpa10,
      actualRank: classifyGpa4(actualGpa4),

      projGpaCredits: projGpaCredits,
      projWeighted4: projWeighted4,
      projGpa4: projGpa4,
      projGpa10: projGpa10,
      projRank: classifyGpa4(projGpa4),

      delta4: actualGpa4 !== null && projGpa4 !== null ? projGpa4 - actualGpa4 : null,

      goalFromActual: calculateGoalScenario(actualWeighted4, actualGpaCredits, targetGpa, totalGradCredits),
      goalFromProjected: calculateGoalScenario(projWeighted4, projGpaCredits, targetGpa, totalGradCredits),
    };
  }

  function detectConflicts(scheduleItems) {
    var conflictIds = {};
    var pairs = [];

    for (var i = 0; i < scheduleItems.length; i++) {
      for (var j = i + 1; j < scheduleItems.length; j++) {
        var a = scheduleItems[i];
        var b = scheduleItems[j];
        if (Number(a.day) !== Number(b.day)) continue;
        var aStart = Number(a.startPeriod);
        var aEnd = Number(a.endPeriod);
        var bStart = Number(b.startPeriod);
        var bEnd = Number(b.endPeriod);
        if (aStart <= bEnd && bStart <= aEnd) {
          conflictIds[a.id] = true;
          conflictIds[b.id] = true;
          var overlapStart = Math.max(aStart, bStart);
          var overlapEnd = Math.min(aEnd, bEnd);
          pairs.push({
            a: a,
            b: b,
            day: Number(a.day),
            overlapText: overlapStart === overlapEnd ? "Tiết " + overlapStart : "Tiết " + overlapStart + "–" + overlapEnd,
          });
        }
      }
    }

    return { conflictIds: conflictIds, pairs: pairs };
  }

  function isComponentModeActive(components) {
    if (!Array.isArray(components) || components.length === 0) return false;
    for (var i = 0; i < components.length; i++) {
      var comp = components[i];
      var w = comp.weight === null || comp.weight === undefined || comp.weight === "" ? 0 : Number(comp.weight);
      var hasWeight = isFinite(w) && w > 0;
      var hasScore = comp.score !== null && comp.score !== undefined && comp.score !== "";
      if (hasWeight || hasScore) return true;
    }
    return false;
  }

  function round1Hcmut(val) {
    return Math.min(10, Math.max(0, Math.round(val * 10 + 1e-9) / 10));
  }

  function computeComponentSummary(components, targetLetter) {
    var list = Array.isArray(components) ? components : [];
    var declaredWeight = 0;
    var scoredWeight = 0;
    var earnedPoints = 0;
    var activeMode = isComponentModeActive(list);

    for (var i = 0; i < list.length; i++) {
      var comp = list[i];
      var wRaw = comp.weight === null || comp.weight === undefined || comp.weight === "" ? 0 : Number(comp.weight);
      var w = isFinite(wRaw) && wRaw > 0 ? wRaw : 0;
      declaredWeight += w;

      var sc = parseScore10(comp.score);
      if (sc !== null && w > 0) {
        scoredWeight += w;
        earnedPoints += (sc * w) / 100;
      }
    }

    declaredWeight = Math.round(declaredWeight * 100) / 100;
    scoredWeight = Math.round(scoredWeight * 100) / 100;
    earnedPoints = Math.round(earnedPoints * 10000) / 10000;

    var isOverWeight = declaredWeight > 100.001;
    var isComplete =
      !isOverWeight &&
      Math.abs(declaredWeight - 100) < 0.001 &&
      Math.abs(scoredWeight - 100) < 0.001;

    var tempAvg10 = scoredWeight > 0 ? Math.round((earnedPoints / (scoredWeight / 100)) * 100) / 100 : null;
    var rawTotal10 = isComplete ? Math.round(earnedPoints * 100) / 100 : null;
    var finalScore10 = isComplete ? round1Hcmut(earnedPoints) : null;
    var converted = finalScore10 !== null ? convertScore10(finalScore10) : null;

    var remainingWeight = 0;
    var maxPossible10 = null;
    var maxPossibleGrade = null;
    var targetSuggestion = null;

    if (!isOverWeight && scoredWeight < 100 - 0.001) {
      remainingWeight = Math.round((100 - scoredWeight) * 100) / 100;
      maxPossible10 = round1Hcmut(earnedPoints + (remainingWeight / 100) * 10);
      maxPossibleGrade = convertScore10(maxPossible10);

      var tg = targetLetter ? getGradeByLetter(targetLetter) : null;
      if (tg) {
        var neededAvg = (tg.min - earnedPoints) / (remainingWeight / 100);
        if (neededAvg <= 0.0001) {
          targetSuggestion = {
            letter: tg.letter,
            min10: tg.min,
            status: "guaranteed",
            neededAvg10: 0,
            text: "Đã chắc chắn đạt mức " + tg.letter + " (≥ " + formatNumber(tg.min, 1) + ")",
          };
        } else if (neededAvg > 10.0001) {
          targetSuggestion = {
            letter: tg.letter,
            min10: tg.min,
            status: "impossible",
            neededAvg10: Math.round(neededAvg * 100) / 100,
            text:
              "Không thể đạt " + tg.letter + " (≥ " + formatNumber(tg.min, 1) + ")" +
              " — tối đa có thể đạt " + formatNumber(maxPossible10, 1) +
              (maxPossibleGrade ? " (" + maxPossibleGrade.letter + ")" : ""),
          };
        } else {
          var roundedNeed = Math.round(neededAvg * 100) / 100;
          targetSuggestion = {
            letter: tg.letter,
            min10: tg.min,
            status: "needed",
            neededAvg10: roundedNeed,
            text:
              "Cần trung bình ≥ " + formatNumber(roundedNeed, 2) +
              " cho " + remainingWeight + "% còn lại để đạt " + tg.letter +
              " (≥ " + formatNumber(tg.min, 1) + ")",
          };
        }
      }
    }

    return {
      activeMode: activeMode,
      count: list.length,
      declaredWeight: declaredWeight,
      scoredWeight: scoredWeight,
      earnedPoints: earnedPoints,
      tempAvg10: tempAvg10,
      isOverWeight: isOverWeight,
      isComplete: isComplete,
      rawTotal10: rawTotal10,
      finalScore10: finalScore10,
      converted: converted,
      remainingWeight: remainingWeight,
      maxPossible10: maxPossible10,
      maxPossibleGrade: maxPossibleGrade,
      targetSuggestion: targetSuggestion,
    };
  }

  window.BKalc.Grades = {
    GRADE_TABLE: GRADE_TABLE,
    TARGET_LETTERS: TARGET_LETTERS,
    PERIOD_TIMES: PERIOD_TIMES,
    DAYS: DAYS,
    COURSE_COLORS: COURSE_COLORS,
    parseScore10: parseScore10,
    convertScore10: convertScore10,
    getGradeByLetter: getGradeByLetter,
    suggestLetterForGpa4: suggestLetterForGpa4,
    classifyGpa4: classifyGpa4,
    generateSemesters: generateSemesters,
    formatNumber: formatNumber,
    computeSemesterStats: computeSemesterStats,
    calculateGoalScenario: calculateGoalScenario,
    computeMetrics: computeMetrics,
    detectConflicts: detectConflicts,
    isComponentModeActive: isComponentModeActive,
    round1Hcmut: round1Hcmut,
    computeComponentSummary: computeComponentSummary,
  };
})();

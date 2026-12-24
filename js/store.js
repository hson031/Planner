(function () {
  window.BKalc = window.BKalc || {};

  var STORAGE_KEY = "bkalc_planner_v1";

  function uid(prefix) {
    return (prefix || "id") + "_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7);
  }

  function getDefaultState() {
    return {
      activeTab: "planner",
      activeSemester: "261",
      plannerView: "semester",
      settings: {
        targetGpa: 3.2,
        totalCredits: 132,
      },
      courses: [],
      schedules: [],
    };
  }

  function getSampleData() {
    var c1 = "sample_gt1";
    var c2 = "sample_dstt";
    var c3 = "sample_nmdt";
    var c4 = "sample_gdtc1";
    var c5 = "sample_gt2";
    var c6 = "sample_vl1";

    return {
      activeTab: "planner",
      activeSemester: "261",
      plannerView: "semester",
      settings: {
        targetGpa: 3.2,
        totalCredits: 132,
      },
      courses: [
        {
          id: c1,
          semester: "261",
          name: "Giải tích 1",
          code: "MT1003",
          credits: 4,
          excludeFromGpa: false,
          actualScore: 8.6,
          targetLetter: "A",
          colorIndex: 0,
          components: [],
        },
        {
          id: c2,
          semester: "261",
          name: "Đại số tuyến tính",
          code: "MT1007",
          credits: 3,
          excludeFromGpa: false,
          actualScore: 8.1,
          targetLetter: "B+",
          colorIndex: 1,
          components: [],
        },
        {
          id: c3,
          semester: "261",
          name: "Nhập môn Điện toán",
          code: "CO1005",
          credits: 3,
          excludeFromGpa: false,
          actualScore: 9.2,
          targetLetter: "A",
          colorIndex: 2,
          components: [],
        },
        {
          id: c4,
          semester: "261",
          name: "Giáo dục thể chất 1",
          code: "PE1001",
          credits: 1,
          excludeFromGpa: true,
          actualScore: 7.5,
          targetLetter: "B",
          colorIndex: 5,
          components: [],
        },
        {
          id: c5,
          semester: "262",
          name: "Giải tích 2",
          code: "MT1005",
          credits: 4,
          excludeFromGpa: false,
          actualScore: null,
          targetLetter: "A",
          colorIndex: 3,
          components: [],
        },
        {
          id: c6,
          semester: "262",
          name: "Vật lý 1",
          code: "PH1003",
          credits: 4,
          excludeFromGpa: false,
          actualScore: null,
          targetLetter: "B+",
          colorIndex: 6,
          components: [],
        },
      ],
      schedules: [
        {
          id: "sch_1",
          semester: "261",
          courseId: c1,
          title: "Giải tích 1",
          day: 2,
          startPeriod: 2,
          endPeriod: 3,
          room: "H1-201",
          colorIndex: 0,
        },
        {
          id: "sch_2",
          semester: "261",
          courseId: c2,
          title: "Đại số tuyến tính",
          day: 3,
          startPeriod: 4,
          endPeriod: 6,
          room: "H2-304",
          colorIndex: 1,
        },
        {
          id: "sch_3",
          semester: "261",
          courseId: c3,
          title: "Nhập môn Điện toán",
          day: 4,
          startPeriod: 8,
          endPeriod: 9,
          room: "H6-402",
          colorIndex: 2,
        },
        {
          id: "sch_4",
          semester: "261",
          courseId: c4,
          title: "Giáo dục thể chất 1",
          day: 6,
          startPeriod: 2,
          endPeriod: 3,
          room: "Sân BK",
          colorIndex: 5,
        },
      ],
    };
  }

  function sanitizeState(raw) {
    var def = getDefaultState();
    if (!raw || typeof raw !== "object") return def;

    var validTabs = { planner: 1, goal: 1, schedule: 1, converter: 1 };
    var activeTab = validTabs[raw.activeTab] ? raw.activeTab : def.activeTab;
    var activeSemester = typeof raw.activeSemester === "string" && /^\d{3}$/.test(raw.activeSemester)
      ? raw.activeSemester
      : def.activeSemester;
    var plannerView = raw.plannerView === "roadmap" ? "roadmap" : "semester";

    var settings = {
      targetGpa: raw.settings && isFinite(Number(raw.settings.targetGpa))
        ? Math.min(4, Math.max(0, Number(raw.settings.targetGpa)))
        : def.settings.targetGpa,
      totalCredits: raw.settings && isFinite(Number(raw.settings.totalCredits))
        ? Math.max(1, Math.round(Number(raw.settings.totalCredits)))
        : def.settings.totalCredits,
    };

    var courses = Array.isArray(raw.courses) ? raw.courses.map(function (c, idx) {
      return {
        id: c.id || uid("c"),
        semester: typeof c.semester === "string" ? c.semester : "261",
        name: typeof c.name === "string" ? c.name : "Môn học",
        code: typeof c.code === "string" ? c.code : "",
        credits: Math.max(0, Math.min(20, Number(c.credits) || 0)),
        excludeFromGpa: Boolean(c.excludeFromGpa),
        actualScore: c.actualScore === null || c.actualScore === undefined || c.actualScore === ""
          ? null
          : Number(c.actualScore),
        targetLetter: typeof c.targetLetter === "string" ? c.targetLetter : "B+",
        colorIndex: typeof c.colorIndex === "number" ? c.colorIndex : idx % 8,
        components: Array.isArray(c.components) ? c.components.map(function (comp) {
          var wRaw = comp.weight === null || comp.weight === undefined || comp.weight === "" ? null : Number(comp.weight);
          var scRaw = comp.score === null || comp.score === undefined || comp.score === "" ? null : Number(comp.score);
          return {
            id: comp.id || uid("cp"),
            name: typeof comp.name === "string" ? comp.name : "Cột điểm",
            weight: wRaw !== null && isFinite(wRaw) ? Math.max(0, Math.min(100, Math.round(wRaw * 100) / 100)) : null,
            score: scRaw !== null && isFinite(scRaw) && scRaw >= 0 && scRaw <= 10 ? Math.round(scRaw * 100) / 100 : null,
          };
        }) : [],
      };
    }) : [];

    var schedules = Array.isArray(raw.schedules) ? raw.schedules.map(function (s, idx) {
      var st = Math.max(1, Math.min(14, Math.round(Number(s.startPeriod) || 1)));
      var en = Math.max(st, Math.min(14, Math.round(Number(s.endPeriod) || st)));
      return {
        id: s.id || uid("s"),
        semester: typeof s.semester === "string" ? s.semester : "261",
        courseId: s.courseId || "",
        title: typeof s.title === "string" ? s.title : "Buổi học",
        day: Math.max(2, Math.min(8, Math.round(Number(s.day) || 2))),
        startPeriod: st,
        endPeriod: en,
        room: typeof s.room === "string" ? s.room : "",
        colorIndex: typeof s.colorIndex === "number" ? s.colorIndex : idx % 8,
      };
    }) : [];

    return {
      activeTab: activeTab,
      activeSemester: activeSemester,
      plannerView: plannerView,
      settings: settings,
      courses: courses,
      schedules: schedules,
    };
  }

  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return getDefaultState();
      return sanitizeState(JSON.parse(raw));
    } catch (e) {
      return getDefaultState();
    }
  }

  function save(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      return false;
    }
  }

  function clear() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      // ignore
    }
    return getDefaultState();
  }

  window.BKalc.Store = {
    STORAGE_KEY: STORAGE_KEY,
    uid: uid,
    load: load,
    save: save,
    clear: clear,
    getDefaultState: getDefaultState,
    getSampleData: getSampleData,
  };
})();

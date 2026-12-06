// Ewha Market - Ewha Womans University colleges and majors (English + Korean)
// Used by register.html and settings.html: first a College drop-down, then a Major
// drop-down that lists only that college's majors.
//
// Load after listings-i18n.js. Gives the page:
//   EwhaMajors.picker(majorSelect)     -> { value(), setValue(id) } for a college + major pair
//   EwhaMajors.label(value)            -> "Computer Science and Engineering" / "컴퓨터공학과"
//   EwhaMajors.isValid(value)          -> true if value is a known major id
//   EwhaMajors.NO_MAJOR_TYPES          -> student types that have no Ewha department
//
// HTML: <select data-ewha-college data-major-select="major"> + <select id="major">.
// Both are filled automatically when the page loads, in the current language.
//
// What is saved in Firestore is the short major id (e.g. "cse"), so the name can be
// shown in either language. Older accounts that typed their major as free text still
// work: label() simply returns their text unchanged.
//
// Source: Ewha college and graduate school pages (ewha.ac.kr). Edit this list if a
// department is renamed; the ids must never change once students have used them.

(function () {
  "use strict";

  const COLLEGES = [
    {
      id: "liberal-arts", en: "College of Liberal Arts", ko: "인문과학대학",
      majors: [
        ["korean-lit", "Korean Language & Literature", "국어국문학과"],
        ["chinese-lit", "Chinese Language & Literature", "중어중문학과"],
        ["french-lit", "French Language & Literature", "불어불문학과"],
        ["german-lit", "German Language & Literature", "독어독문학과"],
        ["english-lit", "English Language & Literature", "영어영문학부"],
        ["history", "History", "사학과"],
        ["philosophy", "Philosophy", "철학과"],
        ["christian", "Christian Studies", "기독교학과"],
      ],
    },
    {
      id: "social-sciences", en: "College of Social Sciences", ko: "사회과학대학",
      majors: [
        ["polisci", "Political Science & International Relations", "정치외교학과"],
        ["public-admin", "Public Administration", "행정학과"],
        ["economics", "Economics", "경제학과"],
        ["library-info", "Library & Information Science", "문헌정보학과"],
        ["sociology", "Sociology", "사회학과"],
        ["social-welfare", "Social Welfare", "사회복지학과"],
        ["psychology", "Psychology", "심리학과"],
        ["consumer", "Consumer Studies", "소비자학과"],
        ["communication", "Communication & Media", "커뮤니케이션·미디어학부"],
      ],
    },
    {
      id: "natural-sciences", en: "College of Natural Sciences", ko: "자연과학대학",
      majors: [
        ["math", "Mathematics", "수학과"],
        ["statistics", "Statistics", "통계학과"],
        ["physics", "Physics", "물리학과"],
        ["chemistry", "Chemistry & Nano Science", "화학·나노과학전공"],
        ["life-sciences", "Life Sciences", "생명과학전공"],
      ],
    },
    {
      id: "ai", en: "College of Artificial Intelligence", ko: "인공지능대학",
      majors: [
        ["cse", "Computer Science and Engineering", "컴퓨터공학과"],
        ["cyber-security", "Cyber Security", "사이버보안학과"],
        ["ai", "Artificial Intelligence", "인공지능전공"],
        ["data-science", "Data Science", "데이터사이언스전공"],
      ],
    },
    {
      id: "engineering", en: "ELTEC College of Engineering", ko: "엘텍공과대학",
      majors: [
        ["electronic", "Electronic and Electrical Engineering", "전자전기공학전공"],
        ["food-eng", "Food Science and Engineering", "식품공학전공"],
        ["chem-eng", "Chemical Engineering and Materials Science", "화공신소재공학전공"],
        ["architecture", "Architecture", "건축학전공"],
        ["arch-urban", "Architectural and Urban Systems Engineering", "건축도시시스템공학전공"],
        ["environmental", "Environmental Science and Engineering", "환경공학전공"],
        ["climate-energy", "Climate and Energy Systems Engineering", "기후·에너지시스템공학전공"],
        ["mech-bio", "Mechanical and Biomedical Engineering", "휴먼기계바이오공학부"],
      ],
    },
    {
      id: "music", en: "College of Music", ko: "음악대학",
      majors: [
        ["keyboard", "Keyboard Instruments", "건반악기과"],
        ["orchestral", "Orchestral Instruments", "관현악과"],
        ["voice", "Voice", "성악과"],
        ["composition", "Composition", "작곡과"],
        ["korean-music", "Korean Music", "한국음악과"],
        ["dance", "Dance", "무용과"],
      ],
    },
    {
      id: "art-design", en: "College of Art & Design", ko: "조형예술대학",
      majors: [
        ["korean-painting", "Korean Painting", "동양화전공"],
        ["painting", "Painting", "서양화전공"],
        ["sculpture", "Sculpture", "조소전공"],
        ["ceramic", "Ceramic Arts", "도자예술전공"],
        ["design", "Design", "디자인학부"],
        ["fiber-arts", "Fiber Arts", "섬유예술전공"],
        ["fashion-design", "Fashion Design", "패션디자인전공"],
      ],
    },
    {
      id: "education", en: "College of Education", ko: "사범대학",
      majors: [
        ["education", "Education", "교육학과"],
        ["early-childhood", "Early Childhood Education", "유아교육과"],
        ["elementary", "Elementary Education", "초등교육과"],
        ["edu-tech", "Educational Technology", "교육공학과"],
        ["special-edu", "Special Education", "특수교육과"],
        ["english-edu", "English Education", "영어교육과"],
        ["social-edu", "Social Studies Education", "사회과교육과"],
        ["korean-edu", "Korean Language Education", "국어교육과"],
        ["science-edu", "Science Education", "과학교육과"],
        ["math-edu", "Mathematics Education", "수학교육과"],
      ],
    },
    {
      id: "business", en: "College of Business Administration", ko: "경영대학",
      majors: [
        ["business", "Business Administration", "경영학부"],
      ],
    },
    {
      id: "convergence", en: "College of Science & Industry Convergence", ko: "신산업융합대학",
      majors: [
        ["content", "Content Convergence", "융합콘텐츠학과"],
        ["fashion-industry", "Fashion Industry", "의류산업학과"],
        ["office-admin", "International Office Administration", "국제사무학과"],
        ["nutrition", "Nutritional Science & Food Management", "식품영양학과"],
        ["health", "Health Convergence", "융합보건학과"],
        ["kinesiology", "Kinesiology & Sports Studies", "체육과학부"],
      ],
    },
    {
      id: "medicine", en: "College of Medicine", ko: "의과대학",
      majors: [
        ["pre-med", "Pre-Medicine", "의예과"],
        ["medicine", "Medicine", "의학과"],
      ],
    },
    {
      id: "nursing", en: "College of Nursing", ko: "간호대학",
      majors: [
        ["nursing", "Nursing", "간호학전공"],
        ["global-nursing", "Global Health & Nursing", "글로벌건강간호학전공"],
      ],
    },
    {
      id: "pharmacy", en: "College of Pharmacy", ko: "약학대학",
      majors: [
        ["pharmacy", "Pharmacy", "약학부"],
      ],
    },
    {
      id: "scranton", en: "Scranton College", ko: "스크랜튼대학",
      majors: [
        ["scranton", "Scranton Honors Program (Liberal Major)", "스크랜튼학부 (자유전공)"],
        ["brain-cognitive", "Brain & Cognitive Sciences", "뇌·인지과학전공"],
        ["intl-studies", "International Studies", "국제학전공"],
        ["korean-studies", "Korean Studies", "글로벌한국학전공"],
      ],
    },
    {
      // General graduate students choose their department in the colleges above.
      // These are Ewha's separate graduate schools.
      id: "graduate-schools", en: "Graduate Schools", ko: "대학원",
      majors: [
        ["gs-international", "Graduate School of International Studies", "국제대학원"],
        ["gs-translation", "Graduate School of Translation and Interpretation", "통역번역대학원"],
        ["gs-business", "Graduate School of Business (MBA)", "경영전문대학원"],
        ["gs-law", "School of Law", "법학전문대학원"],
        ["gs-social-welfare", "Graduate School of Social Welfare", "사회복지대학원"],
        ["gs-education", "Graduate School of Education", "교육대학원"],
        ["gs-policy", "Graduate School of Policy Sciences", "정책과학대학원"],
        ["gs-design", "Graduate School of Design", "디자인대학원"],
        ["gs-data-science", "Graduate School of Data Science", "데이터사이언스대학원"],
        ["gs-theology", "Graduate School of Theology", "신학대학원"],
        ["gs-clinical-health", "Graduate School of Clinical Health Sciences", "임상보건융합대학원"],
      ],
    },
    {
      id: "other", en: "Other", ko: "기타",
      majors: [
        ["other", "Other / not listed", "기타 / 목록에 없음"],
      ],
    },
  ];

  // Exchange / visiting and language-institute students are not placed in an Ewha
  // department, so they skip the drop-downs and get one of these automatically.
  const NO_MAJOR = {
    exchange: ["exchange", "Exchange / Visiting Student", "교환·방문학생"],
    language: ["language-program", "Korean Language Program", "언어교육원"],
  };

  // major id -> { en, ko, college }
  const BY_ID = {};
  COLLEGES.forEach(function (college) {
    college.majors.forEach(function (major) {
      BY_ID[major[0]] = { en: major[1], ko: major[2], college: college.id };
    });
  });
  Object.keys(NO_MAJOR).forEach(function (type) {
    const major = NO_MAJOR[type];
    BY_ID[major[0]] = { en: major[1], ko: major[2], college: "" };
  });

  function lang() {
    return window.EwhaI18n && window.EwhaI18n.currentLang() === "ko" ? "ko" : "en";
  }

  function t(key, fallback) {
    if (!window.EwhaI18n) return fallback;
    const text = window.EwhaI18n.t(key);
    return text === key ? fallback : text;
  }

  function isValid(value) {
    return Object.prototype.hasOwnProperty.call(BY_ID, value);
  }

  // Name in the current language. Old free-text majors are returned as they are.
  function label(value) {
    if (!value) return "";
    return isValid(value) ? BY_ID[value][lang()] : String(value);
  }

  function option(value, text) {
    const element = document.createElement("option");
    element.value = value;
    element.textContent = text;
    return element;
  }

  /* ---------- College + Major pair ---------- */

  // collegeSelect lists the colleges; majorSelect lists the chosen college's majors.
  // The major id is what the form reads and saves (majorSelect.value).
  function createPicker(collegeSelect, majorSelect) {
    let legacy = ""; // an old free-text major, kept so it is not lost

    function renderColleges() {
      const current = collegeSelect.value;
      const l = lang();
      collegeSelect.textContent = "";
      collegeSelect.appendChild(option("", t("register.college.placeholder", "Select your college")));
      if (legacy) collegeSelect.appendChild(option("legacy", t("register.college.current", "Current major")));
      COLLEGES.forEach(function (college) {
        collegeSelect.appendChild(option(college.id, college[l]));
      });
      collegeSelect.value = current;
    }

    function renderMajors(keep) {
      const current = keep || "";
      const collegeId = collegeSelect.value;
      const l = lang();
      majorSelect.textContent = "";

      if (!collegeId) {
        majorSelect.appendChild(option("", t("register.major.chooseCollege", "Choose your college first")));
        majorSelect.disabled = true;
        return;
      }

      majorSelect.disabled = false;
      majorSelect.appendChild(option("", t("register.major.placeholder", "Select your major")));

      if (collegeId === "legacy") {
        majorSelect.appendChild(option(legacy, legacy));
      } else {
        const college = COLLEGES.find(function (c) { return c.id === collegeId; });
        (college ? college.majors : []).forEach(function (major) {
          majorSelect.appendChild(option(major[0], l === "ko" ? major[2] : major[1]));
        });
      }

      majorSelect.value = current;
      if (majorSelect.value !== current) majorSelect.value = "";
    }

    function setValue(value) {
      const id = value || "";
      legacy = id && !isValid(id) ? id : "";
      renderColleges();
      if (legacy) collegeSelect.value = "legacy";
      else collegeSelect.value = id && BY_ID[id].college ? BY_ID[id].college : "";
      renderMajors(id);
    }

    collegeSelect.addEventListener("change", function () {
      renderMajors("");
      majorSelect.dispatchEvent(new Event("change", { bubbles: true }));
      if (collegeSelect.value) majorSelect.focus();
    });

    document.addEventListener("ewha:langchange", function () {
      const keep = majorSelect.value;
      renderColleges();
      renderMajors(keep);
    });

    renderColleges();
    renderMajors(majorSelect.value);

    return {
      college: collegeSelect,
      major: majorSelect,
      value: function () { return majorSelect.value; },
      setValue: setValue,
    };
  }

  // Returns the picker for a major <select> (built once, on first use)
  function picker(majorSelect) {
    if (majorSelect._ewhaPicker) return majorSelect._ewhaPicker;
    const collegeSelect = document.querySelector('select[data-major-select="' + majorSelect.id + '"]');
    if (!collegeSelect) return null;
    majorSelect._ewhaPicker = createPicker(collegeSelect, majorSelect);
    return majorSelect._ewhaPicker;
  }

  window.EwhaMajors = {
    colleges: COLLEGES,
    NO_MAJOR_TYPES: Object.keys(NO_MAJOR),
    noMajorFor: function (studentType) {
      return NO_MAJOR[studentType] ? NO_MAJOR[studentType][0] : "";
    },
    isValid: isValid,
    label: label,
    picker: picker,
  };

  // Build every College + Major pair on the page by itself, so the lists show
  // even if the page's main script is late or blocked.
  function autoFill() {
    document.querySelectorAll("select[data-ewha-college]").forEach(function (collegeSelect) {
      const majorSelect = document.getElementById(collegeSelect.dataset.majorSelect);
      if (majorSelect) picker(majorSelect);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", autoFill);
  } else {
    autoFill();
  }
})();

// Ewha Market - English/Korean translations for student.html (public student profile)
// Owner: Safiyya
//
// Load after listings-i18n.js and before lang-toggle.js.

(function () {
  "use strict";

  if (!window.EwhaI18n) {
    console.warn("student-i18n.js: load listings-i18n.js first.");
    return;
  }

  const STRINGS = {
    en: {
      "student.pageTitle": "Student Profile - Ewha Market",
      "student.loading": "Loading profile…",
      "student.missingTitle": "Profile not found",
      "student.missingText": "This student doesn't exist or has no public profile yet.",
      "student.goHome": "Back to Home",
      "student.tagEwha": "Ewha student",
      "student.since": "Member since {date}",
      "student.message": "Message",
      "student.edit": "Edit profile",
      "student.report": "Report",
      "student.noMajor": "",
      "student.type.degree": "Degree student",
      "student.type.exchange": "Exchange student",
      "student.type.nondegree": "Part-time / non-degree",
      "student.type.language": "Language institute",
      "student.statActive": "Active listings",
      "student.statDone": "Completed deals",
      "student.statTotal": "Total posted",
      "student.listings": "Active listings",
      "student.tabAll": "All",
      "student.tabBuy": "Buy",
      "student.tabRent": "Rent",
      "student.tabService": "Services",
      "student.tabDone": "Sold",
      "student.listingsDone": "Completed deals",
      "student.emptyDone": "No completed deals yet.",
      "student.doneLabel.buy": "Sold",
      "student.doneLabel.rent": "Rented",
      "student.doneLabel.service": "Done",
      "student.chip.buy": "Buy",
      "student.chip.rent": "Rent",
      "student.chip.service": "Services",
      "student.chip.notes": "Study Materials",
      "student.empty": "No active listings here yet.",
      "student.price.free": "Free",
      "student.price.perDay": "/ day",
      "student.price.perWeek": "/ week",
      "student.price.perHour": "/ hour",
      "student.price.perSession": "/ session",
      "student.reportTitle": "Report this student",
      "student.reportText": "Tell us what's wrong. Our team reviews every report.",
      "student.reportReason": "Reason",
      "student.reasonPlaceholder": "Choose a reason",
      "student.reasonSpam": "Spam or fake listings",
      "student.reasonScam": "Scam or suspicious behaviour",
      "student.reasonInappropriate": "Inappropriate content",
      "student.reasonOther": "Something else",
      "student.reportNote": "Details (optional)",
      "student.cancel": "Cancel",
      "student.send": "Send report",
      "student.sending": "Sending…",
      "student.reportSent": "Thanks, your report was sent.",
      "student.reportErrorReason": "Please choose a reason.",
      "student.reportErrorSend": "Couldn't send the report. Please try again."
    },
    ko: {
      "student.pageTitle": "학생 프로필 - 이화마켓",
      "student.loading": "프로필을 불러오는 중…",
      "student.missingTitle": "프로필을 찾을 수 없습니다",
      "student.missingText": "존재하지 않는 학생이거나 아직 공개 프로필이 없습니다.",
      "student.goHome": "홈으로 돌아가기",
      "student.tagEwha": "이화 학생",
      "student.since": "{date} 가입",
      "student.message": "메시지",
      "student.edit": "프로필 수정",
      "student.report": "신고",
      "student.noMajor": "",
      "student.type.degree": "학위과정 학생",
      "student.type.exchange": "교환학생",
      "student.type.nondegree": "시간제 / 비학위",
      "student.type.language": "언어교육원",
      "student.statActive": "판매 중인 게시글",
      "student.statDone": "완료된 거래",
      "student.statTotal": "전체 게시글",
      "student.listings": "판매 중인 게시글",
      "student.tabAll": "전체",
      "student.tabBuy": "구매",
      "student.tabRent": "대여",
      "student.tabService": "서비스",
      "student.tabDone": "거래 완료",
      "student.listingsDone": "완료된 거래",
      "student.emptyDone": "아직 완료된 거래가 없습니다.",
      "student.doneLabel.buy": "판매 완료",
      "student.doneLabel.rent": "대여 완료",
      "student.doneLabel.service": "완료",
      "student.chip.buy": "구매",
      "student.chip.rent": "대여",
      "student.chip.service": "서비스",
      "student.chip.notes": "학습 자료",
      "student.empty": "아직 게시글이 없습니다.",
      "student.price.free": "무료",
      "student.price.perDay": "/ 일",
      "student.price.perWeek": "/ 주",
      "student.price.perHour": "/ 시간",
      "student.price.perSession": "/ 회",
      "student.reportTitle": "이 학생 신고하기",
      "student.reportText": "문제가 무엇인지 알려 주세요. 운영팀이 모든 신고를 확인합니다.",
      "student.reportReason": "신고 사유",
      "student.reasonPlaceholder": "사유를 선택하세요",
      "student.reasonSpam": "스팸 또는 허위 게시글",
      "student.reasonScam": "사기 또는 의심스러운 행동",
      "student.reasonInappropriate": "부적절한 내용",
      "student.reasonOther": "기타",
      "student.reportNote": "상세 내용 (선택)",
      "student.cancel": "취소",
      "student.send": "신고 보내기",
      "student.sending": "보내는 중…",
      "student.reportSent": "신고가 접수되었습니다. 감사합니다.",
      "student.reportErrorReason": "신고 사유를 선택해 주세요.",
      "student.reportErrorSend": "신고를 보내지 못했습니다. 다시 시도해 주세요."
    }
  };

  // Sidebar texts (the same words profile.html uses). Added only if still missing,
  // so another page's translation file always wins.
  const SHELL = {
    en: {
      "sidebar.home": "🏠 Home",
      "sidebar.categories": "🗂️ Categories",
      "sidebar.chat": "💬 Chat",
      "sidebar.profile": "👤 My Profile",
      "sidebar.campusHub": "Ewha Campus Hub",
      "sidebar.verifiedOnly": "Verified students only (@ewha.ac.kr / @ewhain.net)"
    },
    ko: {
      "sidebar.home": "🏠 홈",
      "sidebar.categories": "🗂️ 카테고리",
      "sidebar.chat": "💬 채팅",
      "sidebar.profile": "👤 내 프로필",
      "sidebar.campusHub": "이화 캠퍼스 허브",
      "sidebar.verifiedOnly": "인증된 학생 전용 (@ewha.ac.kr / @ewhain.net)"
    }
  };

  ["en", "ko"].forEach(function (lang) {
    const dict = window.EwhaI18n.strings[lang];
    Object.assign(dict, STRINGS[lang]);
    Object.keys(SHELL[lang]).forEach(function (key) {
      if (dict[key] === undefined) dict[key] = SHELL[lang][key];
    });
  });

  window.EwhaI18n.translate(document);
})();

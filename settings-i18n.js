// Ewha Market - English/Korean translations for the Settings section (profile.html)
// Owner: Safiyya
//
// Load after listings-i18n.js and before lang-toggle.js.

(function () {
  "use strict";

  if (!window.EwhaI18n) {
    console.warn("settings-i18n.js: load listings-i18n.js first.");
    return;
  }

  const SETTINGS_STRINGS = {
    en: {
      "settings.title": "Settings",
      "settings.subtitle": "Manage your account, security, and preferences.",
      "settings.loginPrompt": "Log in to manage your settings.",
      "settings.loginButton": "Log In",

      // student account (read-only)
      "settings.account.title": "Student account",
      "settings.account.subtitle": "Details from your registration",
      "settings.account.email": "Ewha email",
      "settings.account.type": "Student type",
      "settings.account.studentId": "Student ID",
      "settings.account.major": "Major",
      "settings.account.emailStatus": "Email status",
      "settings.account.idStatus": "Student ID review",
      "settings.account.show": "Show",
      "settings.account.hide": "Hide",
      "settings.account.none": "Not provided",
      "settings.account.verified": "Verified",
      "settings.account.notVerified": "Not verified",
      "settings.account.pending": "Pending review",
      "settings.account.note":
        "Your email and student ID can't be changed here because they identify you as an Ewha student. Need a correction? <a href=\"mailto:ewhamarketteam@gmail.com\">Contact the team</a>.",
      "settings.type.degree": "Degree student",
      "settings.type.exchange": "Exchange student",
      "settings.type.nondegree": "Part-time / non-degree student",
      "settings.type.language": "Language institute student",

      // edit profile
      "settings.photo.change": "Change photo",
      "settings.photo.remove": "Remove",
      "settings.photo.hint": "JPG, PNG or WebP, up to 5 MB. Shown next to your nickname.",
      "settings.photo.uploading": "Uploading photo…",
      "settings.photo.saved": "Profile photo updated.",
      "settings.photo.removed": "Profile photo removed.",
      "settings.photo.errorType": "Please choose a JPG, PNG or WebP image.",
      "settings.photo.errorSize": "That photo is too big. Please choose one under 5 MB.",
      "settings.photo.errorUpload": "Couldn't upload the photo. Check your connection and try again.",
      "settings.profile.title": "Edit profile",
      "settings.profile.subtitle": "How other students see you",
      "settings.profile.hint": "Your nickname appears on your listings and in chats.",
      "settings.profile.nickname": "Nickname",
      "settings.profile.major": "Major (optional)",
      "settings.profile.majorPlaceholder": "e.g. Computer Science",
      "settings.profile.save": "Save changes",
      "settings.profile.viewPublic": "View my public profile",
      "settings.profile.saving": "Saving…",
      "settings.profile.saved": "Profile updated.",
      "settings.profile.nothing": "No changes to save.",
      "settings.profile.errorNickname": "Nickname must be 2-20 characters.",
      "settings.profile.errorMajor": "Major can be at most 40 characters.",
      "settings.profile.errorSave": "Couldn't save your changes. Please try again.",

      // security
      "settings.security.title": "Security",
      "settings.security.subtitle": "Keep your account safe",
      "settings.security.password": "Change password",
      "settings.security.passwordText": "We'll email a secure link to {email}.",
      "settings.security.passwordButton": "Send reset link",
      "settings.security.passwordSent": "Reset link sent to {email}. Check your inbox.",
      "settings.security.passwordWait": "Resend in {s}s",
      "settings.security.verify": "Verify your email",
      "settings.security.verifyText": "Your email isn't verified yet. Verify it to post and chat.",
      "settings.security.verifyButton": "Send verification",
      "settings.security.verifySent": "Verification email sent. Check your inbox.",
      "settings.security.logout": "Log out",
      "settings.security.logoutText": "Sign out of Ewha Market on this device.",
      "settings.security.logoutButton": "Log out",
      "settings.security.errorGeneral": "Something went wrong. Please try again.",
      "settings.security.errorTooMany": "Too many attempts. Please wait a moment and try again.",
      "settings.security.errorNetwork": "Network problem. Check your connection and try again.",

      // preferences
      "settings.prefs.title": "Preferences",
      "settings.prefs.subtitle": "Saved on this device",
      "settings.prefs.language": "Language",
      "settings.prefs.notifications": "Notifications",
      "settings.prefs.notifyMessages": "New messages",
      "settings.prefs.notifyMessagesText": "When a buyer or seller writes to you",
      "settings.prefs.notifyActivity": "Listing activity",
      "settings.prefs.notifyActivityText": "When someone saves or asks about your item",
      "settings.prefs.notifyTips": "Campus tips & news",
      "settings.prefs.notifyTipsText": "Semester-start deals and Ewha Market updates",
      "settings.prefs.meetup": "Default meet-up spot",
      "settings.prefs.meetupText": "Pre-selected when you post a listing",
      "settings.meetup.any": "No preference",
      "settings.meetup.ecc": "ECC (Ewha Campus Complex)",
      "settings.meetup.library": "Central Library",
      "settings.meetup.posco": "Posco Hall",
      "settings.meetup.gate": "Main Gate",
      "settings.prefs.saved": "Saved.",

      // help & legal
      "settings.help.title": "Help & legal",
      "settings.help.subtitle": "Rules, privacy and support",
      "settings.help.terms": "Terms of Use",
      "settings.help.privacy": "Privacy Policy",
      "settings.help.contact": "Contact the team",
      "settings.help.footer": "Made for Ewha, by Ewha students."
    },

    ko: {
      "settings.title": "설정",
      "settings.subtitle": "계정, 보안 및 환경설정을 관리하세요.",
      "settings.loginPrompt": "설정을 관리하려면 로그인해 주세요.",
      "settings.loginButton": "로그인",

      "settings.account.title": "학생 계정",
      "settings.account.subtitle": "회원가입 시 입력한 정보",
      "settings.account.email": "이화 이메일",
      "settings.account.type": "학생 유형",
      "settings.account.studentId": "학번",
      "settings.account.major": "전공",
      "settings.account.emailStatus": "이메일 상태",
      "settings.account.idStatus": "학번 확인",
      "settings.account.show": "보기",
      "settings.account.hide": "숨기기",
      "settings.account.none": "입력 안 함",
      "settings.account.verified": "인증됨",
      "settings.account.notVerified": "미인증",
      "settings.account.pending": "확인 대기 중",
      "settings.account.note":
        "이메일과 학번은 이화 학생임을 확인하는 정보라 여기서 변경할 수 없습니다. 수정이 필요하면 <a href=\"mailto:ewhamarketteam@gmail.com\">운영팀에 문의</a>해 주세요.",
      "settings.type.degree": "학위과정 학생",
      "settings.type.exchange": "교환학생",
      "settings.type.nondegree": "시간제 / 비학위 학생",
      "settings.type.language": "언어교육원 학생",

      "settings.photo.change": "사진 변경",
      "settings.photo.remove": "삭제",
      "settings.photo.hint": "JPG, PNG, WebP 형식, 5MB 이하. 닉네임 옆에 표시됩니다.",
      "settings.photo.uploading": "사진 업로드 중…",
      "settings.photo.saved": "프로필 사진이 변경되었습니다.",
      "settings.photo.removed": "프로필 사진이 삭제되었습니다.",
      "settings.photo.errorType": "JPG, PNG 또는 WebP 이미지를 선택해 주세요.",
      "settings.photo.errorSize": "사진이 너무 큽니다. 5MB 이하의 사진을 선택해 주세요.",
      "settings.photo.errorUpload": "사진을 업로드하지 못했습니다. 연결을 확인하고 다시 시도해 주세요.",
      "settings.profile.title": "프로필 수정",
      "settings.profile.subtitle": "다른 학생에게 보이는 정보",
      "settings.profile.hint": "닉네임은 내 게시글과 채팅에 표시됩니다.",
      "settings.profile.nickname": "닉네임",
      "settings.profile.major": "전공 (선택)",
      "settings.profile.majorPlaceholder": "예: 컴퓨터공학",
      "settings.profile.save": "변경사항 저장",
      "settings.profile.viewPublic": "내 공개 프로필 보기",
      "settings.profile.saving": "저장 중…",
      "settings.profile.saved": "프로필이 수정되었습니다.",
      "settings.profile.nothing": "저장할 변경사항이 없습니다.",
      "settings.profile.errorNickname": "닉네임은 2~20자로 입력해 주세요.",
      "settings.profile.errorMajor": "전공은 40자 이하로 입력해 주세요.",
      "settings.profile.errorSave": "저장하지 못했습니다. 다시 시도해 주세요.",

      "settings.security.title": "보안",
      "settings.security.subtitle": "내 계정을 안전하게 지키세요",
      "settings.security.password": "비밀번호 변경",
      "settings.security.passwordText": "{email}(으)로 보안 링크를 보내 드립니다.",
      "settings.security.passwordButton": "재설정 링크 보내기",
      "settings.security.passwordSent": "{email}(으)로 재설정 링크를 보냈습니다. 받은편지함을 확인해 주세요.",
      "settings.security.passwordWait": "{s}초 후 다시 보내기",
      "settings.security.verify": "이메일 인증",
      "settings.security.verifyText": "이메일이 아직 인증되지 않았습니다. 인증해야 게시글 작성과 채팅을 할 수 있어요.",
      "settings.security.verifyButton": "인증 메일 보내기",
      "settings.security.verifySent": "인증 메일을 보냈습니다. 받은편지함을 확인해 주세요.",
      "settings.security.logout": "로그아웃",
      "settings.security.logoutText": "이 기기에서 이화마켓 계정을 로그아웃합니다.",
      "settings.security.logoutButton": "로그아웃",
      "settings.security.errorGeneral": "문제가 발생했습니다. 다시 시도해 주세요.",
      "settings.security.errorTooMany": "시도 횟수가 너무 많습니다. 잠시 후 다시 시도해 주세요.",
      "settings.security.errorNetwork": "네트워크 문제입니다. 연결을 확인하고 다시 시도해 주세요.",

      "settings.prefs.title": "환경설정",
      "settings.prefs.subtitle": "이 기기에 저장됩니다",
      "settings.prefs.language": "언어",
      "settings.prefs.notifications": "알림",
      "settings.prefs.notifyMessages": "새 메시지",
      "settings.prefs.notifyMessagesText": "구매자나 판매자가 메시지를 보냈을 때",
      "settings.prefs.notifyActivity": "게시글 활동",
      "settings.prefs.notifyActivityText": "누군가 내 물품을 찜하거나 문의했을 때",
      "settings.prefs.notifyTips": "캠퍼스 소식 및 팁",
      "settings.prefs.notifyTipsText": "개강 시즌 할인과 이화마켓 업데이트",
      "settings.prefs.meetup": "기본 거래 장소",
      "settings.prefs.meetupText": "게시글을 올릴 때 미리 선택됩니다",
      "settings.meetup.any": "상관없음",
      "settings.meetup.ecc": "ECC (이화캠퍼스복합단지)",
      "settings.meetup.library": "중앙도서관",
      "settings.meetup.posco": "포스코관",
      "settings.meetup.gate": "정문",
      "settings.prefs.saved": "저장되었습니다.",

      "settings.help.title": "도움말 및 약관",
      "settings.help.subtitle": "이용 규칙, 개인정보, 문의",
      "settings.help.terms": "이용약관",
      "settings.help.privacy": "개인정보처리방침",
      "settings.help.contact": "운영팀 문의",
      "settings.help.footer": "이화인을 위해, 이화인이 만들었습니다."
    }
  };

  ["en", "ko"].forEach(function (lang) {
    Object.assign(window.EwhaI18n.strings[lang], SETTINGS_STRINGS[lang]);
  });

  // Translate the page with the keys that were just added
  window.EwhaI18n.translate(document);
})();

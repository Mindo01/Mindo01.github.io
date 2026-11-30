(() => {
  // 독립 HTML의 브라우저 언어별 메뉴 문구
  const menuMessages = {
    ko: {
      skip: '본문으로 이동', language: '언어', heroTitle: '작업 도구', tools: '도구', count: '3개',
      feedback: '화면별 피드백', feedbackDescription: '검토 목록 · 피드백 기록',
      editor: '이미지 번호 핀 편집기', editorDescription: '번호 핀 추가 · 이미지 저장',
      fcmTest: 'FCM 웹 테스트', fcmDescription: '토큰 발급 · 푸시 수신 확인',
      description: '화면별 피드백, 이미지 번호 핀 편집기, FCM 웹 테스트',
    },
    en: {
      skip: 'Skip to content', language: 'Language', heroTitle: 'Work tools', tools: 'Tools', count: '3 tools',
      feedback: 'Screen feedback', feedbackDescription: 'Checklists · Review notes',
      editor: 'Image number pin editor', editorDescription: 'Numbered pins · Image export',
      fcmTest: 'FCM web test', fcmDescription: 'Registration token · Push delivery',
      description: 'Screen feedback, image number pin editor, FCM web test',
    },
  };
  const storageKey = 'mindo-home-language';
  let language = navigator.language.toLowerCase().startsWith('ko') ? 'ko' : 'en';
  try {
    const storedLanguage = localStorage.getItem(storageKey);
    if (storedLanguage === 'ko' || storedLanguage === 'en') language = storedLanguage;
  } catch {
    // 브라우저 저장소 차단 시 브라우저 언어 사용
  }

  function applyLanguage(nextLanguage) {
    const messages = menuMessages[nextLanguage];
    if (!messages) return;
    document.documentElement.lang = nextLanguage;
    document.querySelectorAll('[data-i18n]').forEach((element) => {
      element.textContent = messages[element.dataset.i18n];
    });
    document.querySelectorAll('[data-i18n-aria]').forEach((element) => {
      element.setAttribute('aria-label', messages[element.dataset.i18nAria]);
    });
    document.querySelectorAll('[data-language]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.language === nextLanguage));
    });
    document.querySelector('meta[name="description"]').content = messages.description;
  }

  document.querySelectorAll('[data-language]').forEach((button) => {
    button.addEventListener('click', () => {
      const nextLanguage = button.dataset.language;
      applyLanguage(nextLanguage);
      try {
        localStorage.setItem(storageKey, nextLanguage);
      } catch {
        // 브라우저 저장소 차단 시 현재 페이지에만 선택 언어 적용
      }
    });
  });
  applyLanguage(language);
})();

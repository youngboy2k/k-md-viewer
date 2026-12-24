export interface Locale {
  langName: string
  toolbar: {
    open: string
    folder: string
    save: string
    saveAs: string
    preview: string
    split: string
    editor: string
    noFile: string
    lightMode: string
    darkMode: string
    unsavedHint: string
    tooltipOpen: string
    tooltipFolder: string
    tooltipSave: string
    tooltipSaveAs: string
    tooltipSidebar: string
    tooltipPrint: string
    tooltipPdf: string
    tooltipZoomIn: string
    tooltipZoomOut: string
    tooltipZoomReset: string
  }
  sidebar: {
    title: string
    noFiles: string
    hint: string
    openFolder: string
    close: string
  }
  drop: {
    message: string
    accepts: string
  }
  dialog: {
    unsavedTitle: string
    unsavedMessage: (name: string) => string
    save: string
    dontSave: string
    cancel: string
    ok: string
    overwrite: string
    reload: string
    closeAnyway: string
    errorTitle: string
    openFailed: (name: string) => string
    saveFailed: (name: string) => string
    unsupportedEncoding: string
    conflictTitle: string
    conflictMessage: (name: string) => string
    convertedToUtf8: (name: string) => string
    sessionLost: string
    saveAll: string
    unsavedMany: (n: number) => string
    printFailed: string
    pdfFailed: string
    pdfSaved: string
  }
  code: {
    copy: string
    copied: string
  }
  nav: {
    find: string
    noMatches: string
    searchFolder: string
    searching: string
    searchLimited: (n: number) => string
    outline: string
    outlineEmpty: string
    recent: string
    recentEmpty: string
    recentClear: string
    back: string
    forward: string
    licenses: string
  }
  tabs: {
    newTab: string
    newDocument: string
    close: string
    menuClose: string
    menuCloseOthers: string
    menuCloseAll: string
  }
}

const ko: Locale = {
  langName: '한국어',
  toolbar: {
    open: '열기',
    folder: '폴더',
    save: '저장',
    saveAs: '다른이름',
    preview: '미리보기',
    split: '분할',
    editor: '에디터',
    noFile: '파일을 열어주세요',
    lightMode: '라이트 테마',
    darkMode: '다크 테마',
    unsavedHint: '저장되지 않은 변경사항',
    tooltipOpen: '파일 열기 (Ctrl+O)',
    tooltipFolder: '폴더 열기',
    tooltipSave: '저장 (Ctrl+S)',
    tooltipSaveAs: '다른 이름으로 저장 (Ctrl+Shift+S)',
    tooltipSidebar: '사이드바 토글 (Ctrl+\\)',
    tooltipPrint: '인쇄 (Ctrl+P)',
    tooltipPdf: 'PDF로 저장 (Ctrl+Shift+P)',
    tooltipZoomIn: '확대 (Ctrl++)',
    tooltipZoomOut: '축소 (Ctrl+-)',
    tooltipZoomReset: '원래 크기로 (Ctrl+0)',
  },
  sidebar: {
    title: '파일 탐색기',
    noFiles: '.md 파일이 없습니다',
    hint: '폴더를 열면 파일 목록이 표시됩니다',
    openFolder: '📁 폴더 열기',
    close: '사이드바 닫기',
  },
  drop: {
    message: '여기에 놓으면 파일이 열립니다',
    accepts: '.md · .markdown · .txt',
  },
  dialog: {
    unsavedTitle: '저장되지 않은 변경사항',
    unsavedMessage: (name) => `"${name}"에 저장되지 않은 변경사항이 있습니다.`,
    save: '저장',
    dontSave: '저장 안 함',
    cancel: '취소',
    ok: '확인',
    overwrite: '덮어쓰기',
    reload: '내 변경 버리고 다시 읽기',
    closeAnyway: '그래도 닫기',
    errorTitle: '오류',
    openFailed: (name) => `"${name}"을(를) 열 수 없습니다.`,
    saveFailed: (name) => `"${name}"을(를) 저장하지 못했습니다.`,
    unsupportedEncoding: '지원하지 않는 문자 인코딩이거나 텍스트 파일이 아닙니다.',
    conflictTitle: '파일이 변경됨',
    conflictMessage: (name) => `"${name}"이(가) 다른 프로그램에서 변경되었습니다.`,
    convertedToUtf8: (name) => `"${name}"에 CP949로 표현할 수 없는 문자가 있어 UTF-8로 저장했습니다.`,
    sessionLost: '작업 내용을 임시 보관하지 못했습니다. 지금 닫으면 저장하지 않은 변경사항이 사라집니다.',
    saveAll: '모두 저장',
    unsavedMany: (n) => `파일 ${n}개에 저장되지 않은 변경사항이 있습니다.`,
    printFailed: '인쇄하지 못했습니다.',
    pdfFailed: 'PDF로 저장하지 못했습니다.',
    pdfSaved: 'PDF로 저장했습니다.',
  },
  code: {
    copy: '복사',
    copied: '복사됨!',
  },
  nav: {
    find: '문서에서 찾기',
    noMatches: '결과 없음',
    searchFolder: '폴더에서 검색',
    searching: '검색 중…',
    searchLimited: (n) => `처음 ${n}개만 표시합니다`,
    outline: '목차',
    outlineEmpty: '제목이 없습니다',
    recent: '최근 파일',
    recentEmpty: '최근에 연 파일이 없습니다',
    recentClear: '목록 지우기',
    back: '뒤로',
    forward: '앞으로',
    licenses: '라이선스 전문 보기',
  },
  tabs: {
    newTab: '새 탭 (Ctrl+T)',
    newDocument: '새 문서',
    close: '탭 닫기 (Ctrl+W)',
    menuClose: '닫기',
    menuCloseOthers: '다른 탭 닫기',
    menuCloseAll: '모두 닫기',
  },
}

export default ko

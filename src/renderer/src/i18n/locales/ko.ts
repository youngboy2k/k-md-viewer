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
  }
  code: {
    copy: string
    copied: string
  }
  tabs: {
    newTab: string
    newDocument: string
    close: string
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
  },
  code: {
    copy: '복사',
    copied: '복사됨!',
  },
  tabs: {
    newTab: '새 탭 (Ctrl+T)',
    newDocument: '새 문서',
    close: '탭 닫기 (Ctrl+W)',
  },
}

export default ko

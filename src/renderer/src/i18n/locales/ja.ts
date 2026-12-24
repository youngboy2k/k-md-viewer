import type { Locale } from './ko'

const ja: Locale = {
  langName: '日本語',
  toolbar: {
    open: '開く',
    folder: 'フォルダ',
    save: '保存',
    saveAs: '名前を付けて',
    preview: 'プレビュー',
    split: '分割',
    editor: 'エディタ',
    noFile: 'ファイルを開いてください',
    lightMode: 'ライトテーマ',
    darkMode: 'ダークテーマ',
    unsavedHint: '未保存の変更があります',
    tooltipOpen: 'ファイルを開く (Ctrl+O)',
    tooltipFolder: 'フォルダを開く',
    tooltipSave: '保存 (Ctrl+S)',
    tooltipSaveAs: '名前を付けて保存 (Ctrl+Shift+S)',
    tooltipSidebar: 'サイドバー切替 (Ctrl+\\)',
  },
  sidebar: {
    title: 'エクスプローラー',
    noFiles: '.md ファイルがありません',
    hint: 'フォルダを開くとファイル一覧が表示されます',
    openFolder: '📁 フォルダを開く',
    close: 'サイドバーを閉じる',
  },
  drop: {
    message: 'ここにファイルをドロップして開く',
    accepts: '.md · .markdown · .txt',
  },
  dialog: {
    unsavedTitle: '未保存の変更',
    unsavedMessage: (name) => `「${name}」に未保存の変更があります。`,
    save: '保存',
    dontSave: '保存しない',
    cancel: 'キャンセル',
    ok: 'OK',
    overwrite: '上書き',
    reload: '自分の変更を破棄して再読み込み',
    closeAnyway: '閉じる',
    errorTitle: 'エラー',
    openFailed: (name) => `「${name}」を開けませんでした。`,
    saveFailed: (name) => `「${name}」を保存できませんでした。`,
    unsupportedEncoding: 'サポートされていない文字コードか、テキストファイルではありません。',
    conflictTitle: 'ファイルが変更されました',
    conflictMessage: (name) => `「${name}」は別のプログラムによって変更されました。`,
    convertedToUtf8: (name) => `「${name}」にCP949で表現できない文字が含まれるため、UTF-8で保存しました。`,
    sessionLost: '作業内容を一時保存できませんでした。今閉じると未保存の変更は失われます。',
  },
  code: {
    copy: 'コピー',
    copied: 'コピー済み!',
  },
  tabs: {
    newTab: '新しいタブ (Ctrl+T)',
    newDocument: '新規ドキュメント',
    close: 'タブを閉じる (Ctrl+W)',
  },
}

export default ja

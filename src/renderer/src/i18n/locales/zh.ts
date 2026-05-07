import type { Locale } from './ko'

const zh: Locale = {
  langName: '中文',
  toolbar: {
    open: '打开',
    folder: '文件夹',
    save: '保存',
    saveAs: '另存为',
    preview: '预览',
    split: '分栏',
    editor: '编辑器',
    noFile: '请打开文件',
    lightMode: '浅色主题',
    darkMode: '深色主题',
    unsavedHint: '有未保存的更改',
    tooltipOpen: '打开文件 (Ctrl+O)',
    tooltipFolder: '打开文件夹',
    tooltipSave: '保存 (Ctrl+S)',
    tooltipSaveAs: '另存为 (Ctrl+Shift+S)',
    tooltipSidebar: '切换侧边栏 (Ctrl+\\)',
  },
  sidebar: {
    title: '文件浏览器',
    noFiles: '没有 .md 文件',
    hint: '打开文件夹以浏览文件',
    openFolder: '📁 打开文件夹',
    close: '关闭侧边栏',
  },
  drop: {
    message: '拖放文件到此处以打开',
    accepts: '.md · .markdown · .txt',
  },
  dialog: {
    unsavedTitle: '未保存的更改',
    unsavedMessage: (name) => `"${name}" 有未保存的更改。`,
    save: '保存',
    dontSave: '不保存',
    cancel: '取消',
  },
  code: {
    copy: '复制',
    copied: '已复制!',
  },
  tabs: {
    newTab: '新建标签页 (Ctrl+T)',
    newDocument: '新建文档',
    close: '关闭标签页 (Ctrl+W)',
  },
}

export default zh

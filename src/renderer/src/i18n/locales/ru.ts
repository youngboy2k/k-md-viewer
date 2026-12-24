import type { Locale } from './ko'

const ru: Locale = {
  langName: 'Русский',
  toolbar: {
    open: 'Открыть',
    folder: 'Папка',
    save: 'Сохранить',
    saveAs: 'Сохранить как',
    preview: 'Просмотр',
    split: 'Разделить',
    editor: 'Редактор',
    noFile: 'Откройте файл для начала',
    lightMode: 'Светлая тема',
    darkMode: 'Тёмная тема',
    unsavedHint: 'Несохранённые изменения',
    tooltipOpen: 'Открыть файл (Ctrl+O)',
    tooltipFolder: 'Открыть папку',
    tooltipSave: 'Сохранить (Ctrl+S)',
    tooltipSaveAs: 'Сохранить как (Ctrl+Shift+S)',
    tooltipSidebar: 'Переключить боковую панель (Ctrl+\\)',
  },
  sidebar: {
    title: 'Проводник',
    noFiles: 'Файлы .md не найдены',
    hint: 'Откройте папку для просмотра файлов',
    openFolder: '📁 Открыть папку',
    close: 'Закрыть боковую панель',
  },
  drop: {
    message: 'Перетащите файл сюда для открытия',
    accepts: '.md · .markdown · .txt',
  },
  dialog: {
    unsavedTitle: 'Несохранённые изменения',
    unsavedMessage: (name) => `«${name}» содержит несохранённые изменения.`,
    save: 'Сохранить',
    dontSave: 'Не сохранять',
    cancel: 'Отмена',
    ok: 'ОК',
    overwrite: 'Перезаписать',
    reload: 'Отменить мои изменения и перечитать',
    closeAnyway: 'Всё равно закрыть',
    errorTitle: 'Ошибка',
    openFailed: (name) => `Не удалось открыть «${name}».`,
    saveFailed: (name) => `Не удалось сохранить «${name}».`,
    unsupportedEncoding: 'Неподдерживаемая кодировка или не текстовый файл.',
    conflictTitle: 'Файл изменён',
    conflictMessage: (name) => `Файл «${name}» был изменён другой программой.`,
    convertedToUtf8: (name) => `«${name}» содержит символы, которых нет в CP949, поэтому файл сохранён в UTF-8.`,
    sessionLost: 'Не удалось сохранить вашу работу для следующего сеанса. Если закрыть сейчас, несохранённые изменения будут потеряны.',
  },
  code: {
    copy: 'Копировать',
    copied: 'Скопировано!',
  },
  tabs: {
    newTab: 'Новая вкладка (Ctrl+T)',
    newDocument: 'Новый документ',
    close: 'Закрыть вкладку (Ctrl+W)',
  },
}

export default ru

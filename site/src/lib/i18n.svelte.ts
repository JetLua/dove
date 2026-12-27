export const CWS_URL =
  'https://chromewebstore.google.com/detail/speed-dial/ohgemcpdjkjegnnloglnghgmobomjnne'
export const GITHUB_URL = 'https://github.com/JetLua/dove'
export const VERSION = 'v1.4.0'

export type Locale = 'en' | 'zh'
export type ThemePref = 'system' | 'light' | 'dark'

export const ui = $state({
  locale: 'en' as Locale,
  theme: 'system' as ThemePref,
})

export function setLocale(next: Locale) {
  ui.locale = next
  if (typeof document !== 'undefined') {
    document.documentElement.lang = next === 'zh' ? 'zh-CN' : 'en'
  }
}

export function setTheme(next: ThemePref) {
  ui.theme = next
  if (typeof document !== 'undefined') {
    if (next === 'system') {
      delete document.documentElement.dataset.theme
    } else {
      document.documentElement.dataset.theme = next
    }
  }
}

export const copy = {
  en: {
    meta: {
      title: 'Dove — Speed Dial for Chrome Bookmarks',
      description:
        'A calm, fast visual bookmark dashboard for Chrome New Tab and Toolbar Popup. Native swipe navigation, instant search, edit mode with undo, and zero tracking.',
      privacyTitle: 'Privacy Policy — Dove',
    },
    nav: {
      features: 'Features',
      shortcuts: 'Shortcuts',
      privacy: 'Privacy',
      install: 'Add to Chrome',
    },
    hero: {
      title: 'Your Chrome bookmarks,\nfinally at hand.',
      subtitle:
        'Dove turns any Chrome bookmark folder into a calm, swipeable speed dial — right on your New Tab page and toolbar popup. Local-first, open source, and zero clutter.',
      ctaPrimary: 'Add to Chrome — Free',
      ctaSecondary: 'View on GitHub',
      demoHint: 'Interactive preview — try searching, switching groups, or deleting a sample tile.',
    },
    demo: {
      newTab: 'New Tab',
      searchPlaceholder: 'Search bookmarks...',
      edit: 'Edit',
      done: 'Done',
      editHint: 'Click × to remove a sample tile with undo',
      deleted: 'Deleted',
      undo: 'Undo',
      reset: 'Reset demo',
      comfortable: 'Comfortable',
      compact: 'Compact',
      emptySearch: 'No matching bookmarks',
    },
    features: {
      motionTitle: 'Swipe like it belongs on macOS.',
      motionBody:
        'Native CSS scroll-snap gives trackpad gestures crisp 1:1 tracking and stops cleanly at every group — never skipping extra pages on momentum. Jump across all folders instantly with / or ⌘K.',
      shortcutsHeading: 'Keyboard shortcuts',
      shortcuts: [
        {keys: ['/', '⌘K'], desc: 'Instant search across every folder'},
        {keys: ['←', '→'], desc: 'Switch bookmark groups'},
        {keys: ['1–9'], desc: 'Jump directly to group 1–9'},
        {keys: ['Esc'], desc: 'Clear search or exit edit mode'},
      ],
      editTitle: 'Edit right where you browse.',
      editBody:
        'Toggle Edit Mode from the bottom-right dock to rename bookmarks, fix URLs, or remove outdated tiles — deleting both the tile and the Chrome bookmark in sync. Changed your mind? Hit Undo within six seconds to restore it to the exact spot.',
      themesTitle: 'Light, dark, and tuned to your screen.',
      themesBody:
        'Choose System, Light, or Dark appearance with high-contrast surfaces, switch between Comfortable and Compact tile sizes, and decide whether tiles open in the current or a new tab. Settings sync automatically across Chrome.',
      darkCaption: 'Adaptive dark mode with balanced contrast',
      settingsCaption: 'Appearance, density, and folder picker inside a compact popover',
    },
    privacy: {
      title: 'Zero tracking. Three minimal permissions.',
      subtitle:
        'Dove runs entirely inside your browser. No accounts, no cloud backend, no analytics, and no ads.',
      readPolicy: 'Read full privacy policy',
      perms: [
        {
          name: 'bookmarks',
          desc: 'Reads your chosen folder and applies edits or deletions only when you trigger Edit Mode.',
        },
        {
          name: 'favicon',
          desc: 'Loads cached site icons locally from Chrome so your tiles stay sharp and fast.',
        },
        {
          name: 'storage',
          desc: 'Saves your folder choice, theme, tile size, and last viewed group via Chrome Sync/Local storage.',
        },
      ],
    },
    cta: {
      title: 'Give your bookmarks a calmer home.',
      subtitle: 'Free, open source, and ready in one click on the Chrome Web Store.',
      button: 'Install Dove from Chrome Web Store',
    },
    footer: {
      store: 'Chrome Web Store',
      github: 'GitHub',
      privacy: 'Privacy',
      note: 'Built for Chrome Manifest V3',
    },
    privacyPage: {
      back: 'Back to home',
      title: 'Privacy Policy',
      updated: 'Last updated: December 27, 2026',
      sections: [
        {
          heading: '1. No Data Collection',
          body: 'Dove (Speed Dial) does not collect, transmit, sell, or share any personal data, browsing history, bookmark lists, or usage telemetry. There are no external servers, accounts, or analytics scripts inside the extension.',
        },
        {
          heading: '2. Local Chrome Permissions',
          body: 'Dove requests only the minimum Manifest V3 permissions required to function:\n• bookmarks — Read your selected bookmark folder and perform edits, creations (for Undo), or deletions only when you explicitly use Edit Mode.\n• favicon — Retrieve website icons through Chrome’s built-in /_favicon/ endpoint locally.\n• storage — Persist your chosen folder ID, theme preference, tile density, new-tab setting, and active group locally via chrome.storage.sync and chrome.storage.local.',
        },
        {
          heading: '3. Open Source Transparency',
          body: 'The full source code for Dove is publicly auditable on GitHub at github.com/JetLua/dove. Builds are packaged and published to the Chrome Web Store via GitHub Actions.',
        },
        {
          heading: '4. Contact',
          body: 'If you have questions about this policy or the extension, please open an issue on the GitHub repository.',
        },
      ],
    },
  },
  zh: {
    meta: {
      title: 'Dove — 极简 Chrome 书签速度拨号扩展',
      description:
        '清爽、顺滑的 Chrome 新标签页与弹窗书签看板。原生触控板跟手横滑、跨分组即时搜索、编辑模式与删除撤销，纯本地零追踪。',
      privacyTitle: '隐私政策 — Dove',
    },
    nav: {
      features: '功能亮点',
      shortcuts: '快捷键',
      privacy: '隐私',
      install: '安装到 Chrome',
    },
    hero: {
      title: '让你的 Chrome 书签，\n触手可及。',
      subtitle:
        'Dove 把任意书签文件夹变成优雅、可横滑的速度拨号看板，同时支持新标签页与工具栏弹窗。纯本地运行、开源透明、无广告无打扰。',
      ctaPrimary: '免费添加到 Chrome',
      ctaSecondary: '查看 GitHub 源码',
      demoHint: '交互预览 —— 可以直接搜索、切换分组或试着删除示例磁贴。',
    },
    demo: {
      newTab: '新标签页',
      searchPlaceholder: '搜索书签...',
      edit: '编辑',
      done: '完成',
      editHint: '点击 × 删除示例磁贴并可撤销恢复',
      deleted: '已删除',
      undo: '撤销',
      reset: '重置示例',
      comfortable: '舒适',
      compact: '紧凑',
      emptySearch: '未找到匹配的书签',
    },
    features: {
      motionTitle: '像原生 macOS 一样跟手横滑。',
      motionBody:
        '采用原生 CSS Scroll-Snap 驱动，触控板滑动 1:1 跟手并在每个分组精准停靠，彻底告别惯性连跳。按下 / 或 ⌘K 即可跨所有分组即时搜索。',
      shortcutsHeading: '常用快捷键',
      shortcuts: [
        {keys: ['/', '⌘K'], desc: '跨分组即时搜索书签'},
        {keys: ['←', '→'], desc: '左右切换书签分组'},
        {keys: ['1–9'], desc: '直接跳转第 1–9 个分组'},
        {keys: ['Esc'], desc: '清空搜索或退出编辑模式'},
      ],
      editTitle: '浏览当下，直接整理书签。',
      editBody:
        '点击右下角铅笔按钮进入编辑模式，修改名称或网址，或点击 × 同步删除磁贴与 Chrome 书签。误删也不用慌，6 秒内点击「撤销」即可精准恢复到原位置。',
      themesTitle: '浅色、深色，随你的屏幕呼吸。',
      themesBody:
        '支持跟随系统、浅色与深色模式，提供舒适与紧凑两种图标密度，并可自由设置是否在新标签页打开。所有偏好通过 Chrome 自动同步。',
      darkCaption: '高对比度自适应深色模式',
      settingsCaption: '轻量设置面板：主题、密度与文件夹切换一处直达',
    },
    privacy: {
      title: '零追踪，仅需 3 项最小权限。',
      subtitle:
        'Dove 完全运行在你的浏览器本地，没有账号系统、没有云端后端、没有埋点统计。',
      readPolicy: '查看完整隐私政策',
      perms: [
        {
          name: 'bookmarks',
          desc: '读取你选择的书签文件夹，并仅在你主动进入编辑模式时执行修改或删除。',
        },
        {
          name: 'favicon',
          desc: '直接从 Chrome 本地缓存加载网站图标，磁贴清晰又快速。',
        },
        {
          name: 'storage',
          desc: '保存你选择的文件夹、主题、图标密度与上次浏览的分组。',
        },
      ],
    },
    cta: {
      title: '给你的书签一个更安静的家。',
      subtitle: '免费、开源，前往 Chrome 应用商店一键安装。',
      button: '前往 Chrome 应用商店安装 Dove',
    },
    footer: {
      store: 'Chrome 应用商店',
      github: 'GitHub',
      privacy: '隐私政策',
      note: '基于 Chrome Manifest V3 构建',
    },
    privacyPage: {
      back: '返回首页',
      title: '隐私政策',
      updated: '最后更新：2026 年 12 月 27 日',
      sections: [
        {
          heading: '1. 不收集任何数据',
          body: 'Dove（Speed Dial）不会收集、传输、出售或共享任何个人身份信息、浏览历史、书签列表或使用行为数据。扩展内部不包含任何外部服务器、账号系统或统计分析脚本。',
        },
        {
          heading: '2. 最小化本地权限说明',
          body: 'Dove 仅申请运行所必需的 3 项 Manifest V3 权限：\n• bookmarks — 读取你指定的书签文件夹，并仅在你主动操作编辑模式时执行编辑、撤销恢复或删除。\n• favicon — 通过 Chrome 内置 /_favicon/ 接口在本地加载网站图标。\n• storage — 通过 chrome.storage.sync 与 chrome.storage.local 保存所选文件夹、外观主题、图标密度、打开方式与当前分组。',
        },
        {
          heading: '3. 开源透明',
          body: 'Dove 全部源代码已在 GitHub（github.com/JetLua/dove）公开，并由 GitHub Actions 自动构建发布至 Chrome 应用商店。',
        },
        {
          heading: '4. 联系方式',
          body: '如对本隐私政策或扩展有任何疑问，欢迎在 GitHub 仓库提交 Issue。',
        },
      ],
    },
  },
}

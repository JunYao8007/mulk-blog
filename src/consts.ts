export const SITE = {
  title: 'Junyao',
  description: 'JUNYAO X MULK',
  url: 'https://blog.mulk.cn',
  mail: '88635013@qq.com',
  icp: '鲁ICP备2025180058号 - 3',
  icpUrl: 'https://beian.miit.gov.cn',
};

// 首页展示篇数
export const HOME_POSTS = 5;

// 文章列表页「显示更多」的每页条数
export const POSTS_PER_PAGE = 10;

// 顶部与侧边导航保持一致：只保留文章、关于
export const NAV = [
  { href: '/blog/', label: '文 章', short: '文章', icon: 'post' },
  { href: '/x.html', label: '动 态', short: '动态', icon: 'moments' },
  { href: '/about.html', label: '关 于', short: '关于', icon: 'about' },
] as const;

export const HOME_SONGS = [
  {
    title: '劝',
    artist: '司徒骏文',
    art: 'https://p1.music.126.net/DfL5v_RTeeBwihexJqftag==/109951163352622571.jpg?param=50y50',
    url: 'https://music.163.com/song?id=573234673&uct2=U2FsdGVkX19Lbs+5l+OfpL36K5sgaSZz0UjPh5oWby0=',
  },
  {
    title: '情色',
    artist: '司徒骏文 / 林嘉',
    art: 'https://p1.music.126.net/-bbnEwygD6TJW2A90uMz3g==/109951164337345247.jpg?param=50y50',
    url: 'https://music.163.com/song?id=1387951739&uct2=U2FsdGVkX1//y7H+5d3SJtVyCDSJyEO4ez9aeBFsyUI=',
  },
  {
    title: '没那么简单',
    artist: '黄小琥',
    art: 'https://p2.music.126.net/WaTYzeZ9841jtPoX028dRA==/109951169598105104.jpg?param=50y50',
    url: 'https://music.163.com/song?id=239188&uct2=U2FsdGVkX1/YDNPWm0xL3l6JUTafLLZ8j/qO00CV+To=',
  },
];

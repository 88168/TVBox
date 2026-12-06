// tv.750319.xyz — TVBox 配置源 Worker
// 用法：把这个文件粘贴到 Cloudflare Workers 新建的 Worker 里部署，
// 再给 Worker 绑定自定义域名 tv.750319.xyz（或在 750319.xyz 域名里加 Workers 路由 tv.750319.xyz/*）。
// 根路径返回新配置 api.json。
// 配置文件（api.json、spider.jar、js/、json/、api/）走新仓库 88168/TVBox；
// 直播台单 live.txt / webview.m3u 走旧仓库 88168/IPTV（那边的 workflow 每 30 分钟维护，
// 根目录的 live.txt、webview.m3u 就是它产出的，一直有人维护）。
const TVBOX_REPO = '88168/TVBox';
const IPTV_REPO = '88168/IPTV';
const BRANCH = 'main';

export default {
  async fetch(request) {
    const url = new URL(request.url);
    let path = url.pathname;
    if (path === '/' || path === '') path = '/api.json';
    // 直播台单走 IPTV 仓库（workflow 维护）
    const isLive = path === '/live.txt' || path === '/webview.m3u' ||
                   path === '/live.m3u' || path === '/webview.txt';
    const repo = isLive ? IPTV_REPO : TVBOX_REPO;
    const target = 'https://raw.githubusercontent.com/' + repo + '/' + BRANCH + path;
    const res = await fetch(target, { headers: { 'User-Agent': 'tv-750319-xyz' } });
    const headers = new Headers(res.headers);
    headers.set('Access-Control-Allow-Origin', '*');
    headers.set('Cache-Control', 'public, max-age=300');
    return new Response(res.body, { status: res.status, headers });
  }
};

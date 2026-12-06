// tv.750319.xyz — TVBox 配置源 Worker
// 用法：把这个文件粘贴到 Cloudflare Workers 新建的 Worker 里部署，
// 再给 Worker 绑定自定义域名 tv.750319.xyz（或在 750319.xyz 域名里加 Workers 路由 tv.750319.xyz/*）。
// 根路径返回 api.json；其它路径按原样代理 GitHub 仓库里的对应文件。
// 仓库建好后把 REPO 改成新仓库名（现在先指旧仓库 88168/IPTV，api.json 在 xyq/ 下）。
const REPO = '88168/IPTV';
const BRANCH = 'main';

export default {
  async fetch(request) {
    const url = new URL(request.url);
    let path = url.pathname;
    if (path === '/' || path === '') path = '/xyq/api.json';
    const target = 'https://raw.githubusercontent.com/' + REPO + '/' + BRANCH + path;
    const res = await fetch(target, { headers: { 'User-Agent': 'tv-750319-xyz' } });
    const headers = new Headers(res.headers);
    headers.set('Access-Control-Allow-Origin', '*');
    headers.set('Cache-Control', 'public, max-age=300');
    return new Response(res.body, { status: res.status, headers });
  }
};

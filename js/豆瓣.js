// 豆瓣推荐 drpy 规则（给 TVBox 用，走 drpy2.min.js，不用 jar）
// 数据源：豆瓣公开 search_subjects / subject_suggest 接口（2026-12-07 实测均通，返回真实数据）
// 注意：jar 里没有豆瓣爬虫（已拆 dex 核对过），社区那份 liuhw2016 豆瓣.js 走的是
// 已死的 api.douban.com v2 接口（实测 404 / 997），所以这份规则是新写的，只用还活着的接口。
// 用法：api.json 里加一条 {"key":"drpy_js_豆瓣","name":"🌕┃豆瓣┃推荐","type":3,
// "api":"https://tv.750319.xyz/api/drpy2.min.js","ext":"https://tv.750319.xyz/js/豆瓣.js"}
// 点开条目是影片信息（豆瓣只有推荐没有片源），想看就用详情页的搜索去别的源找。
var rule = {
    title: '豆瓣',
    host: 'https://movie.douban.com',
    homeUrl: '',
    searchUrl: 'https://movie.douban.com/j/subject_suggest?q=**',
    searchable: 1,
    quickSearch: 0,
    filterable: 0,
    play_parse: false,
    lazy: '',
    timeout: 5000,
    limit: 6,
    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/113.0.0.0 Safari/537.36',
        'Referer': 'https://movie.douban.com/'
    },
    url: '/?pg=fypage&class=fyclass',
    class_name: '热门电影&热播剧集&热播综艺&最新电影&最新剧集&电影榜单&电视剧榜单',
    class_url: 'movie_hot&tv_hot&show_hot&movie_new&tv_new&movie_rank&tv_rank',
    推荐: `js:
        let VODS = [];
        try {
            let html = request('https://movie.douban.com/j/search_subjects?type=movie&tag=%E7%83%AD%E9%97%A8&sort=recommend&page_limit=30&page_start=0');
            let subs = JSON.parse(html).subjects || [];
            subs.forEach(function (it) {
                VODS.push({
                    vod_id: 'DB|' + it.id + '|' + it.title + '|' + (it.rate || '') + '|' + (it.cover || '') + '||movie',
                    vod_name: it.title,
                    vod_pic: it.cover || '',
                    vod_remarks: (it.rate || '') + '分'
                });
            });
        } catch (e) { print('豆瓣推荐错误:' + e.message); }
    `,
    一级: `js:
        let d = [];
        let m = {'movie_hot':['movie','recommend'],'tv_hot':['tv','recommend'],'show_hot':['show','recommend'],'movie_new':['movie','time'],'tv_new':['tv','time'],'movie_rank':['movie','rank'],'tv_rank':['tv','rank']};
        let cfg = m[MY_CATE] || ['movie','recommend'];
        let start = (MY_PAGE - 1) * 30;
        try {
            let html = request('https://movie.douban.com/j/search_subjects?type=' + cfg[0] + '&tag=%E7%83%AD%E9%97%A8&sort=' + cfg[1] + '&page_limit=30&page_start=' + start);
            let subs = JSON.parse(html).subjects || [];
            subs.forEach(function (it) {
                d.push({
                    vod_id: 'DB|' + it.id + '|' + it.title + '|' + (it.rate || '') + '|' + (it.cover || '') + '||' + cfg[0],
                    vod_name: it.title,
                    vod_pic: it.cover || '',
                    vod_remarks: (it.rate || '') + '分'
                });
            });
        } catch (e) { print('豆瓣一级错误:' + e.message); }
    `,
    二级: `js:
        let VOD = {};
        try {
            let p = input.split('|');
            let sid = p[1] || '', title = p[2] || '', rate = p[3] || '', cover = p[4] || '', year = p[5] || '';
            let content = '豆瓣评分 ' + (rate ? rate + '分' : '暂无');
            try {
                let html = request('https://movie.douban.com/subject/' + sid + '/');
                let sm = html.match(/<span property="v:summary"[^>]*>([\s\S]*?)<\/span>/);
                if (sm && sm[1]) {
                    let txt = sm[1].replace(/<[^>]+>/g, '').replace(/^\\s+|\\s+$/g, '').replace(/\\s+/g, ' ');
                    if (txt) content = txt;
                }
                let ym = html.match(/<span class="year">\\((\\d{4})\\)<\\/span>/);
                if (ym && ym[1]) year = ym[1];
            } catch (e) {}
            VOD = {
                vod_id: input,
                vod_name: title,
                vod_pic: cover,
                vod_remarks: rate ? rate + '分' : '',
                vod_year: year,
                vod_area: '',
                vod_actor: '',
                vod_director: '',
                vod_content: content
            };
        } catch (e) { print('豆瓣二级错误:' + e.message); }
    `,
    搜索: `js:
        let d = [];
        try {
            let html = request(input);
            let arr = JSON.parse(html);
            arr.forEach(function (it) {
                d.push({
                    vod_id: 'DB|' + it.id + '|' + it.title + '||' + (it.img || '') + '|' + (it.year || '') + '|' + (it.type || 'movie'),
                    vod_name: it.title,
                    vod_pic: it.img || '',
                    vod_remarks: it.year || ''
                });
            });
        } catch (e) { print('豆瓣搜索错误:' + e.message); }
    `,
}

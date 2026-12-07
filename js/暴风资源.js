// 暴风资源 drpy 规则（给 TVBox 用，走 drpy2.min.js，不用 jar）
// 接口：bfzyapi.com/api.php/provide/vod（2026-12-07 实测通，共 174555 条；https 也通）
// 写法照抄非凡资源.js：同款 JSON 采集站，同样有两条播放线。
// 去广告：暴风有两条线，bfzy 是 share 播放页（含广告）、bfzym3u8 是直连 m3u8，
// 默认播第一条，所以在二级里把直连 m3u8 排到前面，share 播放页放后面当备用。
// 注意：暴风的 type 34 是韩国剧，不是伦理片，千万别排除 34；要排除的是
// type 29（理论片，成人内容）。分类用的 8 个 id 均已实测有数据。
var rule = {
    title: '暴风资源',
    host: 'https://bfzyapi.com',
    homeUrl: '/api.php/provide/vod?ac=detail',
    searchUrl: '/api.php/provide/vod?ac=detail&wd=**&pg=fypage',
    detailUrl: '/api.php/provide/vod?ac=detail&ids=fyid', //非必填,二级详情拼接链接
    searchable: 2,
    quickSearch: 0,
    filterable: 1,
    play_parse: false,
    lazy: '',
    multi: 1,
    timeout: 5000,
    limit: 6,
    url: '/api.php/provide/vod?ac=detail&t=fyclass&pg=fypage&f=',
    class_name: '国产剧&香港剧&韩国剧&欧美剧&动作片&喜剧片&科幻片&动漫片',
    class_url: '31&33&34&32&21&22&24&39',
    推荐: 'json:list;vod_name;vod_pic;vod_remarks;vod_id', // double: true, // 推荐内容是否双层定位
    // 一级: 'json:list;vod_name;vod_pic;vod_remarks;vod_id',
    一级: `js:
        function getParam(url,name) {
            var reg = new RegExp("(^|&)" + name + "=([^&]*)(&|$)", "i");
            var r = url.split('?')[1].match(reg); //获取url中"?"符后的字符串并正则匹配
            var context = "";
            if (r != null)
                context = decodeURIComponent(r[2]);
            reg = null;
            r = null;
            return context == null || context == "" || context == "undefined" ? "" : context;
        }
        let d = [];
        // 忽略分类：29 是理论片（成人内容）。注意 34 是韩国剧，不要排除。
        var cate_exclude = '29'.split(',');
        let type_id = getParam(input,'t');
        if(cate_exclude.indexOf(String(type_id)) === -1){
            let html = request(input);
            let list = JSON.parse(html).list;
            list.forEach(function (it){
                if(cate_exclude.indexOf(String(it.type_id)) === -1){
                    d.push({
                        title:it.vod_name,
                        img:it.vod_pic,
                        desc:it.vod_remarks,
                        url:it.vod_id
                    });
                }
            });
        }
        setResult(d);
        // log(input);
    `,
    /**
     * 资源采集站，二级链接解析
     */
    // 二级: `json:list;vod_name;vod_pic;vod_remarks;vod_id`,
    二级: `js:
        let html = request(input);
        let list = JSON.parse(html).list;
        if(list.length===1){
           VOD = list[0];
            VOD.vod_blurb = (VOD.vod_blurb || '').replace(/　/g, '').replace(/<[^>]*>/g, '');
            VOD.vod_content = (VOD.vod_content || '').replace(/　/g, '').replace(/<[^>]*>/g, '');
            // 去广告：暴风资源有两条播放线路，bfzy 是 share 播放页（含广告）、bfzym3u8 是直连 m3u8。
            // 默认播第一条，所以把直连 m3u8 排到前面，share 播放页放后面当备用，默认播放不再经过广告页。
            try {
                var from = (VOD.vod_play_from || '').split('$$$');
                var urls = (VOD.vod_play_url || '').split('$$$');
                var pairs = [];
                for (var i = 0; i < urls.length; i++) {
                    pairs.push({ from: from[i] || '', url: urls[i] || '' });
                }
                pairs.sort(function (a, b) {
                    var sa = (a.url.indexOf('.m3u8') > -1) ? 0 : 1;
                    var sb = (b.url.indexOf('.m3u8') > -1) ? 0 : 1;
                    return sa - sb;
                });
                VOD.vod_play_from = pairs.map(function (p) { return p.from; }).join('$$$');
                VOD.vod_play_url = pairs.map(function (p) { return p.url; }).join('$$$');
            } catch (e) {}
        }
    `,
    /**
     * 搜索解析 过滤部分资源
     */
    // 搜索: 'json:list;vod_name;vod_pic;vod_remarks;vod_id',
    搜索: `js:
        let d = [];
        // 忽略分类：29 是理论片（成人内容）。注意 34 是韩国剧，不要排除。
        var cate_exclude = '29'.split(',');
        let html = request(input);
        let list = JSON.parse(html).list;
        list.forEach(function (it){
            if(cate_exclude.indexOf(String(it.type_id)) === -1){
                d.push({
                    title:it.vod_name,
                    img:it.vod_pic,
                    desc:it.vod_remarks,
                    url:it.vod_id
                });
            }
        });
        setResult(d);
    `,
}

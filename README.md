# 新 TVBox 配置

本地草稿：
**没有建 GitHub 仓库，没有推任何代码，没有部署 Cloudflare。**

部署时把 `api.json` 里的 `__TV_DOMAIN__` 全部替换成真实域名
（已定：`tv.******.xyz`），再把整个目录推到新仓库，由 Worker 对外提供。
`build_api.py` 可重新生成 `api.json`。

## 目录

| 文件 | 说明 |
|---|---|
| `api.json` | 新配置：15 个源、8 个解析、2 个直播 |
| `build_api.py` | 生成 `api.json` 的脚本 |
| `spider.jar` | 沿用旧配置的 CatVod 爬虫引擎（已反编译验明，无需重写） |
| `spider-src/` | spider.jar 的 jadx 反编译源码（参考用） |
| `configjar-src/` | 空。`xyq/jar/config.jar` 未反编译——它不在 api.json 里引用，作用不明，先不动 |
| `api/drpy2.min.js`、`gbk.js`、`模板.js` | drpy JS 引擎（沿用旧配置） |
| `js/` | 8 个 drpy 规则：芒果/爱奇艺/优酷/腾讯/搜狗/量子资源/金牌影视 + **新建的央视网.js** |
| `json/` | 2 个规则：戏曲多多（莆仙戏已保留）、在线之家 zxzj.json |
| `tv-worker.js` | 父代理准备的 Cloudflare Worker（本任务未动） |

## spider.jar 反编译结论

- jar 里只有一个 `classes.dex`（2025-04-08），包名 `com.github.catvod.spider`，共 872 个类——
  是标准 CatVod 爬虫合集（merge 混淆版）。字符串用 `GXp.d()` 加密（hex + XOR，密钥 `dZJDcA`），已全部解开。
- 实现的爬虫（与旧 api.json 的 `csp_*` 一一对应）：`JianPian`、`XYQHiker`、`XYQBiu`、
  `XYQHikerAL`、`XYQBiuAL`、`BLSGod`（80S）、`Bdys`（哔嘀）、`Ddys`（低端）、`Kuaikan`（快看）、
  `LiteApple`（小苹果）、`Mp4Mov`、`New6v`、`QnMp4`（七妹）、`SP360`（360）、`SeedHub`、`Xunlei8`、
  `Yisou`、`Bili`、`Alist`、`AppYs`、`LocalFile`、`PushAgent` 等。
- **规则机制**：`XYQHiker` 是通用规则引擎，`ext` 给一个 JSON 规则文件（`xyq/json/*.json`），
  里面用 `分类链接/分类名称/搜索链接/…` + Jsoup 式选择器（`a&&title`、`img&&src`）+ `{cateId}/{catePg}/{wd}`
  占位符描述一个站；`XYQBiu` 同理，用另一套 Biu 格式（`homeUrl/list/detail/playlist/play/search`，
  `[前缀, 后缀, 偏移]` 五元组）。**站点逻辑全在 JSON 规则里，不在 jar 里**——
  所以 jar 本身不用重写，修规则文件 + 换 api.json 就够了。jar 里还内置了：
  阿里云盘链接提取、MacCMS `MacPlayerConfig` 解析、验证码站点的 `ajax/verify_check` 处理、
  `m3u8.pw/Cache` 等播放直链处理。
- `JianPian` 的真实接口（解开后）：基地址 `https://api2.rinhome.com`，
  分类 `/api/crumb/list?…&channel=wandoujia`，详情 `/api/node/detail?channel=wandoujia&id=`，
  搜索 `/api/video/search?page=1&key=`；启动时用阿里 DNS 查 `jpmobile.jianpiandns.com` 的 TXT 记录
  动态拿当前 API 域名（现为 `apijp.jianpianedge.com, apijp.swsw52436.cc`）。
- `config.jar`（2.0M，dex 2025-06-12）**不在 api.json 里引用**，疑似 XYQ 应用的资源包或遗留物，
  新配置里不引用它；要不要删，等确认它没别的用途再定。


## 新 api.json 源单（15 个）与核实状态（2026-12-06 实测）

| 源 | 类型 | 状态 |
|---|---|---|
| 官源 芒果TV | drpy 百忙无果.js | 基本可用。列表 `pianku.api.mgtv.com/rider/list` 200 真数据；详情 `pcweb.api.mgtv.com` 200（之前一次 000 是偶发）；搜索 `mobileso.bz.mgtv.com` 回 401，需进 App 再验 |
| 官源 爱奇艺 | drpy 奇珍异兽.js | 可用。`pcw-api.iqiyi.com` 200 |
| 官源 优酷视频 | drpy 优酷.js | 可用。`search.youku.com` 302，站 alive |
| 官源 腾讯视频 | drpy 腾云驾雾.js | 可用。`pbaccess.video.qq.com` 200 |
| 📺央视网[官] | drpy **央视网.js（新建）** | **链路已验证**（见下）。直播台不在此源，在 live.txt / webview.m3u 里 |
| 🔨荐片 | csp_JianPian | **目前坏的**。`api2.rinhome.com` 超时；TXT 给的两个新域名 API 全 404（带鉴权头也 404）；ext 的 `apijp.rinhome.com` 根目录 200 但 API 同样 404。已保留在配置里等后端恢复或换新版爬虫，不要指望它现在能出片 |
| 官源 搜狗 | drpy 菜狗.js | 可用。`v.sogou.com` 200 真页面 |
| 🎻戏曲多多 | csp_XYQHiker | 可用，莆仙戏已验证（见上） |
| 🏠在线之家 | csp_XYQBiu + zxzj.json | 规则已取到（dlgt7/TVbox-interface 的 `xbiu/zxzj.json`，Biu 格式，站 `www.zxzj.vip`，分类 电影/美剧/韩剧/日剧/泰剧/动漫）。**但本站从这台机器连不上**：DNS 解析到 198.18.142.93/94（过滤段），HTTP(S) 超时。可能是这条出口被挡，也可能站挂了——**必须在电视/App 里实测**，不通就先隐藏此源 |
| 量子资源 | drpy 量子资源.js | 可用。`cj.lzcaiji.com` 200，167,275 条。**已做去广告**（见下）：直连 m3u8 线路排第一，share 广告页线路放后面当备用 |
| 金牌影视 | drpy 金牌影视.js | 站 alive（`m.sunnafh.com` 302），但接口要签名，App 里再验 |
| 🍊柚子资源 | type 0 API | 可用。`api.yzzy-api.com` 200，22KB 数据 |
| 🐞360影视 | csp_SP360 | 可用。`api.web.360kan.com` 200 真数据 |
| 🐞小苹果影视 | csp_LiteApple | 可用。`item.xpgcom.com` 200，`{"code":200,"msg":"success"}` |
| 🧲80S影视 | csp_BLSGod | 可用。`www.80sgod.com` 200 真页面 |


> 2026-12-06 21:22 删掉兔小贝、樱花动漫、动漫巴士、斗鱼直播、虎牙直播、看一看影视 6 个源，已从 api.json、build_api.py 和 json/ 里删掉（源数 21 → 15），其余 15 个不动。

直播：只用一个源 `https://putian.750319.xyz/merged.txt`（daily-nodes，10 组、约 300 台，Worker 现取永远新鲜；电影走 Worker 302/改写，地址不带过期签名），EPG `epg.v1.mk`。不再用老 IPTV 仓库的 live.txt/webview.m3u。
旧配置里那个没人用的 `3d75…m3u`（67 台只剩 8 台能播）已丢弃；`ipv4.m3u`（suxuang，alive）可作备用，
这次没放进去，需要时一行加上。

### 央视网新规则（js/央视网.js）是怎么工作的

旧 `xyq/json/cctv.json` 只有 `{"errcode":"1001","msg":"url error"}`——
实测发现这串就是调错了的 `api.cntv.cn/video/videolistById` 的原样返回，说明旧源是拿错了参数的 CNTV 接口。
新规则改走两条已验证的接口：

1. 列表/搜索：`https://search.cctv.com/ifsearch.php?page=fypage&qtext=关键词&type=video`
   → 200，`{total:141499, list:[{id,title,channel,urllink,imglink,durations}]}`（搜“新闻联播”实测）。
2. 播放：从 `imglink` 里取 32 位 guid → `https://vdn.apps.cntv.cn/api/getHttpVideoInfo.do?pid=<guid>`
   → 200，`{ack:"yes", hls_url:"https://hls.cntv.cdn20.com/.../main.m3u8?maxbr=2048", video:{chapters:[mp4 450/850/1200/2000]}}`，
   另有 `title/image/column/play_channel`。guid 取不到时回退到抓视频页 HTML 里的 `guid = "…"`。
   （`js/央视网.js` 已过 `node --check`。分类是 13 个关键词：新闻联播、焦点访谈、今日说法、等着我、
   开讲啦、综艺、纪录片、体育、军事、农业、少儿、戏曲、美食。）

## 去广告（量子资源重点）

量子资源的广告特别多，原因是它每部片有两条播放线路：

- `liangzi`：`https://v.lzcdn27.com/share/…`、`https://lzv34.com/share/…` 这类 **share 播放页**，
  点开是带广告的网页播放器，广告就从这里来；
- `lzm3u8`：`https://lzv34.com/…/index.m3u8` 这类**直连 m3u8**，直接就是视频流，不经过广告页。

旧规则默认播第一条（`liangzi`，广告页），所以广告特别多。
`js/量子资源.js` 的二级里已加了重排：把直连 m3u8 的线路排到前面、share 播放页放后面当备用，
默认播放不再经过广告页（已用真实 API 数据模拟验证：重排后 `vod_play_from` 为 `lzm3u8$$$liangzi`，
第一条就是直连 m3u8）。share 线路仍保留在第二条，万一直连线路挂了可手动切过去。

注意：本机出口连不上量子资源的视频 CDN（`v.lzcdn25.com` / `lzv34.com` / `v.lzcdn27.com` 均 404），
所以没法直接抓 m3u8 验证里面是否还有贴片分片。如果直连 m3u8 本身还带广告分片，需要在电视上确认后
再做分片级过滤。解析用的 8 个解析本身都是常见的去广告解析（见下），官源走解析时广告也由解析去掉。

## 解析（8 个，按实测响应从快到慢排）

单次采样（本机出口，2026-12-06，仅测服务端响应，不等于解析成功率）：

| 解析 | 测得 |
|---|---|
| -虾米- `jx.xmflv.com` | 200，0.83s |
| -77解析- `jx.77flv.cc` | 200，0.93s |
| -盘古- `playm3u8.cn` | 200，1.07s |
| -冰豆- `bd.jx.cn` | 200，1.16s |
| -咸鱼- `jx.xymp4.cc` | 200，1.18s |
| -夜幕- `yemu.xyz` | 200，1.78s（页面 64KB，偏重） |
| -淘片- `jx.yparse.com` | 301，2.21s（有跳转，最慢） |
| Web聚合（type 3） | 兜底，放最后 |

#!/usr/bin/env python3
"""Build the draft api.json for the new clean TVBox config.
Base URL placeholder __TV_DOMAIN__ -> replace with the real domain
(e.g. tv.750319.xyz) when the Worker/repo is live.
Source selection and liveness: see README.md in this folder.
"""
import json

D = "https://__TV_DOMAIN__"   # <-- replace with https://tv.750319.xyz when deploying
EPG = "https://epg.v1.mk/json?ch={name}&date={date}"

old = json.load(open("/home/hatch/workspace/iptv-upgrade/xyq/api.json", encoding="utf-8"))
yzzy_cats = [s for s in old["sites"] if s.get("name") == "🍊柚子资源"][0]["categories"]

DRPY = D + "/api/drpy2.min.js"

def js_site(key, name, jsfile):
    return {"key": key, "name": name, "type": 3, "api": DRPY,
            "ext": D + "/js/" + jsfile}

def hiker_site(key, name, jsonfile):
    return {"key": key, "name": name, "type": 3, "api": "csp_XYQHiker",
            "searchable": 1, "quickSearch": 1, "filterable": 1,
            "ext": D + "/json/" + jsonfile}

sites = [
    # ---- 官源 (drpy JS, host-verified 2026-12-06) ----
    js_site("drpy_js_百忙无果", "官源 | 芒果TV[js]", "百忙无果.js"),
    js_site("drpy_js_奇珍异兽", "官源 | 爱奇异[js]", "奇珍异兽.js"),
    js_site("drpy_js_优酷", "官源 | 优酷视频[js]", "优酷.js"),
    js_site("drpy_js_腾云驾雾", "官源 | 腾讯视频[js]", "腾云驾雾.js"),
    # ---- CCTV 点播/搜索 (new drpy rule, verified chain search.cctv.com + vdn.apps.cntv.cn) ----
    js_site("drpy_js_央视网", "📺央视网[官]", "央视网.js"),
    # ---- 荐片 (user-requested; NOTE: API 404s as of 2026-12-06, see README) ----
    {"key": "csp_JianPian", "name": "🔨荐片", "type": 3, "api": "csp_JianPian",
     "playerType": 1, "searchable": 1, "quickSearch": 1, "filterable": 1,
     "ext": "http://apijp.rinhome.com"},
    # ---- 搜狗 (drpy JS) ----
    js_site("drpy_js_菜狗", "官源 | 搜狗[js]", "菜狗.js"),
    # ---- 戏曲多多 (Hiker rule; 莆仙戏 first category, preserved verbatim) ----
    hiker_site("csp_XYQHiker_戏曲多多", "🎻戏曲多多", "戏曲多多.json"),
    # ---- 在线之家 (Biu rule; site unreachable from this VM, needs in-app test) ----
    {"key": "csp_XYQBiu_在线之家", "name": "🏠在线之家", "type": 3, "api": "csp_XYQBiu",
     "searchable": 1, "quickSearch": 1, "filterable": 1,
     "ext": D + "/json/zxzj.json"},
    # ---- 资源站 (drpy JS / type-0 API) ----
    js_site("drpy_js_量子资源", "量子资源[js]", "量子资源.js"),
    js_site("drpy_js_金牌", "金牌影视[js]", "金牌影视.js"),
    {"key": "柚子资源", "name": "🍊柚子资源", "type": 0,
     "api": "https://api.yzzy-api.com/inc/api.php",
     "searchable": 1, "quickSearch": 1, "categories": yzzy_cats},
    # ---- 爬虫类 (csp_ built-ins in spider.jar, hosts verified alive 2026-12-06) ----
    {"key": "360_spider", "name": "🐞360影视", "type": 3, "api": "csp_SP360",
     "searchable": 1, "quickSearch": 1, "filterable": 1},
    {"key": "csp_LiteApple", "name": "🐞小苹果影视", "type": 3, "api": "csp_LiteApple",
     "searchable": 1, "quickSearch": 1, "filterable": 1},
    {"key": "csp_BLSGod", "name": "🧲80S影视", "type": 3, "api": "csp_BLSGod",
     "searchable": 1, "quickSearch": 1, "filterable": 1},
    # ---- 知名度高的补充源 (Hiker rules, hosts verified alive 2026-12-06) ----
    hiker_site("csp_XYQHiker_兔小贝", "🐰兔小贝", "兔小贝.json"),
    hiker_site("csp_XYQHiker_樱花动漫", "🌸樱花动漫", "樱花动漫.json"),
    hiker_site("csp_XYQHiker_动漫巴士", "🚌动漫巴士", "动漫巴士.json"),
    hiker_site("csp_XYQHiker_斗鱼直播", "🐟斗鱼直播", "斗鱼直播.json"),
    hiker_site("csp_XYQHiker_虎牙直播", "🐯虎牙直播", "虎牙直播.json"),
    hiker_site("csp_XYQHiker_看一看影视", "👀看一看影视", "看一看影视.json"),
]

# Parses ordered fastest-first (single-sample response time from this VM, 2026-12-06):
# 虾米 0.83s, 77解析 0.93s, 盘古 1.07s, 冰豆 1.16s, 咸鱼 1.18s, 夜幕 1.78s, 淘片 2.21s(301)
# zui 已死，已去掉；Web聚合 (type 3) 放最后做兜底。
parses = [
    {"name": "-虾米-", "type": 0, "url": "https://jx.xmflv.com/?url="},
    {"name": "-77解析-", "type": 0, "url": "https://jx.77flv.cc/?url="},
    {"name": "-盘古-", "type": 0, "url": "https://www.playm3u8.cn/jiexi.php?url="},
    {"name": "-冰豆-", "type": 0, "url": "https://bd.jx.cn/?url="},
    {"name": "-咸鱼-", "type": 0, "url": "https://jx.xymp4.cc/?url="},
    {"name": "-夜幕-", "type": 0, "url": "https://yemu.xyz/?url="},
    {"name": "-淘片-", "type": 0, "url": "https://jx.yparse.com/index.php?url="},
    {"name": "Web聚合", "type": 3, "url": "Web"},
]

lives = [
    {"name": "live", "type": 0, "url": D + "/live.txt", "epg": EPG},
    {"name": "webview.m3u", "type": 0, "url": D + "/webview.m3u", "epg": EPG},
]

cfg = {
    "spider": D + "/spider.jar",
    "wallpaper": old.get("wallpaper", "https://picsum.photos/1280/720/?blur=2"),
    "logo": old.get("logo", ""),
    "lives": lives,
    "sites": sites,
    "parses": parses,
    "flags": old.get("flags", []),
    "rules": old.get("rules", []),
    "ijk": old.get("ijk", []),
    "ads": old.get("ads", []),
}

with open("/home/hatch/workspace/iptv-new/api.json", "w", encoding="utf-8") as f:
    json.dump(cfg, f, ensure_ascii=False, indent=1)

print("sites:", len(sites))
for s in sites:
    print(" -", s["name"], "|", s["api"][:40], "|", str(s.get("ext", ""))[:60])
print("parses:", len(parses), "| lives:", len(lives))
print("spider:", cfg["spider"])

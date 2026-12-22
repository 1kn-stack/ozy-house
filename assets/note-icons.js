/**
 * note-icons.js — OZY HOUSE 컵노트 일러스트
 * 32 그리드 · 평면 2톤(본색 + 오른쪽 아래 그림자) · 윤곽선 없음 · 왼쪽 위 하이라이트.
 * 사용: window.noteIcon('레몬밤', 'herb', 24)  // 노트명, 카테고리(폴백), 크기
 */
(function () {
  var LEAF = '#4f8a3d', LEAF2 = '#3b6d2e', STEM = '#7a5230';
  var hi = function (x, y, r) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + (r || 2.2) + '" ry="' + (r || 2.2) * .7 + '" fill="#fff" opacity=".45" transform="rotate(-35 ' + x + ' ' + y + ')"/>'; };
  var leaf = function (x, y, rot) { return '<path transform="translate(' + x + ' ' + y + ') rotate(' + (rot || 0) + ')" d="M0 0c1-4 5-6 9-5-1 4-5 6-9 5z" fill="' + LEAF + '"/>'; };
  var stem = function (d) { return '<path d="' + d + '" stroke="' + STEM + '" stroke-width="1.8" fill="none" stroke-linecap="round"/>'; };
  // 원형 과일: 본색 a, 그림자 b
  var ball = function (a, b, cx, cy, r) { cx = cx || 16; cy = cy || 18; r = r || 10; return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + a + '"/><path d="M' + (cx + r * .55) + ' ' + (cy - r * .835) + 'A' + r + ' ' + r + ' 0 1 1 ' + (cx - r * .835) + ' ' + (cy + r * .55) + 'A' + r * 1.25 + ' ' + r * 1.25 + ' 0 0 0 ' + (cx + r * .55) + ' ' + (cy - r * .835) + 'z" fill="' + b + '"/>' + hi(cx - r * .4, cy - r * .45, r * .24); };
  var round = function (a, b) { return stem('M16 9c0-2 .5-3.500 2-5') + leaf(17, 8, 0) + ball(a, b); };
  var stone = function (a, b, blush) { return leaf(16, 8, -5) + '<path d="M16 8.500c6-3.500 11.500 1.500 11.500 8 0 6.500-5.500 11.500-11.500 11.500S4.500 23 4.500 16.500C4.500 10 10 5 16 8.500z" fill="' + a + '"/><path d="M22 7.800c3.500 1.300 5.500 4.900 5.500 8.700C27.500 23 22 28 16 28c-3.400 0-6.600-1.600-8.800-4.200C17 24 23 17 22 7.800z" fill="' + b + '"/><path d="M16 8.500c-2.500 4-2.500 9 0 13" stroke="' + (blush || b) + '" stroke-width="1.700" fill="none" stroke-linecap="round"/>' + hi(9.5, 13); };
  var slice = function (rind, flesh, line) { return '<circle cx="16" cy="16" r="12" fill="' + rind + '"/><circle cx="16" cy="16" r="9.800" fill="' + line + '"/><g fill="' + flesh + '">' + [0, 60, 120, 180, 240, 300].map(function (r) { return '<path transform="rotate(' + r + ' 16 16)" d="M16 14.600 12.300 8.500c2-1.700 5.400-1.700 7.400 0z"/>'; }).join('') + '</g>'; };
  var berries = function (a, b, crown) { return [[10.5, 19, 6.500], [21.5, 19.500, 6.500], [16, 11.500, 6.500]].map(function (p) { return ball(a, b, p[0], p[1], p[2]) + (crown ? '<path transform="translate(' + p[0] + ' ' + (p[1] - 1) + ')" d="M-2.200 0 0-2.200 2.200 0 0 2.200z" fill="' + crown + '"/>' : ''); }).join(''); };
  var cluster = function (a, b, top) { var o = ''; [[16, 25], [12.5, 20.500], [19.500, 20.500], [9.500, 15.500], [16, 15.500], [22.500, 15.500]].forEach(function (p) { o += ball(a, b, p[0], p[1], 4.200); }); return stem('M16 12V5') + leaf(16, 9, 0) + o + (top || ''); };
  var drupe = function (a, b) { return leaf(14, 8, 0) + '<g>' + [[16, 11], [11.500, 14.500], [20.500, 14.500], [16, 17], [11.800, 20.500], [20.200, 20.500], [16, 24.500]].map(function (p) { return ball(a, b, p[0], p[1], 4.300); }).join('') + '</g>'; };
  var flower = function (a, b, c, n) { var o = ''; n = n || 5; for (var i = 0; i < n; i++) o += '<path transform="rotate(' + (360 / n * i) + ' 16 16)" d="M16 16c-5-3-5.500-9-3-12 1.200-1 4.800-1 6 0 2.500 3 2 9-3 12z" fill="' + (i % 2 ? b : a) + '"/>'; return o + '<circle cx="16" cy="16" r="3.300" fill="' + c + '"/>'; };
  var sprig = function (a, b) { return '<path d="M16 29V6" stroke="' + b + '" stroke-width="1.800" stroke-linecap="round"/>' + [[24, 0], [17, 0], [10.500, 0]].map(function (p, i) { var s = 1.150 - i * .15; return '<g transform="translate(16 ' + p[0] + ') scale(' + s + ')"><path d="M0 0c2-6 6-7.500 10-7C9.500-2 5 1 0 0z" fill="' + a + '"/><path d="M0 0c-2-6-6-7.500-10-7C-9.500-2-5 1 0 0z" fill="' + b + '"/></g>'; }).join('') + '<path d="M16 8c-2-2-2-4 0-6 2 2 2 4 0 6z" fill="' + a + '"/>'; };
  var spike = function (a, b) { return '<path d="M16 30V14" stroke="' + LEAF + '" stroke-width="1.800" stroke-linecap="round"/><path d="M16 28c-1-4-4-5-7-5 0 3 3 6 7 5z" fill="' + LEAF + '"/>' + [[16, 3.500], [12.800, 7], [19.200, 7], [12.300, 11.500], [19.700, 11.500], [16, 9.500], [12.800, 16], [19.200, 16], [16, 14]].map(function (p, i) { return '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="2.900" ry="2.500" fill="' + (i % 2 ? b : a) + '"/>'; }).join(''); };
  var cube = function (a, b, c) { return '<path d="m16 5 11 5.500L16 16 5 10.500z" fill="' + a + '"/><path d="M5 10.500 16 16v12L5 22.500z" fill="' + b + '"/><path d="M27 10.500 16 16v12l11-5.500z" fill="' + c + '"/>'; };
  var glass = function (liq, liq2, extra) { return '<path d="M7 6h18l-2.500 21h-13z" fill="#dfe8ea"/><path d="M8 13h16l-1.700 14H9.700z" fill="' + liq + '"/><path d="M19.500 13H24l-1.700 14h-5z" fill="' + liq2 + '"/>' + (extra || ''); };
  var nut = function (a, b, cap) { return '<path d="M6 14c0 8 5 14 10 14s10-6 10-14z" fill="' + a + '"/><path d="M21 14h5c0 8-5 14-10 14 4-3 5.500-8 5-14z" fill="' + b + '"/><path d="M5 14C5 8 10 5 16 5s11 3 11 9c-7 2.500-15 2.500-22 0z" fill="' + cap + '"/>' + hi(10.500, 19, 1.800); };
  var jar = function (a, b) { return '<rect x="9" y="4" width="14" height="4.500" rx="1.500" fill="#8a5a34"/><path d="M8 9.500h16l2 4v11a3.500 3.500 0 0 1-3.500 3.500h-13A3.500 3.500 0 0 1 6 24.500v-11z" fill="' + a + '"/><path d="M21 9.500h3l2 4v11a3.500 3.500 0 0 1-3.500 3.500h-4C22 23 22 15 21 9.500z" fill="' + b + '"/><path d="M10 16h9v6h-9z" fill="#fff" opacity=".75"/>'; };
  var candy = function (a, b) { return '<path d="M9 16 2.500 10.500v11zM23 16l6.500-5.500v11z" fill="' + b + '"/><circle cx="16" cy="16" r="8" fill="' + a + '"/><path d="M12 9.200c5 2 7 7 5.500 14.600M18 8.300c4.500 3 6 7.500 5 11.400" stroke="' + b + '" stroke-width="2.200" fill="none"/>' + hi(11.500, 12.500, 1.700); };
  var wedge = function (rind, flesh, seed, line) { return '<path d="M3 10h26a13 13 0 0 1-26 0z" fill="' + rind + '"/><path d="M5.200 10h21.600a10.800 10.800 0 0 1-21.600 0z" fill="' + (line || '#eef3d8') + '"/><path d="M6.800 10h18.400a9.200 9.200 0 0 1-18.400 0z" fill="' + flesh + '"/>' + (seed ? '<g fill="' + seed + '"><ellipse cx="12" cy="13" rx=".9" ry="1.400"/><ellipse cx="16" cy="15.500" rx=".9" ry="1.400"/><ellipse cx="20" cy="13" rx=".9" ry="1.400"/></g>' : ''); };
  var half = function (skin, flesh, core, dots) { return '<circle cx="16" cy="16" r="12" fill="' + skin + '"/><circle cx="16" cy="16" r="9.700" fill="' + flesh + '"/><circle cx="16" cy="16" r="5.500" fill="' + core + '"/><g fill="' + dots + '">' + [0, 60, 120, 180, 240, 300].map(function (r) { return '<ellipse transform="rotate(' + r + ' 16 16)" cx="16" cy="12.300" rx=".9" ry="1.500"/>'; }).join('') + '</g>'; };

  var G = {
    lemon: function () { return leaf(20, 8, 0) + '<path d="M5 24c-1.500-.500-1.500-2.500-.5-3.500C4 12 11 5.500 20 7c1.500-1 4 0 4 2 5 6 2.500 15-5 18-4.500 1.800-9.500 1-12.500-2-.5.300-1 .2-1.500-1z" fill="#f4cc3a"/><path d="M24 9c5 6 2.500 15-5 18-4.500 1.800-9.500 1-12.500-2C17 25.500 24 19 24 9z" fill="#dca91f"/>' + hi(12, 14, 2.400); },
    orange: function () { return slice('#ee8a28', '#f6a440', '#fdeccb'); },
    grapefruit: function () { return slice('#f0a04a', '#ec6f61', '#fbe2d3'); },
    lime: function () { return slice('#6a9c39', '#a8cc5e', '#eff5d8'); },
    bergamot: function () { return round('#b9c04a', '#949b33'); },
    peach: function () { return stone('#f6a988', '#ea7f68'); },
    apricot: function () { return stone('#f5ae52', '#e28b36'); },
    nectarine: function () { return stone('#ee7a4c', '#cf4a3a'); },
    plum: function () { return stone('#8b4a86', '#66305f'); },
    cherry: function () { return stem('M11 19C12 12 15 7 21 4M21 19c0-6 0-11 0-15') + leaf(20, 5, 10) + ball('#c92b3d', '#96182c', 10, 22, 6.500) + ball('#c92b3d', '#96182c', 22, 22, 6.500); },
    strawberry: function () { return '<path d="M16 9c8-3 12 1.500 11 7.500S20 29 16 29 6 22.500 5 16.500 8 6 16 9z" fill="#df3b47"/><path d="M23.500 8.200c3 1.500 4.100 4.700 3.500 8.300C26 22.500 20 29 16 29c-1.500 0-3.300-.9-5-2.300C20 24 24.500 16.500 23.500 8.200z" fill="#b72638"/><g fill="#ffd98a"><ellipse cx="11" cy="15" rx=".8" ry="1.200"/><ellipse cx="16" cy="18" rx=".8" ry="1.200"/><ellipse cx="21" cy="15" rx=".8" ry="1.200"/><ellipse cx="13" cy="22" rx=".8" ry="1.200"/><ellipse cx="19" cy="22.500" rx=".8" ry="1.200"/></g><path d="M16 10c-3 2-6 1.500-8-1 3-.5 4-2 8-5 4 3 5 4.500 8 5-2 2.500-5 3-8 1z" fill="' + LEAF + '"/>'; },
    raspberry: function () { return drupe('#dd4a72', '#b52a55'); },
    cranberry: function () { return berries('#c42c3e', '#92192d', '#e98a8f'); },
    redberry: function () { return berries('#d8475a', '#a82c42', '#f2aab0'); },
    blueberry: function () { return berries('#5166b0', '#374885', '#8fa0d8'); },
    blackberry: function () { return drupe('#5b3a72', '#3f2653'); },
    grape: function () { return cluster('#7d4a94', '#5b3170'); },
    greengrape: function () { return cluster('#b3c95a', '#8aa53b'); },
    mango: function () { return stem('M21 7c0-1.500.5-2.500 1.500-3.500') + leaf(21, 7, 15) + '<path d="M21 6.500c6 1.500 8 7.500 5.500 13S17 29 11.500 28 3 21.500 5.500 17 14 5 21 6.500z" fill="#f6b23c"/><path d="M24.500 8c4 2.700 4.300 7.500 2 11.500C23.500 25 17 29 11.500 28c-1.500-.3-3-1-4.200-2C18 25 25 18 24.500 8z" fill="#e8743a"/>' + hi(12.500, 15, 2.500); },
    pineapple: function () { return '<path d="M16 11C12 9 11 5 11.500 2c2 1 3.500 2.500 4.500 4.500C17 4.500 18.500 3 20.500 2 21 5 20 9 16 11z" fill="' + LEAF + '"/><rect x="8" y="10" width="16" height="19" rx="7.500" fill="#f0b838"/><path d="M20 10.800c2.400 1.200 4 3.700 4 6.700v4a7.500 7.500 0 0 1-12.500 5.600C19 26 21.500 18 20 10.800z" fill="#d8942a"/><path d="m9 15 10 12M13 10.500l10.500 13M23 14 12 27.500M19 10.500 8.500 22" stroke="#b87320" stroke-width="1.200"/>'; },
    passion: function () { return half('#6d3a63', '#f7e6c8', '#f0a92f', '#3a2430'); },
    guava: function () { return half('#8fb150', '#f9d9d0', '#ee8391', '#fbe7c8'); },
    kiwi: function () { return half('#8a6a3c', '#94bb48', '#eef0cf', '#2f2a20'); },
    banana: function () { return '<path d="M8 4c1 9 7 16 19 17 1 2 .5 4-1 5C13 29 4 20 5 5c.5-1.500 2-2 3-1z" fill="#f6d24a"/><path d="M5 8C6 19 14 26 26.500 23.500c.2 1-.1 1.900-.5 2.500C13 29 4.500 20.500 5 8z" fill="#dba92c"/><path d="M5 5c.5-1.500 2-2 3-1l.3 2.500-3.300.5z" fill="#7a5230"/>'; },
    melon: function () { return wedge('#8cad5a', '#f5c98a', '#fbe9c4'); },
    greenmelon: function () { return wedge('#a9bd72', '#cfe39a', '#f6f3cf'); },
    watermelon: function () { return wedge('#3f8a47', '#e8505b', '#3a2024'); },
    lychee: function () { return stem('M16 9V4') + ball('#dc6674', '#b8444f') + '<g fill="#f3a5a8"><circle cx="13" cy="15" r="1"/><circle cx="18" cy="14" r="1"/><circle cx="12" cy="20" r="1"/><circle cx="17" cy="20" r="1"/><circle cx="21.500" cy="18" r="1"/></g>'; },
    mangosteen: function () { return ball('#6f3458', '#4f203e', 16, 19, 10) + '<path d="M16 11c-4 2.500-8 1-9-2 3-1 5-.5 9 0 4-.5 6-1 9 0-1 3-5 4.500-9 2z" fill="' + LEAF + '"/><rect x="14.700" y="4" width="2.600" height="5" rx="1.200" fill="' + STEM + '"/>'; },
    apple: function () { return stem('M16 10c0-2.500.5-4 2-6') + leaf(17, 8, 0) + '<path d="M16 10c5-3 11 0 11 7s-5 11.500-8 11.500c-1.300 0-2-.6-3-.6s-1.700.6-3 .6C10 28.500 5 24 5 17s6-10 11-7z" fill="#d8433f"/><path d="M22.500 9c2.800 1.200 4.500 4 4.500 8 0 7-5 11.500-8 11.500-1.300 0-2-.6-3-.6s-1.700.6-3 .6c-1 0-2.200-.5-3.400-1.300C18.500 26.500 24 18.500 22.500 9z" fill="#ad2a31"/>' + hi(10, 15, 2.200); },
    pear: function () { return stem('M17 7c0-1.500.5-2.500 1.500-3.500') + leaf(17, 7, 5) + '<path d="M16.500 6c3 0 4.500 2.500 4.500 5.500 0 3 4.500 4.500 4.500 9.500 0 5-4.500 8-9.500 8s-9.500-3-9.500-8c0-5 5-6.500 5.500-9.500S13.500 6 16.500 6z" fill="#c7cc58"/><path d="M19.500 7.300c1 1 1.500 2.500 1.500 4.200 0 3 4.500 4.500 4.500 9.500 0 5-4.500 8-9.500 8-2.300 0-4.500-.6-6.200-1.800C19 26 21.500 16 19.500 7.300z" fill="#a3aa3b"/>' + hi(11.500, 19, 2); },
    fig: function () { return '<path d="M16 4c1 4 3 5.500 6 8.500 3.500 3.500 5 6.500 4 10-1.200 4-5.500 6-10 6s-8.800-2-10-6c-1-3.500.5-6.500 4-10C13 9.500 15 8 16 4z" fill="#6c4478"/><ellipse cx="16" cy="20" rx="7" ry="6" fill="#f4dcc0"/><ellipse cx="16" cy="20" rx="5" ry="4.200" fill="#cf5a5e"/><g fill="#f7dfa8"><circle cx="14" cy="19" r=".8"/><circle cx="17.500" cy="18.500" r=".8"/><circle cx="16" cy="21.500" r=".8"/><circle cx="19" cy="21" r=".8"/></g>'; },
    dried: function () { return '<path d="M5 15c0-5 4-8 8-7s5 4 4 8-4 6-7 5.500S5 18.500 5 15z" fill="#7a4532"/><path d="M15 20c0-5 4-7.500 7.500-6.500S28 18 27 22s-4 5.500-7 5S15 23.500 15 20z" fill="#93583a"/><path d="M8 12c2 1 3 3 2.500 6M12 10.500c1.500 1.500 2 3 1.500 5M19 17c1.800 1.200 2.500 3 2 6M23 16.500c1.200 1.500 1.500 3 1 5" stroke="#542a1f" stroke-width="1.300" fill="none" stroke-linecap="round"/>'; },
    coconut: function () { return '<circle cx="16" cy="17" r="12" fill="#6f4a30"/><ellipse cx="16" cy="13.500" rx="10.500" ry="7.500" fill="#fbf7ec"/><ellipse cx="16" cy="14.500" rx="7.500" ry="5" fill="#dfe6df"/>'; },
    jasmine: function () { return leaf(21, 27, -10) + flower('#fffaf0', '#efe3cc', '#e9b949', 5); },
    floral: function () { return flower('#ef9db4', '#dd7c9b', '#f6d27a', 5); },
    violet: function () { return flower('#8b6fc4', '#6c4fa8', '#f3cf5b', 5); },
    hibiscus: function () { return flower('#e2536b', '#c2364f', '#f6d27a', 5); },
    rose: function () { return leaf(20, 27, 0) + ball('#dc4d66', '#b42f4a', 16, 14, 10.500) + '<path d="M11 13c0-3.500 3-5 5.500-4.500 3 .6 4.500 3 3.800 5.500-.7 2.300-3.300 3-5 2-1.300-.8-1.300-2.600 0-3.200M8 17c3 4.500 11 5 15 .5" stroke="#f7b3bf" stroke-width="1.600" fill="none" stroke-linecap="round"/>'; },
    lavender: function () { return spike('#9d84cf', '#7a60b3'); },
    acacia: function () { return spike('#fbf1c9', '#eed889'); },
    herb: function () { return sprig('#6fae5a', '#4a8a45'); },
    eucalyptus: function () { return sprig('#8fb5a2', '#648f7d'); },
    lemongrass: function () { return '<path d="M13 29C12 19 9 11 4 6c8 3 11 12 12 23z" fill="#a9bf55"/><path d="M16 29c0-10 1-19 4-26 2 8 0 18-1 26z" fill="#c8d677"/><path d="M18.500 29c0-8 3-14 9.500-18-3 5-5 11-6 18z" fill="#8aa53f"/>'; },
    tea: function () { return '<path d="M5 12h18v6a9 9 0 0 1-9 9 9 9 0 0 1-9-9z" fill="#f3efe6"/><path d="M19.500 12H23v6a9 9 0 0 1-9 9c-1 0-2-.2-3-.5 6-1.500 9-6.500 8.500-14.500z" fill="#d9d1c0"/><ellipse cx="14" cy="12" rx="9" ry="2.800" fill="#b8703a"/><path d="M23 14h1.500a3 3 0 0 1 0 6h-2" stroke="#d9d1c0" stroke-width="2" fill="none"/>' + leaf(12, 7, -5); },
    chocolate: function () { return '<rect x="6" y="4" width="20" height="24" rx="2.500" fill="#6b4029"/><path d="M26 6.500V25.500A2.500 2.500 0 0 1 23.500 28h-15C18 26 24 17 24 4.100a2.500 2.500 0 0 1 2 2.400z" fill="#4c2a1a"/><g fill="#8a583a"><rect x="8.500" y="6.500" width="6.500" height="5.500" rx="1"/><rect x="17" y="6.500" width="6.500" height="5.500" rx="1"/><rect x="8.500" y="13.500" width="6.500" height="5.500" rx="1"/><rect x="17" y="13.500" width="6.500" height="5.500" rx="1"/><rect x="8.500" y="20.500" width="6.500" height="5" rx="1"/><rect x="17" y="20.500" width="6.500" height="5" rx="1"/></g>'; },
    almond: function () { return '<path d="M16 3c6 5 9 10.500 9 16 0 6-4 10-9 10s-9-4-9-10c0-5.500 3-11 9-16z" fill="#c08650"/><path d="M19 6c4 4.200 6 8.600 6 13 0 6-4 10-9 10-1.500 0-2.900-.3-4-1C19 25 21 15 19 6z" fill="#99602f"/><path d="M13 13c-1 3-1 7 0 11M16.500 11c-.5 4-.5 9 0 14" stroke="#e2b27e" stroke-width="1.200" fill="none" stroke-linecap="round"/>'; },
    hazelnut: function () { return nut('#b9793f', '#925824', '#dcb482'); },
    chestnut: function () { return '<path d="M16 4c2 3 11 6 11 14 0 6-5 9-11 9S5 24 5 18C5 10 14 7 16 4z" fill="#7d4227"/><path d="M19 7c3.500 2.200 8 5 8 11 0 6-5 9-11 9-2 0-4-.3-5.700-1C18 24 21 16 19 7z" fill="#5c2c18"/><path d="M6 21c5-2.500 15-2.500 20 0-1.500 4-5.500 6-10 6S7.500 25 6 21z" fill="#d9ac78"/>' + hi(11, 14); },
    walnut: function () { return ball('#b98752', '#8f6235', 16, 16, 12) + '<path d="M16 4.500v23M11 8c3 2-2 4 1 6.500s-3 4 .5 6.500M21 8c-3 2 2 4-1 6.500s3 4-.5 6.500" stroke="#6e4722" stroke-width="1.500" fill="none" stroke-linecap="round"/>'; },
    peanut: function () { return '<path d="M20 4c5-1.500 9 3 7.500 7.500-1.200 3.500-4 3.500-5 6s.5 4.500-2 8c-3 4.500-10 4-12.500 0s-.5-9.500 3.500-11 4-1.500 5-4 1-5.500 3.500-6.500z" fill="#d6a566"/><path d="M26 6c1.800 1.300 2.300 3.500 1.500 5.500-1.200 3.500-4 3.500-5 6s.5 4.500-2 8c-2.500 3.700-7.500 4-10.700 1.800C17 26 19 21 19.500 17S26 11 26 6z" fill="#b38143"/>'; },
    caramel: function () { return '<rect x="5" y="9" width="22" height="17" rx="4" fill="#c9782f"/><path d="M27 14v8a4 4 0 0 1-4 4H9c9-1 15-7 15-16.800A4 4 0 0 1 27 14z" fill="#a0571b"/><path d="M8 6h16c2 0 3 2 3 4.500 0 2-2 2.500-2.500.500-.5 3.500-3.500 3.500-4 .5-.5 5-4 5-4.500.5-.5 2.500-3.500 2.500-4 0-.5 2.500-3 2-3.500 0-.500 2-3.500 1.500-3.500-1C5 8 6 6 8 6z" fill="#f0b45c"/>'; },
    brownsugar: function () { return cube('#b98350', '#94602f', '#74461e'); },
    whitesugar: function () { return cube('#ffffff', '#e7e3da', '#cfc9bc'); },
    honey: function () { return jar('#efae34', '#cf861c'); },
    syrup: function () { return jar('#b85c28', '#8e3f16'); },
    vanilla: function () { return '<path d="M7 29c-1-9 2-18 11-25" stroke="#4a3020" stroke-width="2.600" fill="none" stroke-linecap="round"/><g transform="translate(6 3) scale(.75)">' + flower('#fff6dc', '#f0dfae', '#e9b949', 6) + '</g><path d="M13 29c-.5-6 2-12 8-17" stroke="#6b4830" stroke-width="2.400" fill="none" stroke-linecap="round"/>'; },
    marshmallow: function () { return '<path d="M6 11v11c0 2.800 4.500 5 10 5s10-2.200 10-5V11z" fill="#fbf4f1"/><path d="M21 11h5v11c0 2.800-4.500 5-10 5 4-1.500 5.500-8 5-16z" fill="#ebd5d3"/><ellipse cx="16" cy="11" rx="10" ry="5" fill="#ffffff"/><ellipse cx="16" cy="11" rx="7.500" ry="3.300" fill="#f7e6e4"/>'; },
    cream: function () { return '<path d="M8 19h16l-3 9.500H11z" fill="#d9a15f"/><path d="M19.500 19H24l-3 9.500h-5z" fill="#b97f40"/><path d="M6 19.500c-1-3 1-5 3-5-.5-3.500 2-5.500 4-5.500 0-3 2-5 4-6 0 2.500 1.500 3 3 5 1.200 1.600 1 3.500 0 4.500 3 0 4 2 3.500 3.500 2.500.5 3.500 2 2.500 3.500z" fill="#fff8ea"/><path d="M9 14.500c4 1.500 8 .5 11-2M13 9c2 .8 4 .6 6-.5" stroke="#e9d8b8" stroke-width="1.500" fill="none" stroke-linecap="round"/>'; },
    milk: function () { return '<path d="M11 4h10v5l3 5v13.500H8V14l3-5z" fill="#f6f4ee"/><path d="M18 4h3v5l3 5v13.500h-6z" fill="#d8dcdf"/><path d="M8 17h16v6H8z" fill="#7fb0d0"/><rect x="10.500" y="3" width="11" height="3" rx="1" fill="#7fb0d0"/>'; },
    candy: function () { return candy('#ef7d8f', '#c94f68'); },
    jelly: function () { return '<path d="M6 25c0-10 3-17 10-17s10 7 10 17z" fill="#ec6f86" opacity=".9"/><path d="M20 9c4 2.500 6 8.500 6 16h-9c3.500-4 4-10 3-16z" fill="#c94b68" opacity=".9"/><rect x="3.500" y="25" width="25" height="3" rx="1.500" fill="#e8e2d8"/>' + hi(11.500, 14, 2.200); },
    wine: function () { return '<path d="M8 3h16c1 8-1 14-8 14S7 11 8 3z" fill="#dfe8ea"/><path d="M7.900 8h16.200c-.3 5.500-2.800 9-8.100 9s-7.800-3.500-8.100-9z" fill="#8c2540"/><path d="M20.500 8h3.600c-.3 5.500-2.800 9-8.100 9 3-1.500 4.500-4.500 4.500-9z" fill="#661329"/><path d="M16 17v9M10.500 28h11" stroke="#b9c8cc" stroke-width="2.200" stroke-linecap="round"/>'; },
    whitewine: function () { return '<path d="M8 3h16c1 8-1 14-8 14S7 11 8 3z" fill="#dfe8ea"/><path d="M7.900 8h16.200c-.3 5.500-2.800 9-8.100 9s-7.800-3.500-8.100-9z" fill="#e9d27a"/><path d="M20.500 8h3.600c-.3 5.500-2.800 9-8.100 9 3-1.500 4.500-4.500 4.500-9z" fill="#cdb04c"/><path d="M16 17v9M10.500 28h11" stroke="#b9c8cc" stroke-width="2.200" stroke-linecap="round"/>'; },
    whisky: function () { return glass('#c67a2c', '#9c5715', '<rect x="11" y="15" width="6.500" height="6.500" rx="1.200" fill="#fff" opacity=".55" transform="rotate(-10 14 18)"/>'); },
    mojito: function () { return glass('#b7d68a', '#92b864', '<circle cx="14" cy="20" r="3.200" fill="#eff5d8"/><circle cx="14" cy="20" r="2.300" fill="#8db84a"/>' + leaf(16, 8, -15) + leaf(14, 8, -70)); },
    cola: function () { return glass('#6b3320', '#4a2012', '<g fill="#d9a58c"><circle cx="13" cy="17" r="1"/><circle cx="16" cy="21" r="1"/><circle cx="12.500" cy="24" r="1"/></g>'); },
    spice: function () { return '<g transform="rotate(-25 16 16)"><rect x="5" y="9" width="22" height="6" rx="3" fill="#a4592c"/><rect x="5" y="17" width="22" height="6" rx="3" fill="#7f3f1b"/><path d="M8 12h15M8 20h15" stroke="#cf8a55" stroke-width="1.300" stroke-linecap="round"/></g>'; },
    toast: function () { return '<path d="M6 12c-3-1-3-7 3-7.500h14c6 .5 6 6.500 3 7.500v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z" fill="#a8652f"/><path d="M9 12c-2.500-.5-2.500-4.500 1-4.800h12c3.500.3 3.500 4.300 1 4.800v13H9z" fill="#e8bd7d"/>'; },
    grain: function () { return '<path d="M16 30V10" stroke="#b98a3a" stroke-width="1.800" stroke-linecap="round"/>' + [22, 16.500, 11].map(function (y) { return '<path d="M16 ' + y + 'c0-4 2.500-6 6.500-6 0 4-2.500 6-6.500 6z" fill="#e3b550"/><path d="M16 ' + y + 'c0-4-2.500-6-6.500-6 0 4 2.500 6 6.500 6z" fill="#c9932f"/>'; }).join('') + '<path d="M16 8c-2-2-2-4 0-6 2 2 2 4 0 6z" fill="#e3b550"/>'; },
    smoke: function () { return '<path d="M6 25h20v3H6z" fill="#5a4236"/><path d="M11 22c-4-4 3-6 0-10s1-6 2-8M17 22c-4-4 3-6 0-10s1-6 2-8M23 22c-4-4 3-6 0-10s1-6 2-8" stroke="#9a938b" stroke-width="2.400" fill="none" stroke-linecap="round"/>'; },
    tomato: function () { return ball('#dd4a38', '#b22e26', 16, 18, 10.500) + '<path d="M16 9c-3 3-6 3-8 1.500 2.500-.500 4-1.500 6-3.500l2-3 2 3c2 2 3.500 3 6 3.500C22 12 19 12 16 9z" fill="' + LEAF + '"/>'; },
    persimmon: function () { return ball('#f08a35', '#cf6420', 16, 18, 10.500) + '<path d="M16 11.500c-3 2-6 1-7.500-1 2-1.500 4-1.500 5.500-2l2-2 2 2c1.500.500 3.500.500 5.500 2-1.500 2-4.500 3-7.500 1z" fill="#6b7a35"/>'; },
    juice: function () { return glass('#f4a23c', '#d97f1f', '<circle cx="23.500" cy="7.500" r="4.500" fill="#ee8a28"/><circle cx="23.500" cy="7.500" r="3.200" fill="#fdd08a"/><path d="M13 23 17 3" stroke="#c62f35" stroke-width="1.700" stroke-linecap="round"/>'); },
    vegetal: function () { return '<path d="M5 27C3 14 12 4 28 4c1 16-9 25-22 23z" fill="#7a9a4a"/><path d="M28 4c1 16-9 25-22 23z" fill="#5b7a34"/><path d="M4 29 21 11" stroke="#d3deb0" stroke-width="1.600" stroke-linecap="round"/>'; },
    butter: function () { return '<path d="m4 15 6-6h18l-5 6z" fill="#fbe59a"/><path d="M4 15h19v9H4z" fill="#f3cf63"/><path d="m23 15 5-6v9l-5 6z" fill="#d9ac3c"/>'; },
    bean: function () { return '<g transform="rotate(35 16 16)"><ellipse cx="16" cy="16" rx="8.500" ry="12.500" fill="#8a5a3a"/><path d="M19.500 4.700c3 2 5 6.300 5 11.300 0 6.900-3.800 12.500-8.500 12.500-1 0-2-.3-3-.8 6-3 8-13 6.500-23z" fill="#643c23"/><path d="M16.500 4c-3 4.500 2.500 8 0 12s2 8-1 12" stroke="#3d2314" stroke-width="1.700" fill="none" stroke-linecap="round"/></g>'; }
  };

  // 노트명 → 그림. 긴 키워드가 먼저 이긴다('레몬밤'이 '레몬'이나 '밤'보다 우선).
  var K = {
    herb: '레몬밤,애플민트,페퍼민트,스피어민트,민트,허브,바질,로즈마리,타임,세이지,쑥,mint,herb,basil', eucalyptus: '유칼립투스,유칼립,eucalyptus', lemongrass: '레몬그라스,lemongrass',
    lemon: '레몬,유자,시트론,레모네이드,lemon,yuzu', orange: '오렌지,귤,감귤,만다린,한라봉,탠저린,시트러스,금귤,citrus,orange,mandarin,tangerine', grapefruit: '자몽,grapefruit', lime: '라임,깔라만시,lime', bergamot: '베르가못,얼그레이,bergamot,earl grey',
    peach: '복숭아,황도,백도,피치,peach', apricot: '살구,apricot', nectarine: '넥타린,천도,nectarine', plum: '자두,매실,플럼,푸룬,plum,prune', cherry: '체리,앵두,cherry',
    strawberry: '딸기,스트로베리,strawberry', raspberry: '라즈베리,산딸기,raspberry', cranberry: '크랜베리,레드커런트,석류,cranberry,pomegranate', redberry: '베리,레드베리,berry', blueberry: '블루베리,blueberry', blackberry: '블랙베리,오디,블랙커런트,카시스,blackberry,blackcurrant,cassis',
    grape: '포도,머루,적포도,캠벨,거봉,그레이프,grape', greengrape: '청포도,샤인머스캣,머스캣,백포도,화이트그레이프,green grape,muscat',
    mango: '망고,애플망고,mango', pineapple: '파인애플,pineapple', passion: '패션프루트,패션후르츠,패션프룻,백향과,passion', guava: '구아바,용과,guava', kiwi: '키위,kiwi', banana: '바나나,플랜틴,banana', melon: '멜론,칸탈루프,파파야,melon,papaya', greenmelon: '허니듀,참외,메론,honeydew', watermelon: '수박,watermelon', lychee: '리치,라이치,lychee', mangosteen: '망고스틴,mangosteen', coconut: '코코넛,coconut',
    apple: '사과,애플,apple', pear: '배,서양배,아시안배,모과,pear', fig: '무화과,fig', dried: '건과일,말린 과일,말린과일,건포도,대추,곶감,raisin,dried,date',
    jasmine: '자스민,흰꽃,백합,오렌지블라썸,오렌지 블라썸,커피꽃,jasmine,blossom', floral: '플로럴,꽃,벚꽃,floral,flower', violet: '제비꽃,바이올렛,violet', hibiscus: '히비스커스,하비스커스,hibiscus', rose: '장미,로즈,rose', lavender: '라벤더,라일락,lavender,lilac', acacia: '아카시아,엘더플라워,캐모마일,acacia,elderflower,chamomile',
    tea: '자스민 티,티,홍차,녹차,우롱,블랙티,루이보스,밀크티,tea,oolong', chocolate: '초콜릿,초콜렛,초코,카카오,코코아,브라우니,chocolate,cocoa,cacao', almond: '아몬드,almond', hazelnut: '헤이즐넛,견과,견과류,너트,마카다미아,도토리,nut,hazelnut', chestnut: '밤,군밤,chestnut', walnut: '호두,피칸,walnut,pecan', peanut: '땅콩,peanut',
    caramel: '캐러멜,카라멜,토피,달고나,caramel,toffee', brownsugar: '흑설탕,황설탕,흑당,비정제당,조청,brown sugar,panela', whitesugar: '설탕,백설탕,사탕수수,sugar', honey: '꿀,허니,아카시아꿀,honey', syrup: '시럽,잼,메이플,당밀,syrup,maple,molasses', vanilla: '바닐라,vanilla', marshmallow: '마시멜로우,마시멜로,솜사탕,누가,marshmallow', cream: '크림,크림소다,커스터드,아이스크림,cream', milk: '밀키,우유,요거트,요구르트,연유,milk,yogurt', candy: '캔디,사탕,풍선껌,candy', jelly: '젤리,푸딩,jelly', butter: '버터,치즈,butter',
    wine: '와인,레드와인,레드 와인,상그리아,wine', whitewine: '화이트와인,화이트 와인,샴페인,스파클링,champagne,white wine', whisky: '위스키,럼,브랜디,코냑,whisky,whiskey,rum', mojito: '모히또,모히토,칵테일,mojito,cocktail', cola: '콜라,루트비어,cola',
    spice: '시나몬,계피,정향,향신료,후추,생강,카다멈,cinnamon,spice,clove,ginger', toast: '토스트,빵,파이,페이스트리,시나몬롤,크래커,케이크,비스킷,쿠키,브리오슈,toast,bread,biscuit', grain: '곡물,보리,밀,호밀,밀짚,오트밀,귀리,팝콘,콘플레이크,맥아,누룽지,시리얼,malt,grain,cereal', smoke: '스모키,담배,타바코,훈연,카본,재,smoky,tobacco', tomato: '토마토,tomato', persimmon: '감,단감,홍시,persimmon', juice: '주스,에이드,소다,쥬시,사이다,콤부차,펀치,juice,soda', bean: '가죽,흙,나무,삼나무,간장,고기같은,감칠맛', vegetal: '풀,채소,풋,완두,vegetal,grass'
  };
  var C = { 'fruity-citrus': 'orange', 'fruity-stone': 'peach', 'fruity-berry-red': 'redberry', 'fruity-berry-dark': 'blackberry', 'fruity-tropical': 'mango', 'fruity-grape': 'grape', 'fruity-grape-green': 'greengrape', 'other-fruit': 'apple', 'floral': 'floral', 'floral-bergamot': 'bergamot', 'herb': 'herb', 'tea': 'tea', 'nutty-cocoa-dark': 'chocolate', 'nutty-cocoa-light': 'hazelnut', 'roasted': 'toast', 'sweet-caramel': 'caramel', 'sweet-honey': 'honey', 'sweet-vanilla': 'vanilla', 'sour-fermented': 'wine', 'spices': 'spice', 'savory': 'tomato', 'dried-fruit': 'dried', 'green-vegetative': 'vegetal', 'mouthfeel': 'milk', 'other': 'bean' };
  var IDX = [];
  Object.keys(K).forEach(function (g) { K[g].split(',').forEach(function (w) { IDX.push([w, g]); }); });
  IDX.sort(function (a, b) { return b[0].length - a[0].length; });
  function find(note, cat) {
    var n = String(note || '').trim().toLowerCase(), i, at, best = null;
    for (i = 0; i < IDX.length; i++) if (IDX[i][0] === n) return IDX[i][1];
    // 부분 일치: 두 글자 이상만. 길이가 같으면 뒤쪽 단어('애플망고' → 망고)를 고른다
    for (i = 0; i < IDX.length; i++) {
      if (IDX[i][0].length < 2) break;
      if (best && IDX[i][0].length < best.len) break;
      at = n.lastIndexOf(IDX[i][0]);
      if (at >= 0 && (!best || at > best.at)) best = { g: IDX[i][1], len: IDX[i][0].length, at: at };
    }
    return best ? best.g : (C[cat] || 'bean');
  }
  function svg(g, s) { return '<svg class="note-i" width="' + s + '" height="' + s + '" viewBox="0 0 32 32" aria-hidden="true">' + (G[g] || G.bean)() + '</svg>'; }
  window.noteIcon = function (note, cat, size) { return svg(find(note, cat), size || 24); };
  window.noteCategoryIcon = function (cat, size) { return svg(C[cat] || 'bean', size || 24); };
  window.noteIcon.find = find;
  window.noteIcon.glyphs = Object.keys(G);
  window.noteIcon.raw = svg;
})();

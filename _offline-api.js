/* 离线运行层（构建脚本自动注入）
   作用：
   1) 把请求服务器接口的 fetch / XMLHttpRequest 改为读取随包本地数据（window.__API_DATA）；
   2) 把脚本里写死的站内绝对路径（/baoge/... ）转换为相对路径，并自动补全目录的 index.html，
      使 file:// 双击打开时音频、图片、链接都能正常加载，不会跳到“目录列表”。
   window.__BG 由构建脚本按页面深度注入，例如 "../../.." 或 "."
   window.__API_DATA / window.__DIRS 由 _offline-data.js 与各页 _api-data.js 提供。 */
(function () {
  'use strict';

  var BG = (typeof window.__BG === 'string' && window.__BG) ? window.__BG : '.';

  /* ---------------- __DIRS（含 index.html 的目录） ---------------- */
  var _ds = null, _dsN = -1;
  function dset() {
    var a = window.__DIRS || [];
    if (_dsN !== a.length) { _ds = Object.create(null); for (var i = 0; i < a.length; i++) _ds[a[i]] = 1; _dsN = a.length; }
    return _ds;
  }
  function toSite(pathname) {
    var i = pathname.indexOf('/baoge/');
    return i >= 0 ? pathname.slice(i) : pathname;
  }
  function dirIndexSite(site) {
    if (!site || site.indexOf('/baoge/') < 0) return null;
    var ds = dset();
    if (site.charAt(site.length - 1) === '/') return ds[site] ? site + 'index.html' : null;
    return ds[site + '/'] ? site + '/index.html' : null;
  }

  /* ---------------- 目标地址纠偏 ---------------- */
  function isScheme(u) { return /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(u); }
  function fixTarget(u) {
    if (typeof u !== 'string' || !u) return u;
    if (isScheme(u)) return u;                       // file:, http:, data:, mailto: ...
    if (u.charAt(0) === '/' && u.charAt(1) === '/') return u; // 协议相对
    if (u.charAt(0) === '#') return u;
    var hash = '', q = '', i;
    i = u.indexOf('#'); if (i >= 0) { hash = u.slice(i); u = u.slice(0, i); }
    i = u.indexOf('?'); if (i >= 0) { q = u.slice(i); u = u.slice(0, i); }
    if (!u) return q + hash;
    var site;
    try { site = toSite(new URL(u, location.href).pathname); } catch (e) { site = toSite(u); }
    var ni = dirIndexSite(site);
    if (ni) {
      if (u.charAt(u.length - 1) === '/') u = u + 'index.html';
      else u = u + '/index.html';
    }
    return u + q + hash;
  }
  /* 有些页面在运行期用 location.pathname 拼链接，file:// 下它本身已经是磁盘绝对路径，
     这种值必须原样保留（浏览器能直接解析），不能再当站内路径加 "../" 前缀。 */
  var PRE = (function () { var p = location.pathname, i = p.indexOf('/baoge/'); return i < 0 ? null : p.slice(0, i); })();
  function isDiskAbs(u) { return !!PRE && u.indexOf(PRE + '/') === 0; }

  /* 站内绝对路径 -> 相对路径（用于 src / setAttribute） */
  function rel(u) {
    if (typeof u !== 'string' || !u) return u;
    if (u.charAt(0) === '/' && u.charAt(1) !== '/' && u.charAt(1) !== '') {
      if (isDiskAbs(u)) return u;
      return BG + fixTarget(u);
    }
    return u;
  }
  /* 链接 href：绝对转相对，相对补目录 index.html */
  function relHref(u) {
    if (typeof u !== 'string' || !u) return u;
    if (u.charAt(0) === '/' && u.charAt(1) !== '/' && u.charAt(1) !== '') {
      if (isDiskAbs(u)) return u;
      return BG + fixTarget(u);
    }
    return fixTarget(u);
  }

  /* ---------------- innerHTML 里的绝对路径 ---------------- */
  var ATTR_RE = /(\b(?:src|href|poster)\s*=\s*)(["'])(\/[^"']*)\2/gi;
  var URL_RE = /(url\(\s*)(["']?)(\/[^"')]*)\2(\s*\))/gi;
  function fixHtml(s) {
    if (typeof s !== 'string' || s.indexOf('/') < 0) return s;
    s = s.replace(ATTR_RE, function (m, pre, q, path) { return pre + q + rel(path) + q; });
    s = s.replace(URL_RE, function (m, pre, q, path, post) { return pre + q + rel(path) + q + post; });
    return s;
  }

  /* ---------------- 接口数据 ---------------- */
  var D = window.__API_DATA || (window.__API_DATA = {});

  function pathOf(u) {
    try {
      var url = new URL(u, location.href);
      return decodeURIComponent(url.pathname) + (url.search || '');
    } catch (e) {
      return String(u);
    }
  }
  function canonQ(search) {
    if (!search) return '';
    var s = search.charAt(0) === '?' ? search.slice(1) : search;
    if (!s) return '';
    var parts = s.split('&'); var out = [];
    for (var i = 0; i < parts.length; i++) {
      if (!parts[i]) continue;
      var j = parts[i].indexOf('=');
      out.push(j < 0 ? [parts[i], ''] : [parts[i].slice(0, j), parts[i].slice(j + 1)]);
    }
    out.sort(function (a, b) { return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0); });
    var r = []; for (var k = 0; k < out.length; k++) r.push(out[k][0] + '=' + out[k][1]);
    return r.join('&');
  }
  function canon(full) {
    var i = full.indexOf('?');
    if (i < 0) return full;
    return full.slice(0, i) + '?' + canonQ(full.slice(i));
  }

  var _canon = null, _byPath = null, _idxN = -1;
  function buildIdx() {
    _canon = Object.create(null); _byPath = Object.create(null);
    var n = 0, k;
    for (k in D) {
      n++;
      _canon[canon(k)] = k;
      var noq = k.split('?')[0];
      (_byPath[noq] || (_byPath[noq] = [])).push(k);
    }
    _idxN = n;
  }
  function idx() { var n = 0; for (var k in D) n++; if (n !== _idxN || !_canon) buildIdx(); return n; }

  function lookup(u) {
    idx();
    var p = pathOf(u);
    if (p in D) return p;
    var cp = canon(p);
    if (cp in _canon) return _canon[cp];
    var noq = p.split('?')[0];
    if (noq in D) return noq;
    var arr = _byPath[noq];
    if (arr && arr.length === 1) return arr[0];
    // 去掉站点前缀尝试匹配本地数据
    var i = p.indexOf('/baoge/');
    if (i >= 0) {
      var tail = p.slice(i), tailNoq = tail.split('?')[0];
      if (tail in D) return tail;
      if (tailNoq in D) return tailNoq;
      var ta = _byPath[tailNoq];
      if (ta && ta.length === 1) return ta[0];
      var ctail = canon(tail);
      if (ctail in _canon) return _canon[ctail];
    }
    return null;
  }

  function mkResponse(data, status) {
    if (data && typeof data === 'object') fixRoute(data);
    var body = (typeof data === 'string') ? data : JSON.stringify(data);
    try {
      return new Response(body, { status: status || 200, headers: { 'Content-Type': 'application/json; charset=utf-8' } });
    } catch (e) {
      return {
        ok: (status || 200) < 400, status: status || 200,
        json: function () { return Promise.resolve(data); },
        text: function () { return Promise.resolve(body); }
      };
    }
  }

  function matchSpecial(url) {
    var s = String(url);
    if (/session-check/.test(s)) return { data: { ok: true, valid: true }, status: 200 };
    if (/audio-ticket/.test(s)) return { data: { ok: false, error: 'offline' }, status: 200 };
    if (/\/(?:attempts|practices|submissions|wrongbook\/(?:add|remove)|wordbook\/add|reading\/submit)(?:$|[/?])/.test(s))
      return { data: { ok: false, offline: true, error: '离线版本不支持在线提交与作答记录。' }, status: 200 };
    return null;
  }

  function looksLikeData(u) {
    var s = String(u);
    return /\/api\//.test(s) || /session/.test(s) || /\.json(\?|$)/.test(s);
  }

  /* 有些页面用 location.pathname 与数据里的 route 比对（校验“数据属于本页”）。
     file:// 下 pathname 多了一段磁盘前缀，这里把数据的 route 对齐成当前页面的 pathname 形式，
     站点相对部分一致时才对齐，避免误改。 */
  /* PRE 已在上方定义 */
  /* 把站内绝对路径换算成“相对当前页面”的地址（文件用，不补 index.html） */
  function siteRel(sitePath) {
    try {
      var cur = location.pathname, i = cur.lastIndexOf('/');
      var dir = i < 0 ? cur : cur.slice(0, i);
      var a = dir.split('/'), b = (PRE + sitePath).split('/'), j = 0;
      while (j < a.length && j < b.length && a[j] === b[j]) j++;
      var out = [], m;
      for (m = j; m < a.length; m++) out.push('..');
      for (m = j; m < b.length; m++) out.push(b[m]);
      return out.join('/') || '.';
    } catch (e) { return sitePath; }
  }
  function fixRoute(d) {
    if (!PRE || !d || typeof d !== 'object') return d;
    try {
      var cur = location.pathname.replace(/^.*?\/baoge\//, '/baoge/').replace(/index\.html$/, '');
      var site = toSite(cur);
      var hasAttr = !!(document.querySelector && document.querySelector('[data-homework-source-route]'));
      /* 有的脚本要求 pagePath 等于“带 index.html 的完整 pathname”（topic 词条发音），
         有的脚本要求等于“去掉 index.html 的目录”（写作发音）：按页面实际加载的脚本决定。 */
      var wantsIndex = !!(document.querySelector && document.querySelector('script[src*="word-audio"]'));
      var wantAbsAudio = !!(document.querySelector && document.querySelector('script[src*="leadread"]'));
      var nth = 0;
      (function walk(o, depth) {
        if (!o || typeof o !== 'object' || depth > 6) return;
        if (Array.isArray(o)) { for (var i = 0; i < o.length; i++) walk(o[i], depth + 1); return; }
        for (var k in o) {
          var v = o[k];
          if (typeof v === 'string') {
            if (v === site && k === 'pagePath') { o[k] = cur; nth++; }
            else if (v === site && k === 'route' && !hasAttr) { o[k] = cur; nth++; }
            /* 数据里存的是站内绝对路径（/baoge/...），浏览器按 file:// 解析会找不到；
               换算成相对当前页面的地址，才能与页面里已本地化的地址一致并正常加载。 */
            else if (k === 'audioSrc' && v.charAt(0) === '/' && !wantAbsAudio) { o[k] = siteRel(v); nth++; }
          } else if (v && typeof v === 'object') walk(v, depth + 1);
        }
      })(d, 0);
      /* 有些清单把“授权页面”写成对象键（site 路径）：补一个当前磁盘路径的别名键 */
      (function alias(o, depth) {
        if (!o || typeof o !== 'object' || depth > 6) return;
        if (Array.isArray(o)) { for (var i = 0; i < o.length; i++) alias(o[i], depth + 1); return; }
        for (var k in o) {
          var v = o[k];
          if (v && typeof v === 'object' && !Array.isArray(v)) {
            if (k === 'pages' && Object.prototype.hasOwnProperty.call(v, site) && !Object.prototype.hasOwnProperty.call(v, cur)) v[cur] = v[site];
            alias(v, depth + 1);
          }
        }
      })(d, 0);
    } catch (e) { }
    return d;
  }

  var origFetch = window.fetch ? window.fetch.bind(window) : null;
  window.fetch = function (input, init) {
    var url = (typeof input === 'string') ? input : ((input && input.url) || String(input));
    var key = lookup(url);
    if (key !== null) return Promise.resolve(mkResponse(D[key]));
    var sp = matchSpecial(url);
    if (sp) return Promise.resolve(mkResponse(sp.data, sp.status));
    if (looksLikeData(url)) return Promise.resolve(mkResponse({}));
    if (origFetch) return origFetch(input, init);
    return Promise.resolve(mkResponse({}));
  };

  /* ---------------- XMLHttpRequest ---------------- */
  var OrigXHR = window.XMLHttpRequest;
  if (OrigXHR) {
    function PatchedXHR() {
      var xhr = new OrigXHR(), self = this, _url = '';
      this.readyState = 0; this.status = 0; this.responseText = ''; this.response = '';
      this.open = function (m, u, a) { _url = u; try { xhr.open(m, u, a); } catch (e) { } };
      this.send = function (body) {
        var key = lookup(_url), sp = key === null ? matchSpecial(_url) : null;
        if (key === null && !sp && looksLikeData(_url)) sp = { data: {}, status: 200 };
        if (key !== null || sp) {
          var data = key !== null ? D[key] : sp.data;
          var st = key !== null ? 200 : (sp.status || 200);
          if (data && typeof data === 'object') fixRoute(data);
          var text = (typeof data === 'string') ? data : JSON.stringify(data);
          setTimeout(function () {
            self.readyState = 4; self.status = st;
            self.responseText = text; self.response = text;
            if (self.onreadystatechange) self.onreadystatechange();
            if (self.onload) self.onload();
          }, 0);
          return;
        }
        xhr.onreadystatechange = function () {
          self.readyState = xhr.readyState; self.status = xhr.status;
          self.responseText = xhr.responseText; self.response = xhr.response;
          if (self.onreadystatechange) self.onreadystatechange();
        };
        xhr.onload = function () { if (self.onload) self.onload(); };
        xhr.onerror = function () { if (self.onerror) self.onerror(); };
        try { xhr.send(body); } catch (e) { }
      };
      this.setRequestHeader = function () { try { xhr.setRequestHeader.apply(xhr, arguments); } catch (e) { } };
      this.getResponseHeader = function () { try { return xhr.getResponseHeader.apply(xhr, arguments); } catch (e) { return null; } };
      this.abort = function () { try { xhr.abort(); } catch (e) { } };
    }
    window.XMLHttpRequest = PatchedXHR;
  }

  /* ---------------- 属性/接口纠偏 ---------------- */
  function patchProp(proto, prop, fn) {
    if (!proto) return;
    var d = Object.getOwnPropertyDescriptor(proto, prop);
    if (!d || !d.set) return;
    try {
      Object.defineProperty(proto, prop, {
        configurable: true, enumerable: d.enumerable, get: d.get,
        set: function (v) { return d.set.call(this, fn(v)); }
      });
    } catch (e) { }
  }
  function patchSrcset(proto) {
    if (!proto) return;
    var d = Object.getOwnPropertyDescriptor(proto, 'srcset');
    if (!d || !d.set) return;
    try {
      Object.defineProperty(proto, 'srcset', {
        configurable: true, enumerable: d.enumerable, get: d.get,
        set: function (v) {
          if (typeof v === 'string' && v.indexOf('/') >= 0) {
            v = v.split(',').map(function (part) { return part.replace(/^\s*\//, function () { return ' ' + BG + '/'; }); }).join(',');
          }
          return d.set.call(this, v);
        }
      });
    } catch (e) { }
  }

  var W = window;
  patchProp(W.HTMLMediaElement && W.HTMLMediaElement.prototype, 'src', rel);
  patchProp(W.HTMLMediaElement && W.HTMLMediaElement.prototype, 'poster', rel);
  patchProp(W.HTMLImageElement && W.HTMLImageElement.prototype, 'src', rel);
  patchProp(W.HTMLSourceElement && W.HTMLSourceElement.prototype, 'src', rel);
  patchProp(W.HTMLScriptElement && W.HTMLScriptElement.prototype, 'src', rel);
  patchProp(W.HTMLEmbedElement && W.HTMLEmbedElement.prototype, 'src', rel);
  patchProp(W.HTMLAnchorElement && W.HTMLAnchorElement.prototype, 'href', relHref);
  patchProp(W.HTMLAreaElement && W.HTMLAreaElement.prototype, 'href', relHref);
  patchSrcset(W.HTMLImageElement && W.HTMLImageElement.prototype);
  patchSrcset(W.HTMLSourceElement && W.HTMLSourceElement.prototype);

  if (W.Element) {
    var origSetAttr = Element.prototype.setAttribute;
    Element.prototype.setAttribute = function (name, value) {
      var n = String(name).toLowerCase();
      if (n === 'href') value = relHref(value);
      else if (n === 'src' || n === 'poster') value = rel(value);
      return origSetAttr.call(this, name, value);
    };
  }

  function patchHtmlTarget(proto, prop, isString) {
    if (!proto) return;
    var d = Object.getOwnPropertyDescriptor(proto, prop);
    if (!d || !d.set) return;
    try {
      Object.defineProperty(proto, prop, {
        configurable: true, enumerable: d.enumerable, get: d.get,
        set: function (v) { return d.set.call(this, isString ? fixHtml(v) : v); }
      });
    } catch (e) { }
  }
  if (W.Element) {
    patchHtmlTarget(Element.prototype, 'innerHTML', true);
    patchHtmlTarget(Element.prototype, 'outerHTML', true);
    var origIAH = Element.prototype.insertAdjacentHTML;
    if (origIAH) {
      Element.prototype.insertAdjacentHTML = function (pos, html) { return origIAH.call(this, pos, fixHtml(html)); };
    }
  }
  if (W.DOMParser) {
    var OrigDP = W.DOMParser;
    W.DOMParser = function () {
      var dp = new OrigDP();
      var orig = dp.parseFromString.bind(dp);
      dp.parseFromString = function (s, t) { return orig(fixHtml(s), t); };
      return dp;
    };
  }
})();

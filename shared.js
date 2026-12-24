// 三個頁面共用：呼叫後端、小工具
(function () {
  const cfg = window.APP_CONFIG || {};
  const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  // 本機預演預設打假後端；網址加 ?live 才打真的 Google 後端
  const API = local && !/[?&]live\b/.test(location.search) ? '/api' : cfg.api;

  async function call(url, init) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 45000);
    try {
      const res = await fetch(url, Object.assign({ signal: ctl.signal, redirect: 'follow' }, init));
      if (!res.ok) throw new Error('http ' + res.status);
      return await res.json();
    } finally {
      clearTimeout(timer);
    }
  }

  window.api = {
    get: (a) => call(API + '?a=' + encodeURIComponent(a) + '&t=' + Date.now()),
    // 不設 Content-Type：瀏覽器會用 text/plain 送，Apps Script 才收得到（不會被預檢擋下）
    post: (body) => call(API, { method: 'POST', body: JSON.stringify(body) }),
  };

  window.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const pad = (n) => String(n).padStart(2, '0');
  window.hms = (ms) => {
    const d = new Date(ms);
    return pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
  };
  window.hm = (ms) => {
    const d = new Date(ms);
    return pad(d.getHours()) + ':' + pad(d.getMinutes());
  };

  // 依名單原本順序分組
  window.groupRoster = (roster) => {
    const groups = [];
    const idx = {};
    roster.forEach((p) => {
      if (!(p.group in idx)) { idx[p.group] = groups.length; groups.push({ group: p.group, people: [] }); }
      groups[idx[p.group]].people.push(p);
    });
    return groups;
  };
})();

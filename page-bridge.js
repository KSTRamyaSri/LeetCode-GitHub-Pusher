(() => {
  const origin = "https://leetcode.com";
  const pending = new Map();
  const early = new Map();
  const ttl = 120000;
  const original = window.fetch;

  function forgetOld(map) {
    for (const [id, item] of map) if (Date.now() - item.time > ttl) map.delete(id);
  }

  function submitInfo(path, method, body) {
    const match = path.match(/^\/problems\/([a-z0-9-]+)\/submit\/?$/i);
    if (!match || method.toUpperCase() !== "POST") return null;
    try {
      const { typed_code: code, lang } = JSON.parse(body);
      if (typeof code !== "string" || !code.trim() || typeof lang !== "string") return null;
      return {
        problem: { slug: match[1], url: origin + "/problems/" + match[1] + "/" }
      };
    } catch { return null; }
  }

  function route(url) {
    try {
      const u = new URL(url, location.href);
      if (u.origin !== origin) return null;
      const path = u.pathname;
      if (!/^\/(problems\/[a-z0-9-]+\/submit|submissions\/detail\/\d+\/(?:v2\/)?check)\/?$/i.test(path)) return null;
      return path;
    } catch { return null; }
  }

  function verdict(id, result) {
    if (!result || (result.state !== "SUCCESS" && result.state !== "FAILURE")) return;
    if (result.submission_id != null && String(result.submission_id) !== id) return;
    forgetOld(pending);
    forgetOld(early);
    const attempt = pending.get(id);
    if (!attempt) {
      early.set(id, { result, time: Date.now() });
      if (early.size > 100) early.delete(early.keys().next().value);
      return;
    }
    pending.delete(id);
    const accepted = result.state === "SUCCESS" &&
      (Number(result.status_code) === 10 ||
        (result.status_code == null && String(result.status_msg).trim() === "Accepted"));
    if (accepted) window.postMessage({
      source: "lc-pusher-v51", type: "accepted", submissionId: id, ...attempt.info
    }, origin);
  }

  function observe(path, info, json) {
    if (!json) return;
    if (info) {
      const id = String(json.submission_id ?? "");
      if (!/^\d+$/.test(id)) return;
      forgetOld(pending);
      pending.set(id, { info, time: Date.now() });
      if (early.has(id)) {
        const { result } = early.get(id);
        early.delete(id);
        verdict(id, result);
      }
      return;
    }
    const match = path.match(/^\/submissions\/detail\/(\d+)\/(?:v2\/)?check\/?$/);
    if (match) verdict(match[1], json);
  }

  window.fetch = function (input, init) {
    const path = route(typeof input === "string" || input instanceof URL ? input : input?.url);
    if (!path) return original.apply(this, arguments);
    const method = init?.method ?? input?.method ?? "GET";
    const body = typeof init?.body === "string" ? Promise.resolve(init.body) :
      init?.body == null && input instanceof Request && /\/submit\/?$/.test(path) ?
        (() => { try { return input.clone().text(); } catch { return Promise.resolve(""); } })() :
        Promise.resolve("");
    return original.apply(this, arguments).then(response => {
      if (response.ok) {
        try {
          const clone = response.clone();
          Promise.all([body, clone.json()]).then(([text, json]) => {
            observe(path, submitInfo(path, method, text), json);
          }).catch(() => {});
        } catch {}
      }
      return response;
    });
  };

  const nativeOpen = XMLHttpRequest.prototype.open;
  const nativeSend = XMLHttpRequest.prototype.send;
  const tracked = new WeakMap();
  XMLHttpRequest.prototype.open = function (method, url) {
    tracked.set(this, { method: String(method), path: route(url) });
    return nativeOpen.apply(this, arguments);
  };
  XMLHttpRequest.prototype.send = function (body) {
    const t = tracked.get(this);
    if (t?.path) {
      const info = submitInfo(t.path, t.method, body);
      this.addEventListener("load", () => {
        if (this.status < 200 || this.status >= 300) return;
        try {
          observe(t.path, info, this.responseType === "json" ?
            this.response : JSON.parse(this.responseText));
        } catch {}
      }, { once: true });
    }
    return nativeSend.apply(this, arguments);
  };
})();

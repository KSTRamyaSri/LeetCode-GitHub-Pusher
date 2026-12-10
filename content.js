(() => {
  const seen = new Set();
  const allowed = new Set(["Easy", "Medium", "Hard"]);
  const validSlug = slug => typeof slug === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);

  function localProblem(slug) {
    if (location.pathname.split("/")[2] !== slug) return {};
    const title = document.querySelector("h1")?.textContent?.trim();
    const difficulty = [...document.querySelectorAll(
      '[class*="text-difficulty-"], [data-difficulty], [data-testid*="difficulty"]'
    )].map(el => el.textContent.trim()).find(value => allowed.has(value));
    const description = document.querySelector(
      '[data-track-load="description_content"]'
    )?.textContent?.trim().slice(0, 12000);
    return { title, difficulty, description };
  }

  // All requests stay on LeetCode and use only its existing browser session.
  async function graphql(operationName, query, variables = {}, signal = AbortSignal.timeout(4500)) {
    const cookie = document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/)?.[1];
    const headers = {"Content-Type":"application/json"};
    if (cookie) headers["x-csrftoken"] = decodeURIComponent(cookie);
    const response = await fetch("/graphql/",{
      method:"POST", credentials:"same-origin", cache:"no-store", redirect:"error", headers, signal,
      body:JSON.stringify({operationName,query,variables})
    });
    if (!response.ok) return null;
    return (await response.json()).data ?? null;
  }

  async function problemInfo(slug) {
    const fallback = localProblem(slug);
    try {
      const result = await graphql("questionData",
        "query questionData($titleSlug: String!) { question(titleSlug: $titleSlug) { title titleSlug difficulty content } }",
        {titleSlug:slug});
      const q = result?.question;
      if (q?.titleSlug !== slug) return {slug,...fallback};
      const description = typeof q.content === "string" ?
        new DOMParser().parseFromString(q.content.slice(0,50000),"text/html")
          .body.textContent.trim().slice(0,12000) : fallback.description;
      return {
        slug,
        title:typeof q.title === "string" && q.title.trim() ? q.title.trim() : fallback.title,
        difficulty:allowed.has(q.difficulty) ? q.difficulty : fallback.difficulty,
        description
      };
    } catch { return {slug,...fallback}; }
  }

  async function readRequestedProfile(username) {
    if (!/^[A-Za-z0-9_-][A-Za-z0-9_.-]{0,79}$/.test(username || "")) return null;
    try {
      const data = await graphql("solvedProfile",
        "query solvedProfile($username: String!) { matchedUser(username: $username) { username submitStatsGlobal { acSubmissionNum { difficulty count } } } }",
        {username});
      const user = data?.matchedUser;
      if (user?.username?.toLowerCase() !== username.toLowerCase()) return null;
      const rows = user.submitStatsGlobal?.acSubmissionNum;
      if (!Array.isArray(rows)) return null;
      const numbers = ["All","Easy","Medium","Hard"].map(key => rows.find(row => row?.difficulty === key)?.count);
      if (!numbers.every(n => Number.isSafeInteger(n) && n >= 0 && n <= 10000000)) return null;
      return {username:user.username,all:numbers[0],easy:numbers[1],medium:numbers[2],hard:numbers[3]};
    } catch { return null; }
  }

  const validName = name => typeof name === "string" && /^[A-Za-z0-9_-][A-Za-z0-9_.-]{0,79}$/.test(name);
  async function currentIdentity() {
    const data = await graphql("globalData","query globalData { userStatus { isSignedIn username } }");
    const user = data?.userStatus;
    return user?.isSignedIn === true && validName(user.username) ? user.username : null;
  }

  async function judgeRecord(id, slug, username) {
    if (!/^\d{1,16}$/.test(id || "") || !Number.isSafeInteger(Number(id)) ||
        !validSlug(slug) || !validName(username)) return {reason:"LC_RECORD"};
    const account = await currentIdentity();
    if (!account) return {reason:"LC_SIGN_IN"};
    if (account.toLowerCase() !== username.toLowerCase()) return {reason:"LC_MISMATCH"};
    const data = await graphql("submissionDetails",
      "query submissionDetails($submissionId: Int!) { submissionDetails(submissionId: $submissionId) { code statusCode user { username } lang { name } question { titleSlug } } }",
      {submissionId:Number(id)});
    const row = data?.submissionDetails;
    if (validName(row?.user?.username) && row.user.username.toLowerCase() !== username.toLowerCase()) {
      return {reason:"LC_MISMATCH"};
    }
    if (row?.statusCode !== 10 || !validName(row?.user?.username) ||
        row.question?.titleSlug !== slug || typeof row.code !== "string" ||
        !row.code.trim() || row.code.length > 200000 || typeof row.lang?.name !== "string") {
      return {reason:"LC_RECORD"};
    }
    const problem = await problemInfo(slug);
    return {account,owner:row.user.username,accepted:true,id,code:row.code,language:row.lang.name,problem};
  }

  chrome.runtime.onMessage.addListener((request,sender,respond) => {
    if (sender.id !== chrome.runtime.id) return false;
    if (request?.type === "LC_IDENTITY") {
      currentIdentity().then(username => respond({username}), () => respond(null));
      return true;
    }
    if (request?.type === "LC_VERIFY_RECORD") {
      judgeRecord(request.id,request.slug,request.username).then(respond, () => respond({reason:"LC_RECORD"}));
      return true;
    }
    if (request?.type === "LOOKUP_LC_PROFILE") {
      readRequestedProfile(request.username).then(respond, () => respond(null));
      return true;
    }
    if (request?.type !== "LOOKUP_LC_PROBLEM" || !validSlug(request.slug)) return false;
    problemInfo(request.slug).then(respond, () => respond({slug:request.slug}));
    return true;
  });

  let toast;
  function show(text, error = false, help = false) {
    toast?.remove();
    const host = document.createElement("div");
    toast = host;
    Object.assign(host.style,{position:"fixed",top:"16px",right:"16px",zIndex:"2147483647"});
    const shadow = host.attachShadow({mode:"closed"});
    const style = document.createElement("style");
    style.textContent = `
      .card{box-sizing:border-box;display:grid;grid-template-columns:44px 1fr auto;gap:10px;
        width:min(340px,calc(100vw - 32px));padding:12px;background:#fffdf5;color:#1d342b;border:1px solid #c6e4d4;
        border-radius:17px;box-shadow:0 12px 32px #172e2635;font:14px/1.45 system-ui}
      .face{display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:#b5e7ca;
        color:#1b553f;font-weight:800;animation:float 3s ease-in-out infinite}
      .error{border-color:#edc7da}.label{display:block;font-weight:800;margin-bottom:3px}
      button{border:0;background:#e4f4eb;color:#15563b;border-radius:8px;cursor:pointer;padding:4px 8px;font:inherit}
      .close{align-self:start}.help{display:block;margin-top:7px}
      @keyframes float{50%{transform:translateY(-3px)}}@media(prefers-reduced-motion:reduce){.face{animation:none}}
    `;
    const node = document.createElement("div");
    node.className = error ? "card error" : "card";
    node.setAttribute("role",error ? "alert" : "status");
    const gil = document.createElement("span");
    gil.className = "face"; gil.textContent = "◕‿◕"; gil.setAttribute("aria-hidden","true");
    const content = document.createElement("div");
    const label = document.createElement("strong"); label.className = "label"; label.textContent = "Gil";
    content.append(label,document.createTextNode(text));
    const close = document.createElement("button");
    close.className = "close"; close.textContent = "×"; close.setAttribute("aria-label","Dismiss");
    close.onclick = () => host.remove();
    if (help) {
      const button = document.createElement("button");
      button.className = "help"; button.textContent = "Ask Gil";
      button.onclick = () => chrome.runtime.sendMessage({type:"OPEN_GIL"}).catch(() => {});
      content.append(button);
    }
    node.append(gil,content,close);
    shadow.append(style,node);
    (document.body || document.documentElement).append(host);
    if (!error) setTimeout(() => host.remove(),6500);
  }

  window.addEventListener("message", async event => {
    if (event.source !== window || event.origin !== location.origin) return;
    const d = event.data;
    if (d?.source !== "lc-pusher-v51" || d.type !== "accepted" ||
        !/^\d{1,16}$/.test(d.submissionId) || !validSlug(d.problem?.slug) ||
        seen.has(d.submissionId)) return;
    seen.add(d.submissionId);
    if (seen.size > 200) seen.delete(seen.values().next().value);
    try {
      const result = await chrome.runtime.sendMessage({
        type:"PUSH_ACCEPTED", submissionId:d.submissionId, problem:{slug:d.problem.slug}
      });
      if (!result?.ok) {
        seen.delete(d.submissionId);
        show(result?.message || "No response from the extension.",true,true);
      } else show(result.message);
    } catch {
      seen.delete(d.submissionId);
      show("Extension unavailable. Refresh the LeetCode tab.",true);
    }
  });
})();

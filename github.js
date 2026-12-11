(() => {
  class GitHubError extends Error {
    constructor(status, message, details) { super(message); this.status = status; Object.assign(this,details); }
  }
  function normalizeRepo(repo) {
    const value = String(repo || "").trim()
      .replace(/^https?:\/\/(?:www\.)?github\.com\//i, "").replace(/\/$/, "").replace(/\.git$/i, "");
    if (!/^[a-z0-9][a-z0-9-]*\/[a-z0-9_.-]+$/i.test(value)) throw new Error("Enter a repository as owner/repo.");
    return value;
  }
  function client(settings, transport = fetch) {
    const repo = normalizeRepo(settings.repo || settings.githubRepo);
    const token = String(settings.githubToken || "").trim();
    if (!token) throw new Error("Save a GitHub token in the popup first.");
    const root = "https://api.github.com/repos/" + repo;
    async function api(path = "", method = "GET", body) {
      const response = await transport(root + path, {
        method, cache:"no-store", redirect:"error", signal:AbortSignal.timeout(20000),
        headers:{Authorization:"Bearer " + token, Accept:"application/vnd.github+json",
          "Content-Type":"application/json", "X-GitHub-Api-Version":"2022-11-28"},
        ...(body === undefined ? {} : {body:JSON.stringify(body)})
      });
      const json = await response.json().catch(() => ({}));
      if (!response.ok) {
        const remaining = response.headers.get("x-ratelimit-remaining");
        const raw = String(json.message || "");
        const phase = path.startsWith("/git/refs/") ? "Update branch" :
          path === "/git/commits" ? "Create commit" : path === "/git/trees" ? "Verify or create tree" : "Read repository";
        const rateLimited = response.status === 429 || (response.status === 403 &&
          (remaining === "0" || /rate limit/i.test(raw) || response.headers.has("retry-after")));
        const branchRules = /protected branch|repository rule|rule violations|must be signed/i.test(raw);
        let help = "", code = "";
        if (rateLimited) {
          code = "GITHUB_RATE"; help = "GitHub rate limit reached. Wait before retrying.";
        } else if (response.status === 403 || branchRules) {
          code = "GITHUB_403";
          help = branchRules ?
            "The branch rules rejected this write. Ask the repository owner about the rules or choose a repository that permits direct commits." :
            "Check the token’s resource owner, selected repository, and Contents → Read and write. Organization tokens may need approval.";
        } else if (response.status === 401 || response.status === 404) {
          code = "GITHUB_ACCESS"; help = "Check the repository name and owner, and replace an expired, revoked, or unscoped token.";
        }
        throw new GitHubError(response.status, "GitHub " + response.status + " · " + phase + ". " +
          (help || "The request did not complete. Try again or check the repository settings."), {code,branchRules});
      }
      return json;
    }

    async function snapshot() {
      const info = await api();
      if (!info.default_branch) throw new Error("Initialize the GitHub repository with a README first.");
      const branch = info.default_branch.split("/").map(encodeURIComponent).join("/");
      let ref;
      try { ref = await api("/git/ref/heads/" + branch); }
      catch (e) {
        if (e.status === 409) throw new Error("Initialize the GitHub repository with a README first.");
        throw e;
      }
      const parent = ref.object.sha;
      const {tree:{sha:baseTree}} = await api("/git/commits/" + parent);
      const result = await api("/git/trees/" + baseTree + "?recursive=1");
      if (result.truncated) throw new Error("GitHub returned an incomplete file list. Sync stopped to protect existing files.");
      const entries = new Map(result.tree.map(x => [x.path,x]));
      const pathEncode = p => p.split("/").map(encodeURIComponent).join("/");
      async function read(path) {
        const entry = entries.get(path);
        if (!entry) return "";
        if (entry.type !== "blob" || !["100644","100755"].includes(entry.mode)) {
          throw new Error("Expected a regular file: " + path);
        }
        const d = await api("/contents/" + pathEncode(path) + "?ref=" + encodeURIComponent(parent));
        if (d.encoding !== "base64") throw new Error("Cannot read file safely: " + path);
        return new TextDecoder().decode(Uint8Array.from(atob(d.content.replace(/\s/g,"")), x => x.charCodeAt(0)));
      }
      async function commit(changes, message) {
        if (!changes.size) return null;
        const tree = [];
        for (const [path,content] of changes) {
          const entry = entries.get(path);
          if (entry && (entry.type !== "blob" || !["100644","100755"].includes(entry.mode))) {
            throw new Error("Refusing to replace a non-regular file: " + path);
          }
          tree.push({path, mode:entry?.mode || "100644", type:"blob", content});
        }
        const writeTree = await api("/git/trees","POST",{base_tree:baseTree,tree});
        const commit = await api("/git/commits","POST",{message,tree:writeTree.sha,parents:[parent]});
        try { await api("/git/refs/heads/" + branch,"PATCH",{sha:commit.sha,force:false}); }
        catch (e) {
          if (e.status === 409 || e.status === 422) {
            const now = await api("/git/ref/heads/" + branch);
            if (now.object.sha !== parent) e.branchChanged = true;
          }
          throw e;
        }
        return "https://github.com/" + repo + "/commit/" + commit.sha;
      }
      async function verifyWrite() {
        const entry = result.tree.find(x => x.type === "blob" && x.sha && !x.path.includes("/") &&
          ["100644","100755"].includes(x.mode) && !x.path.startsWith("."));
        if (!entry) throw new Error("Add a README at the repository root before verifying the connection.");
        // Reuse an unchanged blob. No commit, branch, or file is modified.
        await api("/git/trees","POST",{base_tree:baseTree,
          tree:[{path:entry.path,mode:entry.mode,type:entry.type,sha:entry.sha}]});
      }
      return {repo, entries, read, commit, verifyWrite,
        stats:{stars:info.stargazers_count, forks:info.forks_count}};
    }
    return {info:() => api(), snapshot};
  }
  globalThis.GH = {client, normalizeRepo};
})();

(() => {
  // The guide is local. Questions and troubleshooting data never leave the dashboard.
  const topics = [
    ["rate", /429|rate.?limit|quota|too many|resource.exhausted/i,
      "Wait before testing again. GitHub 403/429 with a rate-limit message means GitHub is throttling requests. Gemini 429 means Google’s quota was reached. GitHub solution saves don’t require Gemini."],
    ["conflict", /409|422|conflict|non.fast.forward|rule|protected branch|signature/i,
      "Gil retries if another commit moves the branch. If GitHub rejects every direct write because of branch protection, required reviews, or signed commits, use a dedicated solutions repository that permits the extension’s commits. Never force-push to fix this."],
    ["forbidden", /403|forbidden|resource not accessible|permission|read.only|contents/i,
      "For GitHub 403, verify the token resource owner, select your destination repository, and set Contents → Read and write. Organization tokens may require approval. If Test GitHub passes but Update branch fails, check the branch rules. For Gemini 403, check your Google API key restrictions instead."],
    ["access", /401|404|not found|expired|revoked|unauthorized|wrong repo/i,
      "Check owner/repo in Profile, and make sure the fine-grained token includes that repository and hasn’t expired. Replace it there and run Test GitHub. If the repository is empty, create its first README on GitHub. A Gemini 404 instead means the model or endpoint may not be available to your key."],
    ["stats", /329|330|stats|counts?|total|snapshot|numbers|venaka/i,
      "LeetCode solved is the profile’s all-time unique-problem count. GitHub archived is how many problems this repository contains. The dashboard and main README sync automatically. LeetCode can briefly report the previous total after Accepted; Gil retries without guessing a number. Re-solving a previously solved problem won’t increase the LeetCode total."],
    ["mismatch", /mismatch|wrong (?:user|account)|another account|different (?:user|account)|vere account|profile.*match|match.*profile/i,
      "Sign in on leetcode.com as the username shown in Profile, refresh that tab, and submit again. Gil verifies both the signed-in LeetCode account and the owner of the Accepted submission. Your GitHub username can be different."],
    ["token", /\bpat\b|token|scope|classic|fine.grain/i,
      "On GitHub, create a fine-grained PAT for only the destination repository with Contents → Read and write. Enter it only in the extension’s Profile settings. Each user needs their own token; never paste a token into chat or commit it to GitHub."],
    ["ai", /gemini|api key|\.env|analysis|complexit|explanation|flowchart|ai notes/i,
      "Gemini is optional. In your local unpacked folder add GEMINI_API_KEY to .env beside manifest.json, then reload the extension and use Test Gemini. Don’t publish .env. A failed AI request doesn’t block an Accepted solution; the README can show pending notes. The bulk check doesn’t send old code to Gemini."],
    ["readme", /read.?me|markdown|structure|marker|repair|stale docs/i,
      "Use Check any README updates once. Gil scans archived problem folders, creates missing study READMEs, and repairs managed sections while preserving custom text and code. It reports skipped files. If a managed start/end marker was edited or removed, restore it before rerunning."],
    ["approaches", /duplicate|comments?|approach|same problem|language|append/i,
      "Identical code is skipped. Recognizable comment-only edits update the existing approach. A genuinely different version appends in the same language file; a different language gets its own file. When comment parsing is uncertain, the extension keeps both to avoid losing code."],
    ["old", /old|previous|before install|import|backfill|mundu/i,
      "To archive an older solve, open its problem on LeetCode and submit it again after linking both accounts. Only a newly detected Accepted submission is archived; the extension doesn’t import old submission history automatically."],
    ["retry", /retry|failed push|offline|network|timeout|internet/i,
      "Fix the GitHub or connection issue first, then click Retry failed push while signed in on LeetCode. Gil reverifies the stored submission ID and owner. If nothing is queued, refresh the LeetCode tab and resubmit."],
    ["record", /accepted|not pushing|not saving|not sync|inactive|push avvat|save avvat|submission|not work|avvatled/i,
      "First check that the verdict is Accepted and Profile shows both accounts connected. Refresh the LeetCode tab after installing/reloading the extension, and make sure only one copy is enabled. Read Latest activity for the first real error. The Chrome service worker showing inactive while idle is normal."],
    ["browser", /websocket|highcharts|unload|console|collaboration/i,
      "LeetCode’s collaboration WebSocket, Highcharts, and unload warnings aren’t GitHub push results. Check Latest activity or the extension’s own errors in chrome://extensions. Reload the extension, then refresh the LeetCode tab before testing a new Accepted submission."],
    ["history", /history|search|10 days|ten days|find my code|streak/i,
      "The repo README shows the last 10 calendar days of archive activity. Full solution history in the dashboard keeps all saved solutions searchable by problem, date, difficulty, and language. The archive streak isn’t the same as your LeetCode streak."],
    ["security", /private|privacy|safe|credentials|data|password|public/i,
      "Use a token limited to your own solutions repository. Repo visibility controls who can see archived code and its README. If Gemini is enabled, code and problem context are sent to Google for notes; Ask Gil itself keeps questions local."],
    ["test", /test|check setup|diagnos/i,
      "Test GitHub checks access and permission without committing files; it doesn’t bypass branch rules. Test Gemini verifies the optional local key. To test the whole flow, make a fresh Accepted submission from your linked account and check Latest activity."],
    ["install", /install|unpack|developer mode|reload|update extension/i,
      "Open chrome://extensions, enable Developer mode, and use Load unpacked on the folder that contains manifest.json. For an update, replace the files in that same folder, press Reload on the existing card and refresh LeetCode. Removing the card can clear your configured settings."],
    ["setup", /setup|set up|connect|start|how.*work|ela work|elaga|first time|repo/i,
      "Create a separate GitHub solutions repo initialized with a README. Verify it with a GitHub token, then confirm the profile URL of the LeetCode account you’re signed into. After both steps, Accepted submissions sync automatically."],
    ["contact", /contact|mail|support|bug report/i,
      "Use the Contact form at the bottom to open a prepared email. Include the action you tried, the exact non-sensitive error in Latest activity and your extension version. Remove tokens, API keys and private code."],
  ];
  const byCode = {GITHUB_RATE:"rate",GITHUB_403:"forbidden",GITHUB_ACCESS:"access",SETUP_GITHUB:"setup",
    SETUP_LEETCODE:"setup",README_CHECK:"readme",LC_RECORD:"record",LC_MISMATCH:"mismatch",LC_LINK_MISMATCH:"mismatch",LC_SIGN_IN:"mismatch"};
  const generic = "Tell me which step failed and paste the non-sensitive error from Latest activity. I can help with setup, stats, GitHub permissions, Accepted detection, README checks, Gemini and history.";
  const answerById = id => topics.find(t=>t[0]===id)?.[2] || generic;
  const containsSecret = message => /github_pat_|gh[pousr]_|AIza[0-9A-Za-z_-]{12,}|(?:bearer|api[_ -]?key|password)\s*[:= ]\s*\S{10,}/i.test(message);
  function answer(question,state={}) {
    const q = String(question || "").trim();
    if (containsSecret(q)) return "That looks like a secret. It wasn’t posted or sent anywhere. Use the token field or your local .env instead.";
    if (/latest activity|last error|last issue|why did (?:it|this) fail|help with (?:this|it)|ee error/i.test(q) && state.code) {
      return answerById(byCode[state.code]);
    }
    if (/^\s*(?:hi|hello|hey)(?:\s+gil)?[.!?]*\s*$/i.test(q)) {
      return state.ready ? "Hi! Your accounts are connected. Ask me about an Accepted submission, your stats, or a README check." :
        "Hi! Let’s link your accounts. Connect GitHub first, then the LeetCode account you’re signed into.";
    }
    const found = topics.find(([,pattern]) => pattern.test(q));
    return found?.[2] || generic;
  }
  globalThis.GilHelp = {answer,answerById,containsSecret,byCode};
})();

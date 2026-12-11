const $ = id => document.getElementById(id);
const message = text => { $("status").textContent = text; };
const profileMessage = text => { $("profileStatus").textContent = text; };
const settingsMode = new URLSearchParams(location.search).get("settings") === "1";
let preview = null;
let saved = null;
let setup = null;
let busy = false;
let readmeStarting = false;
let currentAudit = null;
let activeIssue = "";
let lastActivity = null;
let toastTimer;
let editGitHub = false;

document.body.classList.toggle("full-settings", settingsMode);
$("mini").hidden = settingsMode;
$("sheet").hidden = !settingsMode;
$("orbits").hidden = !settingsMode;

function profileButtons() {
  const enabled = Boolean(setup?.repo);
  $("profileUrl").disabled = $("checkProfile").disabled = busy || !enabled;
  $("confirmProfile").disabled = busy || !enabled || !preview;
  $("confirmProfile").hidden = Boolean(setup?.ready && !preview);
  $("checkProfile").hidden = Boolean(setup?.ready && saved && !preview && $("profileUrl").value === savedProfileUrl(saved));
  $("githubStep").hidden = Boolean(enabled && !setup.ready && !editGitHub);
  $("leetcodeStep").hidden = !enabled || (!setup.ready && editGitHub);
  $("githubLinkedNote").hidden = !enabled || setup.ready;
}
const savedProfileUrl = p => "https://leetcode.com/u/" + encodeURIComponent(p.username) + "/";
function showProfile(profile, url) {
  $("profilePreview").hidden = !profile;
  if (!profile) return;
  $("profileLink").textContent = "@" + profile.username;
  $("profileLink").href = url;
  $("profileCounts").textContent = "Solved: " + profile.all + " · Easy: " +
    profile.easy + " · Medium: " + profile.medium + " · Hard: " + profile.hard;
}
async function run(fn, report = message) {
  if (busy) return;
  busy = true;
  const controls = [...document.querySelectorAll("#setupPanel input,#setupPanel button,#archiveTools button,#archiveTools select")];
  controls.forEach(control => control.disabled = true);
  report("Working…");
  try {
    report(await fn());
  } catch (error) {
    report(error.message || "Something went wrong.");
    showIssue(error.message || "Something went wrong.",error.code || "GENERAL");
  } finally {
    busy = false;
    controls.forEach(control => control.disabled = false);
    profileButtons();
    renderAudit();
  }
}
async function send(type, extra = {}) {
  const r = await chrome.runtime.sendMessage({type,...extra});
  if (!r?.ok) {
    const error = new Error(r?.message || "No response from the extension.");
    error.code = r?.code;
    throw error;
  }
  return r;
}

async function openSettings() {
  await chrome.tabs.create({url:chrome.runtime.getURL("popup.html") + "?settings=1"});
}
$("openSettings").onclick = async () => {
  $("openSettings").disabled = true;
  try { await openSettings(); }
  catch { $("todayLabel").textContent = "Could not open the extension page."; }
  finally { $("openSettings").disabled = false; }
};

async function updateToday() {
  try {
    const result = await send("TODAY_STATS");
    $("todayCount").textContent = result.configured ? String(result.count) : "—";
    $("todayLabel").textContent = result.configured ?
      (result.count === 1 ? "problem archived today" : "problems archived today") : "Finish GitHub + LeetCode setup";
  } catch {
    $("todayCount").textContent = "—";
    $("todayLabel").textContent = "Count unavailable";
  }
}
if (!settingsMode) updateToday();

$("profileUrl").oninput = () => {
  preview = null;
  showProfile(null);
  profileButtons();
  profileMessage(saved ? "Your previous confirmed profile stays selected until you confirm another." :
    "Check this profile before confirming.");
};
$("checkProfile").onclick = () => run(async () => {
  preview = null;
  showProfile(null);
  const result = await send("CHECK_PROFILE",{url:$("profileUrl").value});
  preview = result;
  showProfile(result.profile,result.url);
  return result.message;
},profileMessage);
$("confirmProfile").onclick = () => run(async () => {
  if (!preview) throw new Error("Check a profile first.");
  const result = await send("CONFIRM_PROFILE",{ticket:preview.ticket});
  preview = null;
  saved = result.profile;
  $("profileUrl").value = result.url;
  showProfile(saved,result.url);
  await refreshSetup();
  showIssue(result.message,"");
  return result.message;
},profileMessage);
$("save").onclick = () => run(async () => {
  const r = await send("CONNECT_GITHUB",{repo:$("repo").value.trim(),token:$("githubToken").value.trim()});
  $("githubToken").value = "";
  $("tourHandoff").hidden = true;
  editGitHub = false;
  await refreshSetup();
  if (!setup?.ready) setTimeout(() => $("profileUrl").focus(),0);
  return r.message;
},text => { $("githubStatus").textContent = text; });
$("github").onclick = () => run(async () => {
  try { return (await send("TEST_GITHUB")).message; }
  finally { await refreshSetup(); }
});
$("gemini").onclick = () => run(async () => (await send("TEST_GEMINI")).message);
$("retry").onclick = () => run(async () => (await send("RETRY")).message);
function renderAudit() {
  const job = currentAudit;
  const active = readmeStarting || Boolean(job && !job.done && !job.error);
  const button = $("checkReadmes");
  button.disabled = active || busy;
  button.textContent = active ? "Checking READMEs…" : job?.error && job?.total ? "Resume README check" : "Check any README updates";
  $("readmeFeedback").hidden = !job;
  $("readmeSpinner").hidden = !active;
  $("readmePhase").textContent = {
    starting:"Getting the problem list",queued:"Waiting for the next batch",checking:"Checking problem READMEs",
    saving:"Saving README changes to GitHub",done:"README check complete",paused:"README check paused"
  }[job?.phase] || (job?.error ? "README check paused" : job?.done ? "README check complete" : "Checking problem READMEs");
  const bar = $("readmeBar");
  const hasTotal = Number.isSafeInteger(job?.total) && job.total > 0;
  const seen = hasTotal ? Math.min(job.total,Math.max(0,job?.seen ?? job.cursor ?? 0)) : 0;
  bar.hidden = !hasTotal && !active;
  if (hasTotal) { bar.max = job.total; bar.value = seen; }
  else { bar.max = 1; bar.removeAttribute("value"); }
  $("readmeProgress").textContent = job?.error ?
    job.error + (hasTotal ? " Select Resume README check to continue." : "") :
    hasTotal ? seen + " / " + job.total + " checked · " + job.updated + " updated · " + job.skipped + " need attention" +
      (job.done && job.issues?.length ? ". " + job.issues.join(" · ") : ".") :
      job?.done ? "No archived problem folders found." : "Finding archived problem folders on GitHub…";
}
$("checkReadmes").onclick = async () => {
  if (readmeStarting || busy || (currentAudit && !currentAudit.done && !currentAudit.error)) return;
  readmeStarting = true;
  const prior = currentAudit;
  if (!prior?.error || !prior.total) currentAudit = {phase:"starting"};
  else currentAudit = {...prior,error:"",phase:"starting"};
  renderAudit();
  try {
    await send("CHECK_ALL_READMES");
    // Storage events drive live progress; a fresh view also recovers completed or queued state.
    const before = currentAudit;
    const r = await send("SETUP_STATE");
    if (currentAudit === before && r.audit) currentAudit = r.audit;
  } catch (e) {
    if (currentAudit?.phase === "starting") currentAudit = {...(prior?.error ? prior : {}),phase:"paused",error:e.message};
    showIssue(e.message,e.code || "GENERAL");
  } finally {
    readmeStarting = false;
    renderAudit();
  }
};

function showStats(prefix, info) {
  const values = prefix === "lc"
    ? {lcTotal:info?.all,lcEasy:info?.easy,lcMedium:info?.medium,lcHard:info?.hard}
    : {ghTotal:info?.archived,ghToday:info?.count,ghStars:info?.stars,ghForks:info?.forks};
  Object.entries(values).forEach(([id,value])=>{
    $(id).textContent = Number.isSafeInteger(value) ? value.toLocaleString() : "—";
  });
  $(prefix+"Caption").textContent = prefix === "lc" ?
    (info ? "@" + info.username + " · snapshot " + info.date : "Link your LeetCode profile to see your progress.") :
    (info ? info.repo + " · stats for this solutions repository" : "Repository stats are not available yet.");
}

let historyRows = [];
let historyRepo = "";

function renderHistory() {
  const query = $("historyQuery").value.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const difficulty = $("historyDifficulty").value;
  const language = $("historyLanguage").value;
  const list = $("historyList");
  const output = document.createDocumentFragment();
  let shown = 0;
  for (const row of historyRows) {
    const candidates = language ? row.files.filter(f => f.language === language) : row.files;
    const terms = [row.title,row.slug.replace(/-/g," "),row.last,
      row.difficulty,...row.files.map(f => f.language)].join(" ").toLowerCase();
    if ((difficulty && row.difficulty !== difficulty) || !candidates.length ||
        !query.every(word => terms.includes(word))) continue;
    shown++;
    const item = document.createElement("li");
    const title = document.createElement("strong");
    title.textContent = row.title;
    const meta = document.createElement("p");
    meta.textContent = row.difficulty + " · " +
      (row.last ? "Last archived: " + row.last : "Archive date not recorded");
    item.append(title,meta);
    for (const file of candidates) {
      if (!/^[a-z0-9-]+\/solution\.[a-z0-9]+$/i.test(file.path) ||
          !file.path.startsWith(row.slug+"/")) continue;
      const link = document.createElement("a");
      link.href = "https://github.com/"+historyRepo+"/blob/HEAD/"+file.path;
      link.textContent = file.language + " code ↗";
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      item.append(link);
    }
    output.append(item);
  }
  list.replaceChildren(output);
  $("historyStatus").textContent = shown ?
    "Showing " + shown + " of " + historyRows.length + " archived problems." :
    historyRows.length ? "No problems match these filters." : "No saved solution files found.";
}

async function loadHistory() {
  const expectedRepo = setup?.repo;
  $("loadHistory").disabled = true;
  $("historyStatus").textContent = "Loading saved solutions…";
  try {
    const result = await send("HISTORY_DATA");
    if (!setup?.ready || setup.repo !== expectedRepo) return;
    if (!/^[a-z0-9-]+\/[a-z0-9_.-]+$/i.test(result.repo||"")) throw new Error("Invalid repository.");
    historyRepo = result.repo;
    historyRows = Array.isArray(result.rows) ? result.rows : [];
    showStats("gh",{...result.stats,repo:result.repo});
    const filter = $("historyLanguage");
    const prev = filter.value;
    const names = [...new Set(historyRows.flatMap(row => row.files.map(f => f.language)))].sort();
    filter.replaceChildren(new Option("All languages",""),...names.map(name => new Option(name,name)));
    if (names.includes(prev)) filter.value = prev;
    renderHistory();
  } catch (e) {
    $("historyStatus").textContent = e.message || "History could not be loaded.";
    if (e.code) showIssue(e.message,e.code);
  } finally {
    $("loadHistory").disabled = false;
  }
}
if (settingsMode) {
  $("historyQuery").addEventListener("input",renderHistory);
  $("historyDifficulty").addEventListener("change",renderHistory);
  $("historyLanguage").addEventListener("change",renderHistory);
  $("loadHistory").onclick = loadHistory;
  queueMicrotask(() => initializeDashboard().catch(e => message(e.message)));
}

async function refreshSetup() {
  const wasReady = setup?.ready;
  const wasRepo = setup?.repo;
  setup = await send("SETUP_STATE");
  saved = setup.profile;
  $("archiveTools").hidden = !setup.ready;
  $("openProfile").hidden = !setup.ready;
  $("accountName").textContent = saved ? "@" + saved.username : "Profile";
  const hour = new Date().getHours();
  const greetings = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  $("greeting").textContent = greetings + (saved ? ", @" + saved.username : "") + "!";
  showStats("lc",setup.stats);
  currentAudit = setup.audit || null;
  renderAudit();
  $("syncState").textContent = setup.ready ? "Auto-sync enabled" : "Auto-sync paused";
  $("setupStep").textContent = setup.ready ? "Linked accounts" : setup.repo && !editGitHub ? "Step 2 of 2" : "Step 1 of 2";
  $("setupTitle").textContent = setup.ready ? "Connection settings" : "Let’s get you connected";
  $("setupIntro").textContent = setup.ready ?
    "Update your accounts here. Credentials are only used in this Chrome profile." :
    setup.repo && !editGitHub ? "GitHub is verified. Now link the LeetCode account you are signed into." :
      "I’m Gil. Connect GitHub first, then link LeetCode. Auto-sync waits for both.";
  const modal = $("profileDialog");
  if (setup.ready && !modal.open && $("setupPanel").parentNode !== modal) $("setupPanel").hidden = true;
  if (!setup.ready) {
    if (modal.open) modal.close();
    $("setupHome").append($("setupPanel"));
    $("setupPanel").hidden = false;
  }
  $("repo").value = setup.configuredRepo;
  $("githubToken").placeholder = setup.tokenSaved ? "Stored on this Chrome profile" : "Paste a fine-grained token";
  if (saved && !preview) {
    const url = "https://leetcode.com/u/" + encodeURIComponent(saved.username) + "/";
    $("profileUrl").value = url;
    showProfile(saved,url);
  }
  profileButtons();
  displayActivity(setup.activity);
  if (!setup.ready || wasRepo !== setup.repo) {
    historyRepo = "";
    historyRows = [];
    $("historyList").replaceChildren();
    showStats("gh",null);
  }
  if (setup.ready && (!wasReady || wasRepo !== setup.repo)) void loadHistory();
}

function displayActivity(entry) {
  if (!entry || entry.at === lastActivity) return;
  lastActivity = entry.at;
  message(entry.text);
  showIssue(entry.text,entry.code || "");
}

function showIssue(text,code) {
  activeIssue = code;
  clearTimeout(toastTimer);
  const toast = $("gilToast");
  const target = [$("tourDialog"),$("profileDialog")].find(dialog => dialog.open) || $("sheet");
  target.append(toast);
  toast.toggleAttribute("data-info",!code);
  $("toastText").setAttribute("role",code ? "alert" : "status");
  $("toastText").textContent = text;
  $("toastHelp").hidden = !code;
  toast.hidden = false;
  if (!code) toastTimer = setTimeout(() => { toast.hidden = true; },6500);
}
function restoreGilToast() {
  const target = [$("tourDialog"),$("profileDialog")].find(dialog => dialog.open) || $("sheet");
  target.append($("gilToast"));
}

function bubble(text,user=false) {
  const p = document.createElement("p");
  p.className = "gil-bubble";
  if (user) p.dataset.user = "";
  p.textContent = text;
  $("gilLog").append(p);
  while ($("gilLog").children.length > 12) $("gilLog").firstElementChild.remove();
  $("gilLog").scrollTop = $("gilLog").scrollHeight;
}
function openGil(answer = "") {
  if ($("profileDialog").open) $("profileDialog").close();
  $("gilHelp").hidden = false;
  $("gilToast").hidden = true;
  $("askGil").setAttribute("aria-expanded","true");
  if (answer) bubble(answer);
  else if (!$("gilLog").childElementCount) bubble("Hi, I’m Gil. Want a quick tour or help with a sync error?");
}
// Official public source media, streamed with attribution, never bundled.
const guideClips = {
  repo: {url:"https://media.sayscreen.com/how-to/github-create-a-repository-3db85ab0af.mp4",
    begin:0,end:67, tip:"Turn on Add a README file so GitHub has a first commit."},
  token: {url:"https://media.sayscreen.com/how-to/github-create-a-personal-access-token-d243396cfe.mp4",
    begin:14,end:199, tip:"The demo selects Read-only. For Pusher, pick Contents → Read and write."}
};
let guideChapter = "repo";
let guideFinished = false;
let pendingSeek = null;

function playerClock(value) {
  const seconds = Math.max(0,Math.floor(value));
  return Math.floor(seconds/60)+":"+String(seconds%60).padStart(2,"0");
}
function renderPlayer() {
  const player = $("githubTourVideo");
  const clip = guideClips[guideChapter];
  const position = Math.max(0,Math.min(clip.end-clip.begin,player.currentTime-clip.begin));
  $("playerSeek").max = clip.end-clip.begin;
  $("playerSeek").value = position;
  $("playerSeek").disabled = player.readyState < 1;
  $("playerTime").textContent = playerClock(position)+" / "+playerClock(clip.end-clip.begin);
  $("playerToggle").textContent = player.paused ? "▶ Play" : "Ⅱ Pause";
  $("playerToggle").setAttribute("aria-label",player.paused ? "Play video" : "Pause video");
  $("playerMute").textContent = player.muted ? "Sound off" : "Sound on";
  $("playerMute").setAttribute("aria-label",player.muted ? "Unmute video" : "Mute video");
  $("playerMute").setAttribute("aria-pressed",String(player.muted));
}
function playRecording() {
  $("githubTourVideo").play().catch(error => {
    if (!$("tourDialog").open || error.name === "AbortError") return;
    $("playerCover").hidden = false;
    $("playerMessage").textContent = "Couldn’t play the recording. Press Play to retry or open the written steps below.";
  });
}
function playChapter(chapter, offset = guideClips[chapter].begin) {
  const player = $("githubTourVideo");
  const clip = guideClips[chapter];
  guideChapter = chapter;
  guideFinished = false;
  $("chapterRepo").setAttribute("aria-pressed",String(chapter === "repo"));
  $("chapterToken").setAttribute("aria-pressed",String(chapter === "token"));
  $("playerMessage").textContent = "Actual GitHub screens · Recording by SayScreen. " + clip.tip;
  pendingSeek = Math.max(clip.begin,Math.min(offset,clip.end-1));
  const url = clip.url + "#t=" + clip.begin + "," + clip.end;
  if (player.getAttribute("src") !== url) player.src = url;
  else if (player.readyState > 0) {
    player.currentTime = pendingSeek;
    pendingSeek = null;
  }
  playRecording();
}

function resetTourPlayer() {
  const player = $("githubTourVideo");
  player.pause();
  player.removeAttribute("src");
  player.load();
  guideChapter = "repo";
  guideFinished = false;
  pendingSeek = null;
  $("playerCover").hidden = false;
  $("chapterRepo").setAttribute("aria-pressed","true");
  $("chapterToken").setAttribute("aria-pressed","false");
  $("playerMessage").textContent = "Real GitHub recordings by SayScreen. The video only loads when you press Play.";
  renderPlayer();
}
function openGitHubTour() {
  const modal = $("tourDialog");
  if (modal.open) return;
  if ($("profileDialog").open) $("profileDialog").close();
  if (!$("gilHelp").hidden) $("closeGil").click();
  modal.showModal();
  if (!$("gilToast").hidden) modal.append($("gilToast"));
  $("playerCover").focus();
}

function goToGitHubForm() {
  $("tourDialog").close();
  if (setup?.ready && !$("profileDialog").open) $("openProfile").click();
  else if (setup?.repo) {
    editGitHub = true;
    $("setupStep").textContent = "Step 1 of 2";
    $("setupIntro").textContent = "Verify your GitHub destination before continuing to LeetCode.";
    profileButtons();
  }
  $("tourHandoff").hidden = false;
  setTimeout(() => {
    const field = $("repo").value ? $("githubToken") : $("repo");
    field.scrollIntoView({block:"nearest"});
    field.focus({preventScroll:true});
  },0);
}

function bindGitHubTour() {
  const modal = $("tourDialog");
  const player = $("githubTourVideo");
  $("watchGitHubTour").onclick = $("gilTour").onclick = $("tourAgain").onclick = openGitHubTour;
  $("tourClose").onclick = () => modal.close();
  $("tourEnter").onclick = goToGitHubForm;
  $("playerCover").onclick = () => playChapter(guideChapter);
  $("chapterRepo").onclick = () => playChapter("repo");
  $("chapterToken").onclick = () => playChapter("token");
  $("chapterWrite").onclick = () => playChapter("token",187);
  $("playerToggle").onclick = () => {
    if (!player.paused) player.pause();
    else if (!player.getAttribute("src") || guideFinished) playChapter(guideChapter);
    else playRecording();
  };
  $("playerMute").onclick = () => { player.muted = !player.muted; renderPlayer(); };
  $("playerSeek").oninput = () => {
    const clip = guideClips[guideChapter];
    if (player.readyState > 0) player.currentTime = Math.min(clip.end-.15,clip.begin+Number($("playerSeek").value));
  };
  player.addEventListener("loadedmetadata",() => {
    if (pendingSeek !== null) { player.currentTime = pendingSeek; pendingSeek = null; }
    renderPlayer();
  });
  player.addEventListener("playing",() => { $("playerCover").hidden = true; renderPlayer(); });
  player.addEventListener("pause",() => { renderPlayer(); checkClipEnd(); });
  player.addEventListener("timeupdate",() => { renderPlayer(); checkClipEnd(); });
  player.addEventListener("ended",checkClipEnd);
  player.addEventListener("error",() => {
    if (modal.open && player.getAttribute("src")) {
      $("playerMessage").textContent = "This recording couldn’t load. Try again or use the written steps below.";
      $("playerCover").hidden = false;
    }
  });
  function checkClipEnd() {
    if (!modal.open || guideFinished || pendingSeek !== null || player.readyState < 1) return;
    if (!(player.ended || player.currentTime >= guideClips[guideChapter].end-.12)) return;
    guideFinished = true;
    player.pause();
    if (guideChapter === "repo") {
      $("playerMessage").textContent = "Repository ready? Next, make a fine-grained token.";
      playChapter("token");
    } else {
      goToGitHubForm();
    }
  }
  modal.addEventListener("close",() => {
    restoreGilToast();
    resetTourPlayer();
  });
}

const helpFor = code => GilHelp.answerById(GilHelp.byCode[code]);
async function initializeDashboard() {
  const gil = document.querySelector(".sticker .gil-art");
  $("helpMascot").append(gil.cloneNode(true));
  $("tourMascot").append(gil.cloneNode(true));
  $("askGil").onclick = () => { openGil(); $("closeGil").focus(); };
  $("closeGil").onclick = () => {
    $("gilHelp").hidden = true;
    $("askGil").setAttribute("aria-expanded","false");
    $("askGil").focus();
  };
  $("gilHelp").onkeydown = e => { if (e.key === "Escape") $("closeGil").click(); };
  bindGitHubTour();
  $("gil403").onclick = () => bubble(GilHelp.answerById("forbidden"));
  $("gilAccount").onclick = () => bubble(GilHelp.answerById("mismatch"));
  $("gilAsk").onsubmit = e => {
    e.preventDefault();
    const input = $("gilQuestion");
    const q = input.value.trim();
    input.value = "";
    if (!q) return;
    if (!GilHelp.containsSecret(q)) bubble(q,true);
    bubble(GilHelp.answer(q,{code:activeIssue,ready:setup?.ready}));
  };
  $("toastClose").onclick = () => { $("gilToast").hidden = true; };
  $("toastHelp").onclick = () => openGil(helpFor(activeIssue));
  $("editStepGitHub").onclick = () => {
    editGitHub = true;
    $("setupStep").textContent = "Step 1 of 2";
    $("setupIntro").textContent = "Verify your GitHub destination before continuing to LeetCode.";
    profileButtons();
    $("repo").focus();
  };
  const modal = $("profileDialog");
  $("openProfile").onclick = () => {
    modal.append($("setupPanel"));
    $("setupPanel").hidden = $("closeProfile").hidden = false;
    modal.showModal();
    if (!$("gilToast").hidden) modal.append($("gilToast"));
  };
  $("closeProfile").onclick = () => modal.close();
  modal.addEventListener("close",() => {
    restoreGilToast();
    $("setupHome").append($("setupPanel"));
    $("setupPanel").hidden = Boolean(setup?.ready);
    $("closeProfile").hidden = true;
    $("githubToken").value = "";
    if (activeIssue && $("gilHelp").hidden) $("gilToast").hidden = false;
  });
  $("contactForm").onsubmit = e => {
    e.preventDefault();
    const name = $("contactName").value.trim();
    const body = $("contactMessage").value.trim();
    const status = $("contactStatus");
    if (!name || !body) { status.textContent = "Please enter your name and message."; return; }
    if (GilHelp.containsSecret(body) || GilHelp.containsSecret(name)) {
      status.textContent = "Please remove the credential before opening a draft.";
      return;
    }
    const subject = encodeURIComponent("LeetCode Pusher feedback");
    const text = encodeURIComponent(body + "\r\n\r\nFrom: " + name);
    const destination = document.createElement("a");
    destination.href = "mailto:kstramyasriswarupa@gmail.com?subject="+subject+"&body="+text;
    destination.textContent = "Open draft again";
    status.replaceChildren("Ready to send from your mail app. ",destination);
    destination.click();
  };
  let historyRefresh;
  chrome.storage.onChanged.addListener((changes,area) => {
    if (area !== "local") return;
    if (changes.gilActivity) {
      displayActivity(changes.gilActivity.newValue);
      if (setup?.ready && !changes.gilActivity.newValue?.code &&
          /solution|approach|duplicate/i.test(changes.gilActivity.newValue?.text || "")) {
        clearTimeout(historyRefresh);
        historyRefresh = setTimeout(loadHistory,250);
      }
    }
    if (changes.lcPublishedProfile) {
      const p = changes.lcPublishedProfile.newValue;
      if (p?.repo === setup?.repo && p?.username?.toLowerCase() === saved?.username?.toLowerCase()) {
        showStats("lc",p);
        if (!preview) showProfile(p,savedProfileUrl(p));
      }
    }
    if (changes.readmeProgress) {
      const job = changes.readmeProgress.newValue;
      if (job?.repo?.toLowerCase() === setup?.repo?.toLowerCase() &&
          job?.username?.toLowerCase() === saved?.username?.toLowerCase()) {
        currentAudit = job;
        renderAudit();
      }
    }
  });
  await refreshSetup();
  const help = new URLSearchParams(location.search).has("help");
  if (help) openGil(helpFor(activeIssue));
  else if (!setup.repo) {
    const {gilInlineGuideSeen} = await chrome.storage.local.get("gilInlineGuideSeen");
    if (!gilInlineGuideSeen) {
      await chrome.storage.local.set({gilInlineGuideSeen:true});
      openGitHubTour();
    }
  }
}

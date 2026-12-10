<<<<<<< HEAD
<h1><img src="./assets/gil.png" alt="" width="44" height="44"> Hi, I’m Gil!</h1>

I’m your guide to **LeetCode GitHub Pusher**, a Chrome extension that saves your accepted LeetCode solutions to your own GitHub repo.

<p>
  <img src="./assets/mint-check.png" alt="✓" width="16" height="16"> Accepted submissions only<br>
  <img src="./assets/mint-check.png" alt="✓" width="16" height="16"> Your linked LeetCode profile only<br>
  <img src="./assets/mint-check.png" alt="✓" width="16" height="16"> Saved code and an updated README
</p>

<!-- MAIN VIDEO: Drop Gil-What-Happens-After-Submit.mp4 below this line in GitHub's README editor. Keep the generated URL on a line by itself. -->

[Open the demo MP4](./assets/Gil-What-Happens-After-Submit.mp4)

<details>
<summary>Project overview video</summary>

<!-- OVERVIEW VIDEO: Drop LeetCode-GitHub-Pusher-Demo-Preview.mp4 below this line in GitHub's README editor. -->

[Open the overview MP4](./assets/LeetCode-GitHub-Pusher-Demo-Preview.mp4)

</details>

## A look inside

**Extension dashboard**

<img src="./assets/dashboard.png" alt="Gil’s extension dashboard and searchable solution history" width="900">

**Generated README in the solutions repository**

<img src="./assets/github.png" alt="GitHub solutions repository README with recent activity" width="900">

## Try it

1. **Install locally.** Download the repository. In `chrome://extensions`, enable **Developer mode** and choose **Load unpacked**. Select the folder containing `manifest.json`.
2. **Connect GitHub.** Create a separate solutions repo with an initial README. [Create a fine-grained token](https://github.com/settings/personal-access-tokens/new) for that repo only, with **Contents → Read and write**, then verify it in the dashboard.
3. **Link LeetCode.** Sign in on LeetCode and confirm that same profile in the extension. Refresh the LeetCode tab and submit a solution.
4. **Find your code.** After Accepted, look for a new commit and the updated README. The dashboard lets you search older solutions. To archive a problem you solved before installing, submit it again.

<details>
<summary>How it works</summary>

The extension checks the verdict and submission author on LeetCode. If both accounts are set up and the linked profile matches, it commits the saved code and updates the GitHub README. New approaches in the same language can stay in one solution file, and identical code isn’t added again.
=======
<p align="center">
  <img src="./assets/gil-overview-loop.gif" alt="LeetCode GitHub Pusher. One accepted solve at a time. Featuring Gil, the mint-green sprout mascot." width="100%">
</p>

<h1 align="center">LeetCode GitHub Pusher</h1>
<p align="center">Solve on LeetCode. Keep the code, the approaches, and the progress in your own GitHub repository.</p>
<p align="center">
  <a href="#01--watch-gil-at-work">Watch the demo</a> ·
  <a href="#02--a-look-inside">Screenshots</a> ·
  <a href="#03--get-started">Install locally</a> ·
  <a href="#04--behind-the-scenes">How it works</a>
</p>

> **· A record of learning**  
> I built this Chrome extension so I could focus on solving problems and still have a clean archive to revisit. Gil guides the setup; the extension saves accepted solutions once both accounts are linked.

## 01 / Watch Gil at work

### What happens after Submit?

<p align="center">
  <a href="./assets/Gil-What-Happens-After-Submit.mp4"></a>
</p>

**Submit → Accepted → Verify the linked LeetCode profile → Commit to GitHub.** If the result isn't Accepted or the account doesn't match, the extension doesn't push.  
[Open the full cartoon with sound (MP4)](./assets/Gil-What-Happens-After-Submit.mp4)

<!-- Optional: paste the GitHub-uploaded cartoon attachment URL on its own line below this comment for a native player. -->

### Find that solve again

<p align="center">
  <a href="./assets/LeetCode-GitHub-Pusher-Demo-Preview.mp4"><img src="./assets/gil-overview-loop.gif" alt="Animated project overview featuring Gil, searchable solution history, saved approaches, and recent README activity." width="720"></a>
</p>

Search the dashboard for an older problem, compare approaches, or use the generated repository README to scan the last **10 days** of activity.  
[Open the full project overview with sound (MP4)](./assets/LeetCode-GitHub-Pusher-Demo-Preview.mp4)

<!-- Optional: paste the GitHub-uploaded overview attachment URL on its own line below this comment for a native player. -->

## 02 / A look inside

**Extension dashboard.** Connect your accounts, see sync activity, and search your saved solutions.

<img src="./assets/dashboard.png" alt="LeetCode GitHub Pusher dashboard with Gil and solution history" width="900">

**Generated GitHub README.** This lives in the *solutions* repository and shows recent activity. It is separate from the project README you're reading now.

<img src="./assets/github.png" alt="Example of the generated README in a GitHub solutions repository" width="900">

## 03 / Get started

1. Download or clone this repository and open **`chrome://extensions`**. Enable **Developer mode**, click **Load unpacked**, and select the folder containing `manifest.json`. This project is distributed on GitHub, not through the Chrome Web Store.
2. Create a **separate GitHub repository for your solutions** and initialize it with a README. [Create your own fine-grained token](https://github.com/settings/personal-access-tokens/new), select only that repository, and give it **Contents → Read and write**. Enter your repository and token in the extension dashboard and run the GitHub connection test.
3. Sign in on LeetCode. Enter your profile URL in the extension and confirm it. The signed-in **LeetCode** account must match this profile; your GitHub username can be different.
4. Refresh the LeetCode tab, submit a solution, and wait for **Accepted**. Check the extension's activity or your repository's commits. To queue up an older solution, submit it again; the extension doesn't automatically import past submissions.

<details>
<summary><strong>Optional: Gemini study notes</strong></summary>

Copy `.env.example` to a private `.env` file beside `manifest.json`, set `GEMINI_API_KEY`, reload the extension, and run **README studio → Test Gemini**. Gemini can add an explanation, time and space complexity, and steps that can be turned into a Mermaid flowchart. When enabled, it sends solution code and problem context to Google Gemini. **GitHub sync works without Gemini.**

Never commit `.env`, hard-code your key, or include the key in a release ZIP. Each user brings their own GitHub token.

</details>

## 04 / Behind the scenes

| Step | What the extension does |
| --- | --- |
| **1. Detect** | The page bridge notices a LeetCode submission and hands its ID to the content script. |
| **2. Verify** | The extension checks the verdict and submitted code on LeetCode and verifies that the signed-in profile and submission author match the linked account. |
| **3. Merge** | New same-language approaches stay together. Identical code is skipped; comment-only edits can update an existing approach. |
| **4. Commit** | The background worker commits the updated solution and README through the GitHub API. Gil surfaces the result in the dashboard and its notifications. |

<details>
<summary><strong>Source map</strong></summary>

| File | Role |
| --- | --- |
| `manifest.json` | Chrome Manifest V3 entry points and permissions. |
| `page-bridge.js`, `content.js` | Submission detection and LeetCode verification. |
| `background.js` | Coordinates sync, GitHub commits, and optional Gemini requests. |
| `github.js` | GitHub API client and write diagnostics. |
| `solutions.js` | Approach comparison, file updates, and solution history. |
| `dashboard.js`, `popup.html`, `popup.js` | Dashboard helpers, interface, and Gil onboarding. |
>>>>>>> origin/main

</details>

<details>
<<<<<<< HEAD
<summary>Optional Gemini notes</summary>

GitHub sync works without an AI key. To enable optional code explanations, copy `.env.example` to a private `.env` beside `manifest.json`, set `GEMINI_API_KEY`, reload, and run **README studio → Test Gemini**. When enabled, the extension sends solution code and problem context to Gemini. Never commit or share your `.env` or tokens.

</details>

Built by [Korada Swarupa Tulasi Ramya Sri](https://github.com/KSTRamyaSri). In-extension GitHub walkthrough footage by [SayScreen](https://sayscreen.com/how-to/github/create-a-repository).
=======
<summary><strong>If a sync doesn't show up</strong></summary>

- **GitHub 403:** Verify the token points to the selected repository and has **Contents → Read and write**. Branch protections may also block the commit.
- **No push after Accepted:** Refresh LeetCode after reloading the extension, check the signed-in profile, and look at **Activity** in the dashboard.
- **Gemini is off:** Check the optional local `.env` setup. This doesn't prevent GitHub archiving.

</details>

---

**Built by [Korada Swarupa Tulasi Ramya Sri](https://github.com/KSTRamyaSri).** Gil's in-extension GitHub setup uses publicly hosted walkthrough footage by [SayScreen](https://sayscreen.com/how-to/github/create-a-repository). The animated project demos above are separate.
>>>>>>> origin/main

To get **live, auto-playing video** working directly inside a GitHub README, standard relative paths (like `./assets/video.mp4`) won't render a video player—GitHub only renders native inline players when you drag-and-drop the `.mp4` directly into the GitHub web editor (which generates a `[https://github.com/user-attachments/assets/](https://github.com/user-attachments/assets/)...` URL) OR if you convert the demo into an `.webp` / `.gif` (which plays automatically on a loop without needing a click!).

Here is a revamped, much more creative, high-impact version of your README—leaning into the **Japanese notebook & Gil mascot aesthetic**, adding crisp badges, cleaner visual hierarchy, and instructions on how to make the video play live.

```markdown
<div align="center">
  <img src="./assets/gil-notebook.png" width="460" alt="Hi, I’m Gil! Gil on a light-green Japanese notebook grid." />

  <h1>📒 LeetCode GitHub Pusher</h1>
  <p><strong>Solve on LeetCode. Keep the work on GitHub. Guided by Gil.</strong></p>

  <!-- Tech & Project Badges -->
  <p>
    <img src="https://img.shields.io/badge/Manifest-V3-4CAF50?style=flat-square&logo=googlechrome&logoColor=white" alt="Chrome Manifest V3" />
    <img src="https://img.shields.io/badge/GitHub-Auto_Sync-181717?style=flat-square&logo=github&logoColor=white" alt="GitHub Auto Sync" />
    <img src="https://img.shields.io/badge/AI_Notes-Gemini_Powered-4285F4?style=flat-square&logo=googlegemini&logoColor=white" alt="Gemini Powered" />
  </p>
</div>

---

### 🎬 See Gil in Action

> **💡 How to make this play live on GitHub:** 
> 1. Click **Edit (✏️)** on this `README.md` directly on GitHub.com.
> 2. Drag and drop `Gil-What-Happens-After-Submit.mp4` onto the blank line below.
> 3. GitHub will upload it and replace it with a `https://github.com/user-attachments/assets/...` link—**leave that link on its own line with blank lines above and below it**, and GitHub will render an interactive inline video player! *(Alternatively, convert the clip to `.webp` or `.gif` and use `<img src="./assets/demo.gif" width="100%">` for instant, zero-click autoplay).*

<!-- DROP YOUR .MP4 FILE ON THE BLANK LINE BELOW THIS COMMENT -->

[▶️ Watch what happens right after you hit Submit](./assets/Gil-What-Happens-After-Submit.mp4)

---

## 01 · Why I Built This

Grinding LeetCode is great until you realize your best solutions are buried in submission history you never revisit. 

I built **LeetCode GitHub Pusher** so every **Accepted** submission automatically turns into a clean, searchable, well-documented GitHub archive—without breaking your flow. **Gil** walks you through setup, verifies your profile, and handles the commits quietly in the background.

| ✨ Feature | 🛠️ How it helps your prep |
| :--- | :--- |
| **🛡️ Profile Guard** | Pushes **only** `Accepted` submissions from your linked LeetCode handle—no accidental clutter from failed runs or shared browsers. |
| **🗂️ Smart Versioning** | Groups multiple approaches in the same language together and automatically skips duplicate code. |
| **🔍 Searchable Hub** | Filter past problems by title, difficulty, or language and jump straight to your saved code. |
| **📅 10-Day Streak Log** | Automatically updates your solutions repo’s `README.md` with a rolling 10-day activity snapshot. |

<details>
<summary>🎥 <strong>Watch the full project walkthrough</strong></summary>
<br>

<!-- DROP LeetCode-GitHub-Pusher-Demo-Preview.mp4 ON THE BLANK LINE BELOW -->

[▶️ Open the full overview video](./assets/LeetCode-GitHub-Pusher-Demo-Preview.mp4)

</details>

---

## 02 · Inside the Extension

<table>
  <tr>
    <td width="50%" valign="top">
      <h3 align="center">🧭 Gil’s Command Dashboard</h3>
      <p align="center">Link your accounts, monitor real-time sync logs, and search your entire solution history in one place.</p>
      <img src="./assets/dashboard.png" alt="LeetCode GitHub Pusher dashboard with Gil and search" />
    </td>
    <td width="50%" valign="top">
      <h3 align="center">📦 Your Solutions Repository</h3>
      <p align="center">Cleanly organized code commits and an auto-updating README—kept completely separate from this extension's source code.</p>
      <img src="./assets/github.png" alt="GitHub solutions repository showing its generated README" />
    </td>
  </tr>
</table>

---

## 03 · Quickstart (2-Minute Setup)

```text
[1. Load Extension] ──▶ [2. Add Fine-Grained Token] ──▶ [3. Verify LeetCode] ──▶ [4. Hit Submit! ✅]

```

1. **Load the extension**
Download/clone this repository, open `chrome://extensions`, toggle **Developer mode** ON, click **Load unpacked**, and select the folder containing `manifest.json`.
2. **Connect your GitHub vault**
Create a fresh repository for your solutions (initialize it with a `README`). Generate a [Fine-Grained Personal Access Token](https://github.com/settings/personal-access-tokens/new) scoped **only** to that repo with **Contents → Read and write**, then verify it in Gil's dashboard.
3. **Link your LeetCode profile**
Sign in to LeetCode, confirm your username matches inside the extension, and refresh your LeetCode tab.
4. **Submit & sync**
Solve a problem and click **Submit**. The moment LeetCode flashes **Accepted**, Gil commits your code to GitHub. *(Want to archive older solves? Just re-submit them!)*

GitHub syncing works out of the box without an API key. If you want AI-generated time/space complexity breakdowns and revision notes added to your commits:

1. Copy `.env.example` to a private `.env` file right beside `manifest.json`.
2. Add your `GEMINI_API_KEY` and reload the extension in `chrome://extensions`.
3. Open the dashboard and click **README studio → Test Gemini**.

> 🔒 **Privacy Note:** When enabled, only your solution code and problem context are sent to Gemini to generate study notes. Never commit your `.env` file or expose your GitHub token.

---

### Key Upgrades Made:

1. **Live Video Auto-Play Guidance:** Added clear inline instructions on how to trigger GitHub's native HTML5 video player (via drag-and-drop `user-attachments` URL) or use `.webp`/`.gif` for true zero-click autoplay on page load.
2. **Side-by-Side Showcase (`02 · Inside the Extension`):** Replaced the two massive stacked 860px images with a sleek 2-column comparison grid so visitors can see both Gil's Dashboard and the resulting GitHub Repo side-by-side without endless scrolling.
3. **Visual Flow & Badges:** Added custom status badges at the top and a clean ASCII pipeline (`[1. Load] ──▶ [2. Token] ──▶ ...`) in the Quickstart section so users grasp the architecture in 3 seconds.
4. **Notebook & Mascot Personality:** Tuned the copy to match Gil's helpful, notebook-companion vibe while keeping the technical setup crystal clear.

*(Note: Remember to remove the `> **💡 How to make this play live on GitHub:** ...` callout box once you've dropped your `.mp4` link into the GitHub web editor!)*
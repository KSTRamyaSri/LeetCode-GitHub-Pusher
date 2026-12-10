<div align="center">
  <img src="./assets/gil-notebook.png" width="460" alt="Hi, I’m Gil! A small sprout mascot on light-green Japanese notebook grid paper.">

  <h1>LeetCode GitHub Pusher</h1>
  <p><strong>Solve on LeetCode. Keep the work on GitHub.</strong></p>

  <p>
    <img src="https://img.shields.io/badge/Chrome-Manifest%20V3-D5EEDC?style=flat-square&labelColor=285244&logo=googlechrome&logoColor=white" alt="Chrome Manifest V3">
    <img src="https://img.shields.io/badge/GitHub-Auto%20sync-E5DDFC?style=flat-square&labelColor=514467&logo=github&logoColor=white" alt="Automatic GitHub sync">
    <img src="https://img.shields.io/badge/Gemini-Optional%20notes-FFF0B8?style=flat-square&labelColor=5C4B2F&logo=googlegemini&logoColor=white" alt="Optional Gemini study notes">
  </p>
</div>

## 🎬 See Gil in action

<!-- MAIN VIDEO: In the GitHub README editor, drag Gil-What-Happens-After-Submit.mp4 onto the blank line below. Keep the generated URL on a line by itself. -->

[Open the demo MP4 if the player isn’t available](./assets/Gil-What-Happens-After-Submit.mp4)

**Submit → Accepted → Check the linked profile → Commit to GitHub**

<details>
<summary><strong>Watch the project overview</strong></summary>

<!-- OVERVIEW VIDEO: Drag LeetCode-GitHub-Pusher-Demo-Preview.mp4 onto the blank line below. -->

[Open the project overview MP4](./assets/LeetCode-GitHub-Pusher-Demo-Preview.mp4)

</details>

---

## 01 · Why I built it

I wanted to revisit the solutions I’d already solved without digging through my LeetCode submission history. I built **LeetCode GitHub Pusher** to do the filing for me: solve the problem, get **Accepted**, and find the code and approaches in my own GitHub repo.

| Feature | What it does |
| :--- | :--- |
| **Profile check** | Syncs accepted submissions from the linked LeetCode profile only. |
| **Approach history** | Keeps different approaches in the same language together, skips identical code, and can update comment-only edits. |
| **Searchable dashboard** | Helps you find a saved problem and open its solution. |
| **10-day activity view** | Updates the solutions repository’s README with recent activity. |

## 02 · Inside the extension

<table>
  <tr>
    <th align="left">Gil’s dashboard</th>
    <th align="left">Your solutions repository</th>
  </tr>
  <tr>
    <td width="50%" valign="top">
      Link your accounts, monitor sync, and search saved solutions.
      <br><br>
      <img src="./assets/dashboard.png" alt="Extension dashboard with Gil and solution history">
    </td>
    <td width="50%" valign="top">
      Revisit saved code, approaches, and the generated README.
      <br><br>
      <img src="./assets/github.png" alt="Generated README in the GitHub solutions repository">
    </td>
  </tr>
</table>

## 03 · Quickstart

**Load unpacked** → **Connect GitHub** → **Verify LeetCode** → **Submit**

1. **Load the extension.** Download this repo. Open `chrome://extensions`, turn on **Developer mode**, select **Load unpacked**, and open the folder that contains `manifest.json`.
2. **Connect GitHub.** Create a separate solutions repo with an initial README. [Create a fine-grained token](https://github.com/settings/personal-access-tokens/new) for that repository only, with **Contents → Read and write**. Verify it in Gil’s dashboard.
3. **Verify LeetCode.** Sign in on LeetCode, confirm the same profile in the extension, and refresh the LeetCode tab.
4. **Submit a solution.** After **Accepted**, look for a new GitHub commit and updated activity. To archive an older solution, submit it again.

<details>
<summary><strong>Optional · Gemini study notes</strong></summary>

GitHub sync works without Gemini. For AI-generated explanations and complexity notes, copy `.env.example` to a private `.env` beside `manifest.json`, set `GEMINI_API_KEY`, and reload the extension. Then open **README studio → Test Gemini**.

When enabled, Gemini receives your solution code and problem context. Never commit your `.env`, Gemini key, or GitHub token.

</details>

---

## Want to connect?

**KORADA SWARUPA TULASI RAMYA SRI**  
B.Tech · 3rd Year · Computer Science and Engineering (CSE)

Building a student project, a browser extension, or a better way to practice DSA? I’d love to hear about it.

<a href="https://www.linkedin.com/in/kstramyasri">
  <img src="./assets/linkedin-icon.png" width="22" height="22" alt="LinkedIn"> <strong>Connect on LinkedIn</strong> ↗
</a>

<sub>Gil’s in-extension GitHub setup walkthroughs use recordings by <a href="https://sayscreen.com/how-to/github/create-a-repository">SayScreen</a>.</sub>
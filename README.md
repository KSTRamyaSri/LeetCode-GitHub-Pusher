<p align="center">
  <img src="./assets/gil-notebook.png" width="480" alt="Hi, I’m Gil! Gil on a light-green Japanese notebook grid.">
</p>

<h1 align="center">LeetCode GitHub Pusher</h1>

<!-- VIDEO PLAYER: Drop Gil-What-Happens-After-Submit.mp4 on the blank line immediately below. Keep GitHub’s generated URL on its own line. -->

[Open the demo MP4 if the player isn’t available](./assets/Gil-What-Happens-After-Submit.mp4)

---

## 01 · The project

**Solve on LeetCode. Keep the work on GitHub.**

I built this Chrome extension to turn my accepted LeetCode submissions into a solution archive I can actually revisit. Gil guides the setup, and the extension takes care of the commit.

| Feature | What it does |
| :--- | :--- |
| **Profile check** | Pushes only accepted submissions from the linked LeetCode profile. |
| **Solution archive** | Keeps different approaches in the same language together and skips identical code. |
| **Searchable dashboard** | Helps you find past problems and open the saved code. |
| **Recent activity** | Updates the solutions repository’s README with the last 10 days of activity. |

<details>
<summary><strong>Watch the project overview</strong></summary>

<!-- OVERVIEW PLAYER: Drop LeetCode-GitHub-Pusher-Demo-Preview.mp4 on the blank line immediately below. -->

[Open the overview MP4](./assets/LeetCode-GitHub-Pusher-Demo-Preview.mp4)

</details>

## 02 · What you’ll see

### Gil’s dashboard

Link your accounts, check sync activity, and search your solution history.

<img src="./assets/dashboard.png" width="860" alt="LeetCode GitHub Pusher dashboard with Gil and search">

### Your solutions repository

The extension commits the code and updates the README in **your solutions repo**, separate from this source repository.

<img src="./assets/github.png" width="860" alt="GitHub solutions repository showing its generated README">

## 03 · Try it locally

1. **Load the extension.** Download this repository. Open `chrome://extensions`, enable **Developer mode**, choose **Load unpacked**, and select the folder containing `manifest.json`.
2. **Connect GitHub.** Create a separate solutions repository with an initial README. [Create a fine-grained token](https://github.com/settings/personal-access-tokens/new) for that repo only, with **Contents → Read and write**. Verify it in the extension dashboard.
3. **Link LeetCode.** Sign in on LeetCode and confirm the same profile in the extension. Refresh the LeetCode tab.
4. **Submit a solution.** Once LeetCode says **Accepted**, check the dashboard and the new GitHub commit. Previously solved problems can be archived by submitting them again.

<details>
<summary><strong>Optional · Gemini study notes</strong></summary>

GitHub sync works without Gemini. To enable explanations, copy `.env.example` to a private `.env` beside `manifest.json`, set `GEMINI_API_KEY`, and reload the extension. In the dashboard, use **README studio → Test Gemini**.

When enabled, Gemini receives the solution code and problem context to generate study notes. Never commit your `.env` or share your API key or GitHub token.

</details>

---

## Want to connect?

**KORADA SWARUPA TULASI RAMYA SRI**  
B.Tech, 3rd Year · Computer Science and Engineering (CSE)

I’d love to hear what you’re building or how you organize your own coding practice.

<a href="https://www.linkedin.com/in/kstramyasri">
  <img src="./assets/linkedin-icon.png" width="20" height="20" alt="LinkedIn"> <strong>Connect on LinkedIn</strong> ↗
</a>

<sub>In-extension GitHub setup walkthroughs by <a href="https://sayscreen.com/how-to/github/create-a-repository">SayScreen</a>.</sub>
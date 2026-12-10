<img src="./assets/gil-notebook.png" alt="Hi, I’m Gil! A small sprout mascot on light-green Japanese notebook grid paper." width="540">

# LeetCode GitHub Pusher

<!-- DROP_MAIN_VIDEO_HERE: In GitHub’s README editor, drag Gil-What-Happens-After-Submit.mp4 onto the blank line below. Leave the generated attachment URL on a line by itself. -->

[Watch the Submit-to-GitHub demo (MP4)](./assets/Gil-What-Happens-After-Submit.mp4)

<details>
<summary>Project overview video</summary>

<!-- DROP_OVERVIEW_VIDEO_HERE: Drag LeetCode-GitHub-Pusher-Demo-Preview.mp4 onto the blank line below. -->

[Watch the project overview (MP4)](./assets/LeetCode-GitHub-Pusher-Demo-Preview.mp4)

</details>

A Chrome extension that saves accepted LeetCode solutions to your own GitHub repository. It checks that the submission came from your linked LeetCode account before pushing. Same-language approaches can stay together, and the extension skips identical code.

## A look inside

**Gil’s dashboard** · Check sync activity and search your saved solutions.

<img src="./assets/dashboard.png" alt="The extension dashboard with Gil and searchable solution history" width="900">

**Your solutions README** · See the code archive and recent activity in the destination repository.

<img src="./assets/github.png" alt="Generated README in the GitHub solutions repository" width="900">

## Try it

1. **Install locally.** Download the repository. In `chrome://extensions`, turn on **Developer mode**, choose **Load unpacked**, and select the folder with `manifest.json`.
2. **Connect GitHub.** Create a separate solutions repository with an initial README. [Generate a fine-grained token](https://github.com/settings/personal-access-tokens/new) for that repository only, with **Contents → Read and write**, and verify it in the extension.
3. **Link LeetCode.** Sign in to LeetCode and confirm that same profile in the extension. Refresh the tab and submit a solution.
4. **Check the commit.** On **Accepted**, look in your solutions repository and dashboard. To archive a problem you solved before installing, submit it again.

<details>
<summary>Optional: Gemini study notes</summary>

GitHub syncing works without Gemini. To enable optional explanations, copy `.env.example` to a private `.env` beside `manifest.json`, set `GEMINI_API_KEY`, reload, and run **README studio → Test Gemini**. While enabled, the extension sends solution code and problem context to Gemini. Never commit your `.env` or tokens.

</details>

---

## Want to connect?

**KORADA SWARUPA TULASI RAMYA SRI**  
B.Tech, 3rd Year · Computer Science and Engineering (CSE)

I’d love to connect about browser extensions, DSA, and projects you’re building.

<a href="https://www.linkedin.com/in/kstramyasri"><img src="./assets/linkedin-icon.png" alt="" width="22" height="22"> Connect on LinkedIn ↗</a>

<sub>In-extension GitHub setup walkthroughs by <a href="https://sayscreen.com/how-to/github/create-a-repository">SayScreen</a>.</sub>

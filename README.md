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

</details>

<details>
<summary>Optional Gemini notes</summary>

GitHub sync works without an AI key. To enable optional code explanations, copy `.env.example` to a private `.env` beside `manifest.json`, set `GEMINI_API_KEY`, reload, and run **README studio → Test Gemini**. When enabled, the extension sends solution code and problem context to Gemini. Never commit or share your `.env` or tokens.

</details>

Built by [Korada Swarupa Tulasi Ramya Sri](https://github.com/KSTRamyaSri). In-extension GitHub walkthrough footage by [SayScreen](https://sayscreen.com/how-to/github/create-a-repository).

# WebMCPlet launch film for LinkedIn

**Decision for review.** Give a newcomer one question to follow: “Which skill can test my web app?” Show the answer in the search panel first. Then let a developer see the three browser calls that lead to the same skill instructions. Close on the two files a list maintainer can put on their own site.

This is a 56-second, sound-off, 4:5 film for a founder post. The earlier 12-second release clip remains the short technical reference. It gives each call roughly 2.6 seconds. This cut introduces the task before the API and leaves the selected entry visible for more than eight seconds. It uses the Composio showcase as a named, independent example. The three longer-form launch films have their own [production brief](2026-11-15_WebMCPlet-launch-videos.md).

## The cut

| Time | What the viewer sees | What the shot has to earn |
| --- | --- | --- |
| 0–5 s | “Which skill can test my web app?” | A visitor understands the task before encountering the product vocabulary. |
| 5–15 s | The captured search field fills with “Webapp Testing.” Its real result describes testing local web apps with Playwright. | Give the eye time to move from the field to the result and read the description. |
| 15–22 s | “What’s on this list?” The native call `list_sections({})` returns 11 sections. Highlight *Development & Code Tools*. | Introduce the browser as a second way to use this page. |
| 22–30 s | “Which entry matches?” Show `list_find({query: "Webapp Testing"})`, then the returned name. | A developer can read the argument. A newcomer sees the same title as in the panel. |
| 30–38 s | “Where are the instructions?” Show `list_get({id: result.id})` and the returned destination, abbreviated to `webapp-testing/SKILL.md`. | Carry the ID from the previous step. The outcome is a specific source file the viewer can open. |
| 38–49 s | “One list. Two ways in.” Follow the README to the generated index, then the hosted files to the two interfaces. | A maintainer can name what to deploy and who can use it. |
| 49–56 s | “Try it on your list.” Hold the repository address. | One action: open the project and try the importer on a familiar README. |

Use hard cuts between questions. Reveal the response under its call, then hold both. Keep the authentic Jumper MCP mark at the top right on every shot and both graphics. The working cut uses on-screen text throughout and can be viewed muted. A voice pass, if commissioned, should read the questions and explain the handoff from result ID to source file. Leave the code on screen for readers.

## Two graphics to post separately

| Export | LinkedIn use | Alt text |
| --- | --- | --- |
| **One list. Two ways in.** | Lead image for a maintainer post. The split at the bottom is the point of the diagram. | A maintainer imports an Awesome List README into list.json, then serves it beside webmcplet.js. Visitors search the panel and compatible browser agents query the same entries through WebMCP. |
| **How the browser found the skill.** | Follow-up for developers who ask what the browser actually called. | Three recorded Chromium calls browse the sections, find Webapp Testing and use its result ID to retrieve webapp-testing/SKILL.md. |

**Suggested post**

> I wanted a browser to answer a small question about a long Awesome List: which skill can test my web app? I tried WebMCPlet on an independent preview of Composio’s Awesome Claude Skills. The search panel found Webapp Testing. Three browser calls led to the same Playwright guide.
>
> If you maintain an Awesome List, you can give people and compatible browser agents access to the same index. The film shows the calls and the two files I put on the page. [Try WebMCPlet](https://github.com/JumperMCP/webmcplet).

## Shoot, review, publish

1. **Review the story on a phone.** Play the 56-second cut once at feed width with sound off. Ask a first-time viewer which skill was found and how to open its guide. Ask a developer what identifier crosses the last two calls and what goes on the static host. If a viewer misses an answer, adjust the relevant hold or crop and rerender that shot.
2. **Check the destination.** The repository CTA was reachable on November 30, 2026. The proposed Pages showcase returned HTTP 404. Keep the repository CTA until the [preview](https://jumpermcp.github.io/webmcplet/composio/) serves the panel and its result opens the pinned instructions. Run the [showcase check](https://github.com/JumperMCP/webmcplet/tree/96f4e1acf7dd2ae7d2f81875ce2f7da300ab1832/showcase/composio) against the public URL before promising a live demo in the post.
3. **Approve the final export.** Check the muted phone pass, first-frame hook, cropped search result, legible call arguments, link, logo and final hold. Use the project’s storyboard and final-review gates. For a narrated version, time captions to the approved voice take and rerun the existing caption-rate check. Deliver the 1080 × 1350 H.264 MP4 and the two 1080 × 1350 PNGs. For a later vertical or widescreen edition, reflow the cards and recapture the panel at the target size.
4. **Publish from the founder account after review.** Use the video and repository link for the launch post. Save the architecture graphic for maintainers and the call trace for technical follow-up. Treat a Composio community post or upstream PR as a separate outreach decision.

## Evidence and production files

The reference shoot used WebMCPlet v0.3.0 with Composio’s README at [be2a406](https://github.com/ComposioHQ/awesome-claude-skills/tree/be2a406907dbc61b73e6827ded415c96139d13a2). The preview indexed 86 README entries across 11 sections. Its coverage report recorded 78 unresolved README links. The three calls came from the Chromium 158 WebMCP test client. The opening question is editorial copy. The returned instructions link and the human panel result resolve to [the same source file](https://github.com/ComposioHQ/awesome-claude-skills/blob/be2a406907dbc61b73e6827ded415c96139d13a2/webapp-testing/SKILL.md).

The [composition and evidence assets](../launch-video/linkedin/) include the recorded tool trace and cropped browser screenshots. The query sequence uses captured input states and a result held for reading. The Jumper MCP logo comes from the [deployed brand asset](https://jumpermcp.dev/jumper01_256.png), SHA-256 `145d6c3edac09740ab3aa7620e58f150492497878d0e3e199f50da3e2d05cf7d`. The supplied GitHub asset path returned 404. Original 12-second reference MP4 SHA-256: `72762a4b83a3cef154498b6da5efe54d19952852f9e2e8403e689dd3e66ba2e5`.

From `launch-video/`, use the existing lockfile and the following entry point:

```sh
npm ci
npx remotion studio linkedin/index.jsx
npx remotion render linkedin/index.jsx LinkedInFilm out/webmcplet-linkedin.mp4
npx remotion still linkedin/index.jsx OneListTwoWays out/one-list-two-ways.png
npx remotion still linkedin/index.jsx BrowserTrace out/browser-trace.png
```

## Production references

| Resource | How it informs this cut |
| --- | --- |
| [Remotion with agents](https://www.remotion.dev/docs/agents) · [Codex plugin](https://www.remotion.dev/docs/agents/codex-plugin) · [agent skills](https://www.remotion.dev/docs/agents/skills) | Keep one composition in the existing project and preview timeline edits in Studio. The plugin guide describes the desktop workflow. Local composition work and exports in this web session used the installed project without a separate Remotion login. Create and render are the relevant workflows here. Captions apply if a voice track is added. |
| [Structured creative brief](https://aigovernancecourses.com/blogs/news/create-motion-graphics-chatgpt) · [Codex and Remotion walkthrough](https://buldrr.com/create-motion-graphic-videos-using-codex-remotion) · [programmatic editing](https://motionbox.io/blog/remotion-for-coding-agents) | Put audience, action and proof in writing first. Share the logo and layout across outputs. Review changes by shot and timecode so a pacing edit leaves the rest of the film intact. |
| [How to Use Remotion with ChatGPT](https://www.youtube.com/watch?v=9PwpJpJJ3IY) · [I Made a Product Ad with Codex + Remotion](https://www.youtube.com/watch?v=nMdXlbVvHFM) | Companion viewing for first-time editors and for adapting the approved story into another aspect ratio. |
| [Create motion graphics with AI](https://www.youtube.com/watch?v=5NRAOnKc3c8) · [Codex + Remotion full tutorial](https://www.youtube.com/watch?v=ZH5rS1KD3zw) | Companion viewing for prompt-based iteration and programmatic production. Video titles were verified from YouTube metadata. Timing and workflow decisions above come from the written references and the project’s own footage. |

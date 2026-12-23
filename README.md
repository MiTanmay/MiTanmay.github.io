# Tanmay Kagwade: portfolio website

Plain HTML, CSS and JavaScript. No build step: open `index.html` in a browser to see it.

```
portfolio/
  index.html        all text, projects and links
  style.css         look; adjustable settings are at the top
  beyond-content.js photos, piano and Suno tracks (edit this)
  beyond.js         draws that section (no need to edit)
  script.js         menu, image viewer, robot arm, gears, LiDAR (no need to edit)
  assets/
    fonts/          your handwriting font and the other typefaces
    images/
      profile/  handwriting/  projects/  certificates/  experience/
    documents/resume.pdf
    images/photography/   wildlife/  birds/  nature/  architecture/  travel/
    audio/                piano/  suno-ai/
    videos/piano/
```

## Finishing the site

Unfinished parts (missing text, placeholder photos, empty links, the dummy resume) are hidden for visitors. To see them, delete `class="launch"` from the second line of `index.html`. As you finish each one, delete `draft` and `todo` from its `class`. Put `class="launch"` back before uploading if anything is still unfinished.

Search `index.html` for these two words and work through what you find:

- `todo` marks missing text. Write the text, then delete `class="todo"` to remove the dashed box.
- `ADD-` marks missing links (project repositories and demo videos). Put the real address in and the link starts working.

If you have nothing to put in a section yet, delete that block and its menu link instead of leaving it empty.

Then replace `assets/documents/resume.pdf` with your resume, keeping the name.

## Photographs

Every placeholder shows its own file name. Save your photo with that name, in the same folder, over the placeholder. Nothing else changes.

| Photo | Where | Good size |
|---|---|---|
| Portrait | `images/profile/tanmay-kagwade.jpg` | 800 x 1000 |
| Projects | `images/projects/` | 1200 x 900 |
| Events, talks, visits | `images/experience/` | 1200 x 900 |
| Awards and certificates | `images/certificates/` | 1200 x 900 |

- Other shapes work. Photos are cropped to fit on the page, never stretched, and shown whole when clicked.
- Keep each file under about 400 KB so the page stays fast.
- For a PNG, change `.jpg` to `.png` in both the `href` and `src` on that line.
- After replacing a photo, update its `alt` (what it shows) and `data-caption` in `index.html`.

## Handwritten introduction

The introduction is set in Kagwade Hand, your own handwriting font. To change the words, edit the text under `HANDWRITTEN INTRODUCTION` in `index.html`.

To use a scanned note instead:

1. Write it, scan or photograph it, and crop it. A PNG with a transparent background looks best.
2. Save it over `assets/images/handwriting/introduction.png`.
3. Reload. The page shows your scan in place of the text. For JPG or SVG, also change the file name in the `src`.
4. Put the words of the note in the image's `alt`, for people who can't see it.

Size and position are at the top of `style.css`: `--handwriting-width`, `--handwriting-align`, `--handwriting-space`.

To go back to the text, put the original blank `introduction.png` back.

## Projects

Each project is one `<article class="folder ...">` block.

- **Edit:** change the text, the `<li>` items under Technologies, and the two links.
- **Add a photo:** copy one `<a class="shot">` line in the gallery and change the file name (it appears twice), `alt` and `data-caption`. The first image is the large one.
- **Add a project:** copy a whole block. Choose a colour (`ink`, `yellow`, `blue`, `mint`) and a tab position (`--tab:0` to `--tab:3`).
- Images named `-01-overview` are illustrations, not your real builds. Swap them out as you get good photos.

## Beyond Engineering: photos, piano, Suno

The section currently shows only links to Instagram and YouTube. To put photos, recordings or tracks on the page itself, list them in `beyond-content.js`, one line each; examples are in the file. Empty lists show nothing.

- **Photo:** upload it to a folder in `assets/images/photography/`, then add a line under `photos` such as
  `{ file: 'birds/kingfisher-01.jpg', caption: '...', species: '...', camera: '...' },`
  Only `file` is needed. The folder sets the category, and empty categories stay hidden. Any shape works and nothing is cropped.
- **Piano:** upload an `.mp3` to `assets/audio/piano/` or an `.mp4` to `assets/videos/piano/`, then add a line under `piano`.
- **Suno:** add a line under `suno` with a YouTube code, or an `.mp3` in `assets/audio/suno-ai/`, plus a Suno link if you like.
- **Replace** by uploading a file with the same name. **Reorder** by moving lines. **Remove** by deleting the line.
- Export photos about 2400 px on the long side. That is sharp full screen and keeps the page quick. GitHub refuses files over 100 MB (25 MB when uploading in the browser), so put long videos on YouTube.
- Photos can carry the GPS position where they were taken. Remove location data before uploading, above all for wildlife and for home.

## Publish on GitHub Pages

1. Sign in to GitHub and create a **public** repository. Name it `MiTanmay.github.io` to get the address `https://MiTanmay.github.io`. Any other name gives `https://MiTanmay.github.io/REPOSITORY-NAME/`.
2. Upload what is **inside** the `portfolio` folder, so that `index.html` is at the top level. Either use **Add file > Upload files** and drag everything in, or:

   ```
   cd portfolio
   git init
   git add .
   git commit -m "Portfolio website"
   git branch -M main
   git remote add origin https://github.com/MiTanmay/YOUR-REPOSITORY.git
   git push -u origin main
   ```
3. In the repository open **Settings > Pages**. Under **Build and deployment** choose **Deploy from a branch**, then `main` and `/ (root)`, and save.
4. Wait a minute or two and refresh that page for your address.

To update later, upload the changed files again, or run `git add . && git commit -m "Update" && git push`.

Browsers can keep an old copy for about 10 minutes. If a change does not show, press Ctrl + Shift + R. After changing a `.css` or `.js` file, also raise the `?v=` numbers in `index.html`.

File names are case-sensitive on GitHub: `Photo.JPG` and `photo.jpg` are different files.

## Fonts

Kagwade Hand is yours. Jersey 10, Space Mono and Schibsted Grotesk are free under the SIL Open Font License (`assets/fonts/OFL-licenses.txt`).

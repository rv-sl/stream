# RVX Universal Player

A JSON-driven universal video landing page designed for GitHub Pages. One reusable player page loads any title by a unique ID.

## Quick start

1. Upload the contents of this repository to a GitHub repository.
2. Enable **Settings → Pages → Deploy from a branch**, select `main` and `/ (root)`.
3. Edit `data/ramayana-2026.json` and replace the sample iframe URL with your own embeddable player URL.
4. Open:

   `https://YOUR-USERNAME.github.io/YOUR-REPO/?id=ramayana-2026`

Each new movie/show gets a new JSON file, for example `data/movie-two.json`, and a matching URL `?id=movie-two`.

## Repository structure

```text
.
├── index.html          # Universal player page
├── style.css           # Responsive design and theme
├── player.js           # Loads JSON and builds the player UI
├── data/
│   └── ramayana-2026.json
└── README.md
```

## JSON configuration

The sample JSON is fully commented by this reference table (JSON itself does not support comments):

| Key | Purpose |
|---|---|
| `id` | Unique content ID; use lowercase letters, numbers and hyphens |
| `brand`, `footer` | Header and footer branding |
| `type`, `title`, `year`, `runtime`, `rating`, `quality` | Main movie/show metadata |
| `description`, `shortDescription`, `story` | Text sections |
| `images.cover` | Main background/cover art |
| `images.poster` | Hero poster |
| `images.ambient` | Image used for blurred ambient color background |
| `sources[]` | Video sources; first source is loaded by default |
| `sources[].type` | `iframe` or direct `video` |
| `sources[].url` | Embed URL or direct video URL |
| `details{}` | Any key/value details to show in the sidebar |
| `cast[]` | Strings or objects with `name` and `role` |
| `theme{}` | CSS color customization |
| `ambient{}` | Ambient background on/off and opacity |
| `page{}` | Hide story/details sections |

### Example source

```json
"sources": [
  {
    "label": "MAIN PLAYER",
    "type": "iframe",
    "url": "https://player.example.com/embed/VIDEO_ID",
    "quality": "1080P"
  }
]
```

For a direct MP4/WebM file, use `"type": "video"` and provide its URL. For iframe providers, use the provider's **embed URL**, not its normal watch-page URL. The provider must permit embedding.

## Use JSON hosted elsewhere

You can load an absolute JSON URL with:

`https://YOUR-USERNAME.github.io/YOUR-REPO/?config=https%3A%2F%2Fraw.githubusercontent.com%2FUSER%2FREPO%2Fmain%2Fdata%2Fmovie.json`

The JSON host must allow cross-origin requests (CORS). GitHub Pages on the same origin is simplest.

## Ambient background notes

The ambient background is generated from `images.ambient` (or falls back to `images.cover`). The player area uses a blurred cover image behind the iframe. Browsers do not let a normal webpage sample pixels from a cross-origin iframe, so this implementation does not pretend to extract live video colors. For true frame-reactive ambient colors, the video must be same-origin or expose a supported API/canvas stream.

## Important

- GitHub Pages hosts static files. It does not hide source JSON or protect video URLs.
- Do not put private tokens, passwords, API keys or restricted links in these JSON files.
- Only use video sources you have permission to distribute/embed.
- The player cannot bypass provider embedding restrictions or DRM.

# LocalSub AI — GitHub Update Center

Official source and public download channel for LocalSub AI.

- Website source: `site/`
- GitHub Pages deployment: `.github/workflows/pages.yml`
- Windows build and release: `.github/workflows/windows-build.yml`
- Vietnamese guide: `docs/UPDATE_GUIDE_VI.md`

## Website

Both deployment layouts are supported: the root `index.html` is a GitHub Pages entry page for branch/root publishing and loads assets from `site/`; `.github/workflows/pages.yml` can also publish the contents of `site/` directly when Pages source is GitHub Actions. The page is expected at:

`https://khanzyoxxreal.github.io/Local-AI-subtitle/`

The website source files are in `site/`. The repository-root `index.html` points to those same files so GitHub Pages will also work when its source is configured as `main` / `/ (root)`. The page reads the public GitHub Releases API. Publish both `LocalSubAI-Setup-X.Y.Z.exe` and `LocalSubAI-X.Y.Z.lsupdate` as Release assets. No website token is needed.

## Automated Windows build

Upload the supplied source archive to the repository root using the exact name `LocalSubAI-source.zip`. The workflow also accepts extracted source at the repository root. A push to `main` builds the installer and update package and stores them as a 14-day Actions artifact.

The Windows workflow currently sets the application version to `beta0.1.0` in the source archive and app package. After a successful build on `main`, it creates or updates the prerelease `vbeta0.1.0` and attaches the EXE, LSUPDATE and `SHA256SUMS.txt`. The source archive is updated in the repository so future builds use the same app version.

## App update settings

In LocalSub AI → **Updates**, set **Optional GitHub fallback** to `Khanzyoxxreal/Local-AI-subtitle` and enable **Check for updates automatically at startup**. Automatic checking happens at app startup, not as a live push notification while the app is already open.

Never commit API keys, `.env` files, passwords or private certificates. SHA-256 checks detect corruption but are not a publisher digital signature.
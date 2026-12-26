# LocalSub AI — Downloads

Download LocalSub AI from the official Update Center:

**https://khanzyoxxreal.github.io/Local-AI-subtitle/**

This public repository hosts Windows release binaries. Version details, release notes, compatibility information and update history are published on the website.

## Source ZIP format

To build a new version, put **exactly one** source archive in `.github/build/` and name it:

`LocalSubAI-<version>.zip`

Examples:
- `LocalSubAI-beta0.1.0.zip`
- `LocalSubAI-alpha0.2.0.zip`
- `LocalSubAI-1.0.0.zip`
- `LocalSubAI-1.1.0-rc.1.zip`

The version in the filename must exactly match `__version__` in `localsub/__init__.py` inside the ZIP. The archive must contain one project folder with `localsub/__init__.py` and `packaging/build_installer.py`. The workflow rejects other ZIP names, version mismatches, or more than one ZIP.

## Release outputs

- Windows installer: `LocalSubAI-Setup-<version>.exe`
- In-app update package: `LocalSubAI-<version>.lsupdate`
- SHA-256 checksums: `SHA256SUMS.txt`

The app reads update information from the website manifest and downloads the binary package from this repository.

Note: this repository is Public. Files under `.github/build/` are out of the normal root listing but are still publicly accessible by direct URL; a Public GitHub repository cannot make those files secret.
(() => {
  const config = window.LOCALSUB_UPDATE_CONFIG || {};
  const feedUrl = config.feedUrl || "./updates/latest.json";
  const $ = (id) => document.getElementById(id);
  let latest = null;
  let toastTimer;

  function parseVersion(input) {
    let value = String(input || "").trim().toLowerCase().replace(/^v/, "");
    let channel = "stable";
    let preNumber = 0;
    for (const name of ["alpha", "beta", "rc"]) {
      if (value.startsWith(name)) {
        channel = name;
        value = value.slice(name.length);
        break;
      }
    }
    const suffixParts = value.split("-", 2);
    const buildParts = suffixParts[0].split("+", 2);
    const numbers = buildParts[0].split(".");
    if (numbers.length !== 3 || numbers.some((part) => !/^\d{1,4}$/.test(part))) return null;
    if (suffixParts.length > 1) {
      const suffix = suffixParts[1].toLowerCase();
      const found = suffix.match(/^(alpha|beta|rc)(?:[.-]?(\d+))?$/);
      if (!found || channel !== "stable") return null;
      channel = found[1];
      preNumber = Number(found[2] || 0);
    }
    const rank = {alpha: 0, beta: 1, rc: 2, stable: 3}[channel];
    return [...numbers.map(Number), rank, preNumber];
  }

  function compareVersions(leftText, rightText) {
    const left = parseVersion(leftText);
    const legacy = String(rightText || "").trim().toLowerCase().replace(/^v/, "");
    const right = legacy === "3.5.0" ? [0, 0, 0, 0, 0] : parseVersion(rightText);
    if (!left || !right) return null;
    for (let i = 0; i < left.length; i++) {
      if (left[i] !== right[i]) return left[i] > right[i] ? 1 : -1;
    }
    return 0;
  }

  const date = (value) => value
    ? new Intl.DateTimeFormat("en-US", {dateStyle: "medium"}).format(new Date(value))
    : "—";
  const size = (bytes) => {
    const n = Number(bytes || 0);
    if (n >= 1073741824) return (n / 1073741824).toFixed(2) + " GB";
    if (n >= 1048576) return (n / 1048576).toFixed(2) + " MB";
    if (n >= 1024) return (n / 1024).toFixed(1) + " KB";
    return n + " B";
  };
  const toast = (message) => {
    $("toast").textContent = message;
    $("toast").classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $("toast").classList.remove("show"), 2400);
  };

  function setDownload(id, asset) {
    const link = $(id);
    const url = asset && String(asset.url || "");
    if (!url || !url.startsWith("https://github.com/")) {
      link.removeAttribute("href");
      link.style.opacity = ".4";
      return;
    }
    link.href = url;
    link.style.opacity = "1";
  }

  function compareWithInstalled(version) {
    const relation = compareVersions(version, $("current").value.trim());
    $("newest").textContent = version || "No release yet";
    $("status").textContent = relation === null ? "Enter a supported version" :
      relation > 0 ? "Update available" : relation === 0 ? "Up to date" : "Installed version is newer";
    $("status").style.color = relation > 0 ? "#ffd08a" : relation === 0 ? "#70dfbd" : "";
    $("callTitle").textContent = relation > 0 ? "A newer version is available" :
      relation === 0 ? "You are using the latest version" : "Your installed version is newer";
    $("callText").textContent = relation > 0
      ? "Use Download and install in the app, or download the .lsupdate package below."
      : relation === 0 ? "Your installed version matches the latest website release."
      : "The website currently lists an older version than the one entered.";
  }

  function renderHistory(feed) {
    const container = $("history");
    container.replaceChildren();
    const items = [feed.latest, ...(Array.isArray(feed.history) ? feed.history : [])].filter(Boolean).slice(0, 20);
    if (!items.length) {
      container.textContent = "No release history has been published yet.";
      return;
    }
    for (const item of items) {
      const row = document.createElement("div");
      row.className = "history-row";
      const version = document.createElement("b");
      version.textContent = item.version || "Unknown version";
      const title = document.createElement("span");
      title.textContent = item.title || (String(item.channel || "stable").toUpperCase() + " release");
      const published = document.createElement("small");
      published.textContent = date(item.published_at);
      row.append(version, title, published);
      const asset = item.assets && item.assets.update;
      if (asset && String(asset.url || "").startsWith("https://github.com/")) {
        const link = document.createElement("a");
        link.href = asset.url;
        link.target = "_blank";
        link.rel = "noopener";
        link.textContent = "Download";
        row.append(link);
      }
      container.append(row);
    }
  }

  function render(feed) {
    if (!feed || feed.schema !== 1 || !feed.latest) throw new Error("The Update Center manifest is invalid.");
    const item = feed.latest;
    if (!parseVersion(item.version)) throw new Error("The website contains an unsupported version label.");
    const assets = item.assets || {};
    const installer = assets.installer || null;
    const update = assets.update || null;
    latest = item;

    $("loading").hidden = true;
    $("empty").hidden = true;
    $("error").hidden = true;
    $("release").hidden = false;
    $("badge").textContent = String(item.channel || "stable").toUpperCase() + " RELEASE";
    $("version").textContent = item.version;
    $("latestStat").textContent = item.version;
    $("stateStat").textContent = String(item.channel || "stable").toUpperCase() + " channel";
    $("dateStat").textContent = date(item.published_at);
    $("published").textContent = "Published " + date(item.published_at);
    $("notes").textContent = (item.notes || "No release notes provided.").trim();
    $("assetStat").textContent = Number(!!installer) + " / " + Number(!!update);
    $("exeCard").hidden = !installer;
    $("updCard").hidden = !update;
    $("missing").hidden = !!(installer && update);

    if (installer) {
      $("exeName").textContent = installer.name || "Windows installer";
      $("exeSize").textContent = "Windows x64 · " + size(installer.size);
      setDownload("exeDownload", installer);
    }
    if (update) {
      $("updName").textContent = update.name || "Update package";
      $("updSize").textContent = "Update package · " + size(update.size);
      $("digest").textContent = update.sha256 || "No SHA-256 digest provided.";
      setDownload("updDownload", update);
    } else {
      $("digest").textContent = "This release does not include an .lsupdate package.";
    }

    compareWithInstalled(item.version);
    const relation = compareVersions(item.version, $("current").value.trim());
    $("callout").style.borderColor = relation > 0 ? "#70dfbd55" : "#ffffff25";
    $("releasePage").hidden = true;
    $("createRelease").hidden = true;
    renderHistory(feed);
  }

  async function check() {
    const button = $("refresh");
    button.disabled = true;
    $("loading").hidden = false;
    $("release").hidden = true;
    $("error").hidden = true;
    $("empty").hidden = true;
    try {
      const response = await fetch(feedUrl, {cache: "no-store", headers: {Accept: "application/json"}});
      if (!response.ok) throw new Error("Update Center returned HTTP " + response.status + ".");
      render(await response.json());
    } catch (error) {
      $("loading").hidden = true;
      $("error").hidden = false;
      $("error").textContent = error.message || "Could not load website update details.";
      $("badge").textContent = "UPDATE FEED ERROR";
    } finally {
      $("checked").textContent = "Last checked at " + new Date().toLocaleTimeString("en-US");
      button.disabled = false;
    }
  }

  $("refresh").addEventListener("click", check);
  $("apply").addEventListener("click", () => latest ? compareWithInstalled(latest.version) : toast("No release information is available."));
  $("current").addEventListener("keydown", (event) => {
    if (event.key === "Enter") $("apply").click();
  });
  $("repoLink").href = "#download";
  $("repoLink").textContent = "Downloads ↓";
  $("allReleases").href = "#download";
  $("allReleases").textContent = "Download latest ↗";
  $("copyDigest").addEventListener("click", () => navigator.clipboard.writeText($("digest").textContent)
    .then(() => toast("SHA-256 copied."))
    .catch(() => toast("Could not copy to clipboard.")));
  $("copyRepo").hidden = true;
  $("year").textContent = new Date().getFullYear();
  check();
})();
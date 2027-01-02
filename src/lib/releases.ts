const repo = "https://github.com/Milbo-LLC/chimebar";
const options = () => ({
  next: { revalidate: 21600 },
  signal: AbortSignal.timeout(3500),
});

// Keep the last verified links available during upstream outages or rate limits.
const macRelease = (version: string, date: string) => ({
  name: "Chimebar",
  title: "Chimebar " + version + " for Mac",
  date,
  url: repo + "/releases/tag/v" + version,
  download:
    repo + "/releases/download/v" + version + "/Chimebar-" + version + ".dmg",
});
export async function getChimebar() {
  const fallback = macRelease("1.2.0", "2027-01-02");
  try {
    const response = await fetch(
      "https://api.github.com/repos/Milbo-LLC/chimebar/releases/latest",
      options(),
    );
    if (!response.ok) return fallback;
    const { tag_name, published_at, assets } = await response.json();
    if (!/^v\d+\.\d+\.\d+$/.test(tag_name)) return fallback;
    const release = macRelease(
      tag_name.slice(1),
      new Date(published_at).toISOString().slice(0, 10),
    );
    return assets.some(
      (asset: { browser_download_url: string }) =>
        asset.browser_download_url === release.download,
    )
      ? release
      : fallback;
  } catch {
    return fallback;
  }
}

export async function getMoola() {
  const fallback = {
    name: "Moola",
    title: "Moola in ChatGPT and on iOS",
    date: "2026-11-07",
    url: "https://blog.moola.so/changelog/2026-11-07-more-control-clearer-picture",
  };
  try {
    const response = await fetch(
      "https://blog.moola.so/changelog/feed.xml",
      options(),
    );
    if (!response.ok) return fallback;
    const item =
      (await response.text()).match(/<item>([\s\S]*?)<\/item>/)?.[1] ?? "";
    const title = item
      .match(/<title>([^<]+)<\/title>/)?.[1]
      ?.trim()
      .replaceAll("&amp;", "&")
      .replaceAll("&#x27;", "’");
    const url = item.match(
      /<link>(https:\/\/blog\.moola\.so\/changelog\/[a-z0-9-]+)<\/link>/,
    )?.[1];
    const published = item.match(/<pubDate>([^<]+)<\/pubDate>/)?.[1];
    if (!title || !url || !published || title.length > 110) return fallback;
    return {
      name: "Moola",
      title,
      url,
      date: new Date(published).toISOString().slice(0, 10),
    };
  } catch {
    return fallback;
  }
}

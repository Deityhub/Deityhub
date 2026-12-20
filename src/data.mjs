const API = "https://api.github.com";
const UA = "deityhub-profile-api";

export async function api(path, token) {
  const res = await fetch(API + path, {
    headers: {
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": UA,
      ...(token ? { Authorization: "Bearer " + token } : {})
    }
  });
  if (!res.ok) throw new Error(`GET ${path} -> ${res.status}`);
  return res.json();
}

export async function gql(query, variables, token) {
  const res = await fetch(API + "/graphql", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/vnd.github+json",
      "User-Agent": UA,
      ...(token ? { Authorization: "Bearer " + token } : {})
    },
    body: JSON.stringify({ query, variables })
  });
  if (!res.ok) return null;
  const json = await res.json();
  return json.errors ? null : json.data;
}

const CONTRIB_QUERY = "query($from: DateTime!, $to: DateTime!) { viewer { contributionsCollection(from: $from, to: $to) { contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } } } } }";

export async function fetchCore(username, token) {
  const user = await api(`/users/${username}`, token);
  const repos = [];
  for (let page = 1; page <= 10; page++) {
    const batch = await api(`/users/${username}/repos?per_page=100&page=${page}&type=owner`, token);
    repos.push(...batch);
    if (batch.length < 100) break;
  }
  return { user, repos };
}

export async function fetchLangTotals(repos, token) {
  const langTotals = {};
  await Promise.all(repos.map(async (repo) => {
    try {
      const langs = await api(`/repos/${repo.full_name}/languages`, token);
      for (const [name, bytes] of Object.entries(langs)) langTotals[name] = (langTotals[name] ?? 0) + bytes;
    } catch {}
  }));
  return langTotals;
}

export async function fetchContribRange(token, fromISO, toISO) {
  const days = new Map();
  let total = 0;
  let from = new Date(fromISO);
  const to = new Date(toISO);
  const span = 364 * 86400000;
  while (from.getTime() < to.getTime()) {
    const end = new Date(Math.min(from.getTime() + span, to.getTime()));
    const data = await gql(CONTRIB_QUERY, { from: from.toISOString(), to: end.toISOString() }, token);
    const cal = data?.viewer?.contributionsCollection?.contributionCalendar;
    if (!cal) break;
    total += cal.totalContributions ?? 0;
    for (const week of cal.weeks ?? []) {
      for (const day of week.contributionDays ?? []) days.set(day.date, day.contributionCount);
    }
    from = new Date(end.getTime() + 86400000);
  }
  return {
    total,
    days: [...days].map(([date, contributionCount]) => ({ date, contributionCount })).sort((a, b) => a.date.localeCompare(b.date))
  };
}

export async function fetchAchievementList(username) {
  try {
    const res = await fetch(`https://github.com/${username}`, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
        Accept: "text/html"
      }
    });
    if (!res.ok) return [];
    const html = await res.text();
    const found = [];
    const seen = new Set();
    const re = /<img[^>]*src="([^"]+)"[^>]*alt="Achievement:\s*([^"]+)"[^>]*\/?>(?:<span[^>]*>([^<]*)<\/span>)?<\/a>/g;
    let m;
    while ((m = re.exec(html)) !== null) {
      if (seen.has(m[1])) continue;
      seen.add(m[1]);
      const label = m[3] ? m[3].trim() : "";
      const countMatch = label.match(/^x(\d+)$/i);
      found.push({ name: m[2].trim(), src: m[1], count: countMatch ? Number(countMatch[1]) : null });
    }
    return found;
  } catch {
    return [];
  }
}

export async function inlineImage(url) {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const type = res.headers.get("content-type") ?? "image/png";
    const buf = new Uint8Array(await res.arrayBuffer());
    let binary = "";
    for (let i = 0; i < buf.length; i += 8192) binary += String.fromCharCode(...buf.subarray(i, i + 8192));
    return `data:${type};base64,${btoa(binary)}`;
  } catch {
    return null;
  }
}

export function computeStreak(days) {
  const counts = new Map(days.map((d) => [d.date, d.contributionCount]));
  const key = (dt) => dt.toISOString().slice(0, 10);
  const active = (ds) => (counts.get(ds) ?? 0) > 0;
  let current = 0;
  const cursor = new Date();
  if (!active(key(cursor))) cursor.setUTCDate(cursor.getUTCDate() - 1);
  while (active(key(cursor))) {
    current++;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  let longest = 0;
  let run = 0;
  let prev = null;
  for (const d of days) {
    if (d.contributionCount > 0) {
      const dt = new Date(d.date + "T00:00:00Z");
      run = prev && dt.getTime() - prev.getTime() === 86400000 ? run + 1 : 1;
      prev = dt;
      if (run > longest) longest = run;
    } else {
      run = 0;
      prev = null;
    }
  }
  const yearAgo = Date.now() - 365 * 86400000;
  const lastYear = days.reduce((sum, d) => sum + (new Date(d.date + "T00:00:00Z").getTime() >= yearAgo ? d.contributionCount : 0), 0);
  return { current, longest, lastYear };
}
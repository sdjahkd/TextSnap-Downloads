const repo = 'sdjahkd/TextSnap-Downloads';
const endpoint = 'https://api.github.com/repos/' + repo + '/releases?per_page=20';
const byId = id => document.getElementById(id);
const status = byId('status');
const menu = byId('menu');
const links = byId('nav-links');

function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? '关闭导航' : '打开导航');
  links.classList.toggle('open', open);
}

menu.addEventListener('click', () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true'));
links.addEventListener('click', event => {
  if (event.target.closest('a')) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    toggleMenu(false);
    menu.focus();
  }
});

const sections = [...links.querySelectorAll('a')].map(link => ({
  link,
  section: document.querySelector(link.hash)
}));

function markSection() {
  const visible = sections.filter(item => item.section.getBoundingClientRect().top < 145);
  const current = visible.sort((a, b) =>
    b.section.getBoundingClientRect().top - a.section.getBoundingClientRect().top
  )[0] || sections[0];
  for (const { link } of sections) {
    if (link === current.link) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}

let scheduled = false;
window.addEventListener('scroll', () => {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(() => { markSection(); scheduled = false; });
}, { passive: true });
markSection();

byId('copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(byId('digest').textContent);
    byId('copy').textContent = '已复制';
  } catch {
    status.textContent = '无法访问剪贴板，请手动复制校验值。';
  }
});

function githubLink(value, path) {
  try {
    const url = new URL(value);
    return url.origin === 'https://github.com' && url.pathname.startsWith('/' + repo + '/' + path + '/');
  } catch {
    return false;
  }
}

function selectRelease(releases) {
  return releases.filter(item => !item.draft && Number.isFinite(Date.parse(item.published_at)))
    .sort((a, b) => Date.parse(b.published_at) - Date.parse(a.published_at))
    .map(release => ({
      release,
      apk: release.assets?.find(asset => asset.state === 'uploaded' &&
        /arm64.*\.apk$/i.test(asset.name) && githubLink(asset.browser_download_url, 'releases/download'))
    }))
    .find(item => item.apk && githubLink(item.release.html_url, 'releases/tag'));
}

function renderRelease(release, apk, fallback) {
  const title = release.name || release.tag_name;
  document.querySelectorAll('[data-title]').forEach(node => { node.textContent = title; });
  document.querySelectorAll('[data-apk]').forEach(node => { node.href = apk.browser_download_url; });
  document.querySelectorAll('[data-release]').forEach(node => { node.href = release.html_url; });
  byId('version').textContent = release.tag_name.match(/\d+\.\d+\.\d+/)?.[0] || release.tag_name;
  byId('size').textContent = new Intl.NumberFormat('zh-CN').format(apk.size) + ' 字节';
  byId('filename').textContent = apk.name;
  byId('date').textContent = new Intl.DateTimeFormat('zh-CN', { dateStyle: 'medium', timeZone: 'Asia/Shanghai' }).format(new Date(release.published_at));
  const digest = /^sha256:([a-f\d]{64})$/i.exec(apk.digest || '')?.[1] ||
    (apk.browser_download_url === fallback?.apk.browser_download_url ? fallback.apk.digest : '');
  byId('digest').textContent = digest || '请在版本页面查看校验文件。';
  byId('copy').hidden = !digest;
  byId('copy').textContent = '复制';
  const sum = release.assets.find(asset => asset.name === 'SHA256SUMS.txt' &&
    githubLink(asset.browser_download_url, 'releases/download'));
  byId('sum-link').hidden = !sum;
  if (sum) byId('sum-link').href = sum.browser_download_url;
  if (release.body) {
    byId('current-notes').textContent = release.body.replace(/^(#{1,6} +).*\r?\n+/u, '').trim();
    byId('current-notes').hidden = false;
    if (release.tag_name !== 'v1.5.0-preview') byId('baseline-notes').hidden = true;
  }
}

async function json(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(6000) });
  if (!response.ok) throw new Error('HTTP ' + response.status);
  return response.json();
}

async function refreshRelease() {
  const [remote, local] = await Promise.allSettled([json(endpoint), json('release-fallback.json')]);
  if (remote.status === 'fulfilled') {
    const selected = selectRelease(remote.value);
    if (selected) {
      renderRelease(selected.release, selected.apk, local.value);
      status.textContent = '已与 GitHub Release 同步。';
      return;
    }
  }
  status.textContent = '暂时无法同步 GitHub，仍可下载最近核验的版本。';
}

refreshRelease();

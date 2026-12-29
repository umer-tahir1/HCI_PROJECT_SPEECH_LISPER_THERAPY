// Temporary: drives the web copy of the app (sample data) and takes pictures. Not for main.
import { mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { chromium } from 'playwright';

const URL = 'http://localhost:4173/';
const browser = await chromium.launch();

async function scene(name, fn, viewport = { width: 412, height: 915 }) {
  const dir = `shots/${name}`;
  mkdirSync(dir, { recursive: true });
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2, hasTouch: true });
  const page = await ctx.newPage();
  page.setDefaultTimeout(12000);
  page.on('pageerror', (e) => console.log(`[${name}] page error: ${e.message.slice(0, 300)}`));
  let n = 0;
  const h = {
    page,
    btn: (label) => page.getByRole('button', { name: label, exact: true }).filter({ visible: true }).last(),
    text: (t) => page.getByText(t, { exact: true }).filter({ visible: true }).last(),
    shot: async (label) => {
      const file = `${dir}/${String(n++).padStart(2, '0')}-${label}.jpg`;
      await page.screenshot({ path: file, type: 'jpeg', quality: 88 });
    },
    wait: (ms) => page.waitForTimeout(ms),
  };
  try {
    await page.goto(URL);
    await h.btn('Play').waitFor({ timeout: 30000 });
    await h.wait(1500);
    await fn(h);
    console.log(`[${name}] ok, ${n} pictures`);
  } catch (e) {
    console.log(`[${name}] FAILED: ${e.message.slice(0, 500)}`);
    await h.shot('failed').catch(() => {});
  }
  await ctx.close();
}

async function parent(h) {
  await h.btn('Grown-ups area').click();
  const q = h.page.getByText(/^\d × \d = \?$/).filter({ visible: true }).last();
  const [a, b] = (await q.innerText()).match(/\d/g).map(Number);
  await h.wait(500);
  await h.shot('gate');
  await h.page.getByLabel('Your answer').fill(String(a * b));
  await h.btn('Check the answer').click();
  await h.btn('Switch child or see all children').waitFor();
  await h.wait(1200);
}

async function playAs(h, name) {
  await parent(h);
  await h.btn('Switch child or see all children').click();
  await h.btn(`Play as ${name}`).click();
  await h.wait(500);
  await h.shot('children');
  await h.btn('Back').click();
  await h.btn('Switch child or see all children').waitFor();
  await h.btn('Back').click();
  await h.text(`Hi ${name}!`).waitFor();
  await h.wait(1200);
}

/** One picture each time the visible text changes, until the reward screen or the time limit. */
async function follow(h, seconds, max = 45) {
  let last = '';
  let count = 0;
  const end = Date.now() + seconds * 1000;
  while (Date.now() < end && count < max) {
    const key = await h.page.evaluate(() => document.body.innerText + location.pathname);
    if (key !== last) {
      last = key;
      await h.wait(120);
      await h.shot('step');
      count++;
    }
    if (h.page.url().includes('/reward')) break;
    await h.wait(150);
  }
}

const child = (name) => async (h) => {
  if (name !== 'Ali') await playAs(h, name);
  await h.shot('home');
  await h.btn('Level map').click();
  await h.wait(1200);
  await h.shot('levels');
  await h.btn('Back to home').click();
  await h.btn('My page and stickers').click();
  await h.wait(1200);
  await h.shot('me');
  await h.btn('Back to home').click();
  await h.btn('Play').click();
  await follow(h, 120);
  await h.wait(2500);
  await h.shot('reward');
};

await Promise.all([
  scene('ali', child('Ali')),
  scene('mia', child('Mia')),
  scene('calm', async (h) => {
    await h.btn('Play').click();
    await h.wait(3500);
    await h.shot('before');
    for (let i = 0; i < 4; i++) await h.page.touchscreen.tap(206, 400);
    await h.page.waitForURL(/calm/);
    for (let i = 0; i < 5; i++) {
      await h.wait(1300);
      await h.shot('calm');
    }
    await h.page.getByRole('button', { name: /ready/i }).filter({ visible: true }).last().click();
    await h.wait(700);
    await h.shot('back');
  }),
  scene('setup', async (h) => {
    await parent(h);
    await h.btn('All children').click();
    await h.btn('Add a child').click();
    await h.page.getByLabel('Child’s first name').filter({ visible: true }).last().fill('Hana');
    await h.wait(500);
    await h.shot('name');
    await h.btn('Next').click();
    await h.text('6 to 10 years').click();
    await h.shot('age');
    await h.btn('Next').click();
    await h.text('Lisp').click();
    await h.wait(300);
    await h.shot('track');
    await h.btn('Next').click();
    await h.wait(700);
    await h.shot('sensory');
    await h.btn('Next').click();
    await h.wait(700);
    await h.shot('interests');
    await h.btn('Next').click();
    await h.wait(700);
    await h.shot('calibration');
  }),
]);
await Promise.all([
  scene('parent', async (h) => {
    await parent(h);
    await h.shot('dashboard');
    await h.btn('Settings for Ali').click();
    await h.wait(900);
    await h.shot('settings');
  }),
  scene('parent-tall', async (h) => {
    await parent(h);
    await h.shot('dashboard');
    await h.btn('Settings for Ali').click();
    await h.wait(900);
    await h.shot('settings');
  }, { width: 412, height: 1700 }),
  ...['Monkey Swing', 'Word Train', 'Treasure Hunt'].map((g) =>
    scene('game-' + g.split(' ')[1].toLowerCase(), async (h) => {
      await playAs(h, 'Mia');
      await h.btn('Word games').click();
      await h.wait(700);
      await h.shot('games');
      await h.btn(g).click();
      await h.wait(400);
      await h.shot('levels');
      await h.btn('Level 1').click();
      await h.wait(700);
      for (let i = 0; i < 8; i++) {
        await h.shot('round');
        const target = await h.page.getByText(/^Find the \w+$/).filter({ visible: true }).last()
          .innerText({ timeout: 500 }).catch(() => null);
        if (target) await h.btn(target.replace('Find the ', '')).click();
        const say = h.btn('Say the word');
        if (!(await say.isVisible().catch(() => false))) break;
        await say.click();
        await h.wait(1400);
      }
      await h.shot('end');
    }),
  ),
]);

// Small overview pictures, quick to look at.
for (const dir of readdirSync('shots')) {
  const files = readdirSync(`shots/${dir}`).sort();
  const page = await browser.newPage({ viewport: { width: 1500, height: 800 } });
  const cells = files.map((f) => {
    const data = readFileSync(`shots/${dir}/${f}`).toString('base64');
    return `<figure><img src="data:image/jpeg;base64,${data}"><figcaption>${f}</figcaption></figure>`;
  });
  await page.setContent(
    `<style>body{display:flex;flex-wrap:wrap;gap:8px;margin:8px;font:13px sans-serif}figure{margin:0;width:177px}img{width:100%}</style>${cells.join('')}`,
  );
  await page.screenshot({ path: `shots/_${dir}.jpg`, type: 'jpeg', quality: 75, fullPage: true });
  await page.close();
}
await browser.close();

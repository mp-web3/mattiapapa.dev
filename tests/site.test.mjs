import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

const read = file => readFileSync(join("dist", file), "utf8");
const home = read("index.html");
const sitemap = read("sitemap-0.xml");
const feed = read("rss.xml");
const { redirects } = JSON.parse(readFileSync("vercel.json", "utf8"));

test("homepage names the engineer and links directly to the code and contact", () => {
  assert.match(home, /<title>Mattia Papa — AI Engineer<\/title>/);
  assert.match(home, /href="https:\/\/www.linkedin.com\/in\/mattia-papa\/"/);
  for (const project of ["qualito", "claude-starter-kit"]) {
    assert.match(
      home,
      new RegExp(
        `github.com/mp-web3/${project}/blob/[a-f0-9]{40}/[^"]+#L[0-9]+-L[0-9]+`
      )
    );
  }
  assert.doesNotMatch(home, /AstroPaper|Mingalaba|jarvis-v3/i);
});

test("email leads the contact links and the footer shows the address", () => {
  const email = "hello@mattiapapa.dev";
  const nav = home.match(/<nav[^>]*>(.*?)<\/nav>/s)[1];
  const links = [...nav.matchAll(/href="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(links, [
    `mailto:${email}`,
    "https://www.linkedin.com/in/mattia-papa/",
    "https://github.com/mp-web3",
  ]);
  const footer = home.match(/<footer>(.*?)<\/footer>/s)[1];
  assert.ok(footer.includes(`href="mailto:${email}">${email}`));
});

const projects = [
  ...home.matchAll(/<article class="project">(.+?)<\/article>/gs),
].map(match => match[1]);

test("personal delegation workflow leads selected work", () => {
  assert.match(projects[0], /How much work can we reliably delegate to AI/);
  assert.match(projects[0], /I decide which issues need a fix/);
  assert.match(home, /expand what one person can accomplish/);
});

test("Qualito identifies the synthetic example and links to the product and score calculation", () => {
  const project = projects.find(article => article.includes("Qualito"));
  assert.match(project, /synthetic\s+bug-fixing session/);
  assert.match(project, /It scored 100\/100\./);
  assert.ok(project.includes('href="https://qualito.ai/"'));
  assert.match(project, /\/qualito\/core\/dqi\.py#L\d+-L\d+/);
});

test("the introduction matches the search, social and RSS descriptions", () => {
  const lead = home.match(/<p class="lead">([^<]+)<\/p>/)[1];
  for (const tag of [
    'name="description"',
    'property="og:description"',
    'name="twitter:description"',
  ]) {
    assert.ok(home.includes(`${tag} content="${lead}"`), tag);
  }
  assert.ok(feed.includes(lead));
});

test("profile metadata and public image are present", () => {
  const script = home.match(
    /<script type="application\/ld\+json">(.+?)<\/script>/s
  );
  const schema = JSON.parse(script[1]);
  assert.equal(schema["@type"], "ProfilePage");
  assert.equal(schema.mainEntity.name, "Mattia Papa");
  assert.equal(schema.mainEntity.jobTitle, "AI Engineer");
  assert.match(
    home,
    /property="og:image" content="https:\/\/mattiapapa.dev\/og.png"/
  );
  const png = readFileSync("dist/og.png");
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
});

test("retired paths only redirect, and no retired audio or preview is shipped", () => {
  for (const { source, destination } of redirects) {
    const page = read(source + "/index.html");
    assert.ok(page.includes(`content="0;url=${destination}"`), source);
    assert.match(page, /noindex/);
    assert.ok(!sitemap.includes(`mattiapapa.dev${source}/</loc>`));
  }
  for (let n = 1; n <= 6; n++)
    assert.ok(!existsSync(`dist/audio/claude-en-${n}.mp3`));
  assert.ok(!existsSync("dist/posts/me-and-my-ai/index.png"));
  assert.doesNotMatch(home + feed + sitemap, /me-and-my-ai|\.mp3/i);
});

test("homepage, RSS, article routes and sitemap agree", () => {
  const paths = (text, pattern) =>
    [...text.matchAll(pattern)].map(match => match[1]).sort();
  const posts = paths(
    sitemap,
    /<loc>https:\/\/mattiapapa.dev(\/posts\/[^<]+)<\/loc>/g
  );
  const files = readdirSync("src/data/blog", { recursive: true });
  if (!files.some(file => file.endsWith(".md"))) {
    assert.deepEqual(
      posts,
      [],
      "Empty Markdown directory must produce no posts"
    );
  }
  assert.deepEqual(
    paths(feed, /<link>https:\/\/mattiapapa.dev(\/posts\/[^<]+)<\/link>/g),
    posts
  );
  assert.deepEqual(paths(home, /href="(\/posts\/[^"]+)"/g), posts);
  assert.equal(home.includes('id="writing"'), posts.length > 0);
  for (const path of posts)
    assert.match(read(path + "index.html"), /BlogPosting/);
});

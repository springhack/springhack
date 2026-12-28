const { test } = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync, readdirSync, existsSync } = require('node:fs')
const { parse } = require('yaml')

test('every archived source maps to one dated post with a readable body', () => {
  const sources = new Set(['old_posts', 'more_old_posts'].flatMap(dir =>
    readdirSync('previous/' + dir).filter(name => /\.(html|md)$/.test(name))
      .map(name => 'previous/' + dir + '/' + name)))
  for (const name of readdirSync('posts').filter(n => n.endsWith('.md'))) {
    const raw = readFileSync('posts/' + name, 'utf8')
    const parts = raw.match(/^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/)
    assert.ok(parts, name)
    const meta = parse(parts[1])
    if (!meta.legacy_source) continue
    assert.ok(sources.delete(meta.legacy_source), name)
    assert.equal(new Date(name.slice(0,10)).toISOString().slice(0,10), name.slice(0,10))
    assert.equal(meta.filename + '.md', name.slice(11))
    assert.ok(meta.title && meta.description && meta.categories.length, name)
    if (meta.estimated_date) assert.ok(name.startsWith(meta.estimated_date), name)
    const body = raw.slice(parts[0].length)
    assert.ok(body.trim(), name)
    assert.equal((body.match(/^```/gm) || []).length % 2, 0, name)
    assert.doesNotMatch(body, /gitment\.render|GoogleAnalyticsObject|@@BLOCK|{{ page.title }}/, name)
    for (const [,path] of body.matchAll(/!\[[^\]]*\]\(\/(uploads\/[^)]+)\)/g)) {
      assert.ok(existsSync(path), path)
    }
  }
  assert.deepEqual([...sources], [])
})

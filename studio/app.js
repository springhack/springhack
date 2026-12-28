import * as repo from './repo'
import { edit } from './writer'
import { $, icon, esc, notify, button, bind, modal, close, run, chooseImage } from './ui'

const catalog = JSON.parse($('#catalog').textContent)
const folders = { posts: '文章', pages: '页面', uploads: '媒体' }
const nav = ['Files', 'PanelsTopLeft', 'Images']
let folder = 'posts',
  files = [],
  category = '',
  loading = 0
const brand = `<strong class="brand">${icon('Layers')} dosk<span>/</span>studio</strong>`
const cats = (file) => [catalog[file.name]?.categories || []].flat()

function render() {
  const query = $('#search').value.trim().toLowerCase()
  const items = files.filter((f) => {
    const entry = catalog[f.name]
    return (
      (!category || cats(f).includes(category)) &&
      [f.name, entry?.title, entry?.description].join(' ').toLowerCase().includes(query)
    )
  })
  const media = folder === 'uploads'
  $('#count').textContent = items.length
  $('#items').className = media ? 'gallery' : ''
  let year = ''
  $('#items').innerHTML =
    items
      .map((f, i) => {
        const info = catalog[f.name] || {}
        const date = f.name.match(/^(\d{4})-(\d\d)-(\d\d)-/)
        const divider = date && year !== date[1] && !media ? `<h3>${(year = date[1])}<hr></h3>` : ''
        if (media)
          return `<button data-item="${i}"><img loading="lazy" alt="" src="/uploads/${encodeURIComponent(f.name)}"><span>${esc(f.name)}</span></button>`
        return (
          divider +
          `<button class="row" data-item="${i}">
      <time>${info.estimated ? '约 ' + info.estimated : date ? date[2] + '/' + date[3] : icon('FileText')}</time>
      <span class="headline">${esc(info.title || f.name)}<small>${esc(info.description || f.name)}</small></span>
      <span class="tags">${cats(f)
        .map((c) => `<em data-tag="${esc(c)}">${esc(c)}</em>`)
        .join('')}</span>${icon('ChevronRight')}</button>`
        )
      })
      .join('') || '<p class="empty">没有匹配的内容</p>'
  $('#items').onclick = (e) => {
    const target = e.target.closest('[data-item]')
    if (!target) return
    const f = items[target.dataset.item]
    run(target, async () => {
      if (media) return showMedia(f)
      const content = await repo.read(f)
      if (target.isConnected) return edit(folder, f, content, home)
    })
  }
}

function showMedia(file) {
  const url = '/' + file.path
  modal(
    '媒体详情',
    `<img class="full" src="/uploads/${encodeURIComponent(file.name)}"><p>${esc(url)}</p>
    <div class="bar">${button('trash', 'Trash2', '删除')}${button('copy', 'Copy', '复制路径', 'primary')}</div>`,
  )
  bind('copy', async () => {
    await navigator.clipboard.writeText(url)
    close()
    notify('已复制')
  })
  bind('trash', async () => {
    if (!confirm('将从 main 删除 ' + file.name + '，引用它的文章也会受影响。继续？')) return
    await repo.remove(file)
    close()
    home()
  })
}

async function home(next = folder, update) {
  const id = ++loading
  if (update) catalog[update.name] = update
  folder = next
  category = ''
  const media = folder === 'uploads'
  $('#app').innerHTML = `<div class="shell"><aside>${brand}
    <small class="label">内容管理</small>
    ${Object.keys(folders)
      .map((k, i) => button(k, nav[i], folders[k], folder === k ? 'active' : ''))
      .join('')}
    <div class="bottom"><a href="/" target="_blank">${icon('ArrowUpRight')} 访问博客</a>
    ${button('logout', 'LogOut', '退出登录')}</div></aside>
    <section class="library"><header><span>springhack</span> / ${folders[folder]} <span class="branch">${icon('GitBranch')} main</span></header>
    <article><div class="bar"><h1>${folders[folder]} <sup id="count"></sup></h1>
    ${button('new', 'Plus', media ? '上传图片' : '新建' + folders[folder], 'primary')}</div>
    <div class="filters"><label class="search">${icon('Search')}<input id="search" type="search" placeholder="搜索${folders[folder]}…"><kbd>/</kbd></label>
    ${folder === 'posts' ? '<select id="category" aria-label="分类"><option value="">全部分类</option><option>code</option><option>life</option><option>work</option><option>game</option></select>' : ''}</div>
    <div id="items" class="empty">正在读取 GitHub…</div></article></section></div>`
  for (const key in folders) bind(key, () => home(key))
  bind('logout', () => {
    localStorage.removeItem(repo.sessionKey)
    location.reload()
  })
  bind('new', async () => {
    if (!media) return edit(folder, null, '', home)
    const file = await chooseImage()
    if (file && confirm('提交图片到 uploads/' + file.name + ' ？')) {
      await repo.save('uploads/' + file.name, file)
      home()
    }
  })
  files = []
  $('#search').oninput = render
  if ($('#category'))
    $('#category').onchange = (e) => {
      category = e.target.value
      render()
    }
  try {
    const data = await repo.list(folder)
    if (id === loading && $('#items')) {
      files = data
      render()
    }
  } catch (e) {
    if (id === loading && $('#items')) $('#items').textContent = e.message
  }
}
document.addEventListener('keydown', (e) => {
  if (e.key === '/' && $('#search') && !e.target.matches('input,select')) {
    e.preventDefault()
    $('#search').focus()
  }
})
if (repo.token) home()
else
  $('#app').innerHTML = `<section class="login">${brand}<p>SpringHack 的写作空间</p>
<a class="primary" href="/api/auth/login">${icon('Github')} 通过 GitHub 登录</a><a href="/">返回博客</a></section>`

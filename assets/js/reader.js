;(() => {
  const dialog = document.createElement('dialog')
  dialog.id = 'reader'
  dialog.innerHTML =
    '<form method="dialog"><button aria-label="关闭">关闭 ×</button></form><section></section>'
  document.body.append(dialog)
  const panel = dialog.querySelector('section')
  const open = (name, content) => {
    dialog.className = name
    dialog.setAttribute('aria-label', name === 'search' ? '全文搜索' : '查看大图')
    panel.replaceChildren(content)
    dialog.showModal()
  }
  dialog.onclick = (e) => {
    if (e.target === dialog || e.target.matches('img')) dialog.close()
  }

  const search = document.createElement('div')
  search.innerHTML =
    '<input type="search" placeholder="搜索文章正文…" aria-label="全文搜索"><p role="status"></p><ol></ol>'
  const input = search.querySelector('input')
  const list = search.querySelector('ol')
  const status = search.querySelector('p')
  let timer,
    revision = 0
  input.onkeydown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      dialog.close()
    }
  }
  input.oninput = () => {
    const query = input.value.trim()
    const current = ++revision
    clearTimeout(timer)
    list.replaceChildren()
    status.textContent = query ? '正在查找…' : ''
    if (!query) return
    timer = setTimeout(async () => {
      try {
        const index = await import('/pagefind/pagefind.js')
        const { results } = await index.search(query)
        const entries = await Promise.all(results.slice(0, 12).map((result) => result.data()))
        if (revision !== current) return
        status.textContent = results.length ? '找到 ' + results.length + ' 篇文章' : '没有找到匹配的文章'
        for (const item of entries) {
          const li = document.createElement('li')
          const a = document.createElement('a')
          a.href = item.url
          a.textContent = item.meta.title
          const excerpt = document.createElement('div')
          for (const part of item.excerpt.split(/(<mark>.*?<\/mark>)/g)) {
            const mark = part.startsWith('<mark>')
            const node = document.createElement(mark ? 'mark' : 'span')
            node.textContent = mark ? part.slice(6, -7) : part
            excerpt.append(node)
          }
          li.append(a, excerpt)
          list.append(li)
        }
      } catch {
        if (revision === current) status.textContent = '搜索索引暂不可用，请通过归档浏览。'
      }
    }, 160)
  }
  const find = () => {
    open('search', search)
    input.select()
    input.focus()
  }
  document.getElementById('find').onclick = find
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault()
      find()
    }
  })

  for (const pre of document.querySelectorAll('.prose pre')) {
    if (pre.closest('table') || pre.parentElement.closest('pre')) continue
    const code = pre.querySelector('code') || pre
    const bar = document.createElement('div')
    bar.className = 'code-tools'
    bar.innerHTML = '<button aria-expanded="true">折叠</button><button>复制</button>'
    const [toggle, copy] = bar.children
    const language = code.dataset.lang || '代码'
    toggle.textContent = language + ' ▾'
    toggle.title = '折叠或展开代码'
    toggle.onclick = () => {
      pre.hidden = !pre.hidden
      toggle.setAttribute('aria-expanded', String(!pre.hidden))
      toggle.textContent = language + (pre.hidden ? ' ▸ 展开' : ' ▾')
    }
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(code.textContent)
        copy.textContent = '已复制'
      } catch {
        pre.hidden = false
        toggle.setAttribute('aria-expanded', 'true')
        toggle.textContent = language + ' ▾'
        getSelection().selectAllChildren(code)
        copy.textContent = '请手动复制'
      }
      setTimeout(() => (copy.textContent = '复制'), 1800)
    }
    pre.before(bar)
  }
  for (const img of document.querySelectorAll('.post img')) {
    if (img.closest('a')) continue
    img.tabIndex = 0
    img.setAttribute('role', 'button')
    img.setAttribute('aria-label', '放大图片 ' + img.alt)
    img.onclick = () => {
      const full = new Image()
      full.src = img.currentSrc || img.src
      full.alt = img.alt
      open('zoom', full)
    }
    img.onkeydown = (e) => {
      if (['Enter', ' '].includes(e.key)) {
        e.preventDefault()
        img.click()
      }
    }
  }
})()

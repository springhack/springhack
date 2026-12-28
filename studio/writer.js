import { createSource } from './source'
import { parseDocument } from 'yaml'
import { marked } from 'marked'
import DOMPurify from 'dompurify'
import * as repo from './repo'
import { $, esc, button, icon, bind, modal, close, chooseImage, notify } from './ui'
import { createRich } from './rich'

const commands = {
  Heading2: ['标题', '## ', ''],
  Bold: ['粗体', '**', '**'],
  Italic: ['斜体', '*', '*'],
  Quote: ['引用', '> ', ''],
  List: ['无序列表', '- ', ''],
  ListOrdered: ['有序列表', '1. ', ''],
  CodeXml: ['代码块', '\n```\n', '\n```\n'],
  Link: ['链接', '[', '](https://)'],
  Table: ['表格', '\n| 标题 | 标题 |\n| --- | --- |\n| 内容 | 内容 |\n', ''],
  Image: ['图片'],
}
const date = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Shanghai' }).format(new Date())
const slug = (title) =>
  window.pinyinUtil
    .getPinyin(title, '-', false, false)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}_+-]+/gu, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')

export function edit(folder, file, raw, home) {
  const post = folder === 'posts'
  const parts = raw.match(/^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/)
  if (file && !parts) throw Error('无法识别文章头部，已停止编辑')
  const doc = parseDocument(parts?.[1] || 'layout: ' + (post ? 'post' : 'page'))
  if (doc.errors.length) throw doc.errors[0]
  const meta = doc.toJS()
  let dirty = false,
    busy = false,
    mode = 'source',
    visual,
    timer
  const draftKey = 'dosk:writer:' + (file?.path || folder)
  const initial = raw.slice(parts?.[0].length || 0)
  const saved = JSON.parse(localStorage.getItem(draftKey) || 'null')
  const restore = saved && confirm(
    '发现本地草稿，是否恢复？' +
      (saved.sha !== file?.sha ? '\n远端版本已更新，恢复后请先核对内容。' : '') +
      '\n\n确定：恢复草稿。取消：永久丢弃这份本地草稿。'
  )
  if (saved && !restore) localStorage.removeItem(draftKey)
  if (restore) Object.assign(meta, saved.meta)
  const conflict = restore && saved.sha !== file?.sha
  const originalSha = restore ? saved.sha : file?.sha
  const fields = post
    ? ['description', 'keywords', 'detail_image']
    : ['description', 'keywords', 'detail_image', 'menu', 'url']
  const names = {
    description: '摘要',
    keywords: '关键词',
    detail_image: '封面图片',
    menu: '菜单',
    url: '自定义 URL',
  }
  const categories = () => [meta.categories || ['code']].flat()
  const path = () =>
    file?.path || folder + '/' + (post ? date() + '-' : '') + slug(meta.title || '') + '.md'
  $('#app').innerHTML = `<section class="writer">
    <header>${button('back', 'ArrowLeft', '返回')}<span id="status"></span>
    ${button('settings', 'Settings2', '设置')}${button('publish', 'Upload', file ? '保存修改' : '发布', 'primary')}</header>
    <div class="paper"><input id="title" aria-label="标题" placeholder="输入标题…" value="${esc(meta.title)}">
    <div class="tools">
    <div id="format">${Object.entries(commands)
      .map(
        ([k, [name]]) =>
          `<button data-cmd="${k}" aria-label="${name}" title="${name}">${icon(k)}</button>`,
      )
      .join('')}</div>
    <div class="switch">${button('source', null, '源码', 'active')}${button('visual', null, '可视化')}${button('preview', null, '预览')}</div>
    ${button('split', 'Columns2', '分栏')}</div>
    <div id="work"><div id="body"></div>
    <div id="rich" class="prose" hidden></div><article id="view" class="prose" hidden></article></div>
    <footer><span id="path"></span><span id="words"></span></footer></div></section>`
  const src = $('#body'),
    view = $('#view')
  let markdownText = restore ? saved.content : initial
  const editor = createSource(src, markdownText, text => {
    markdownText = text
    changed()
  }, upload)
  const update = () => {
    $('#path').textContent = path()
    $('#words').textContent = markdownText.replace(/\s/g, '').length + ' 字符'
    if (!view.hidden)
      view.innerHTML = DOMPurify.sanitize(marked.parse(markdownText), {
        USE_PROFILES: { html: true },
        FORBID_TAGS: ['style', 'form', 'input', 'button', 'video', 'audio'],
        FORBID_ATTR: ['style', 'id', 'name'],
      })
  }
  view.onclick = (e) => {
    if (e.target.closest('a')) e.preventDefault()
  }
  function persist() {
    if (!dirty) return
    try {
      localStorage.setItem(draftKey, JSON.stringify({ meta, content: markdownText, sha: originalSha }))
      $('#status').textContent = '草稿已存本机'
    } catch {
      $('#status').textContent = '本机存储失败'
    }
  }
  function changed() {
    dirty = true
    $('#status').textContent = '编辑中…'
    clearTimeout(timer)
    timer = setTimeout(() => {
      update()
      persist()
    }, 250)
  }
  function display(next) {
    if (next === 'visual' && mode !== 'visual') {
      visual = createRich(
        $('#rich'),
        markdownText,
        (text) => {
          markdownText = text
          changed()
        },
        upload,
      )
    }
    if (mode === 'visual' && next !== 'visual') {
      if (editor.state.doc.toString() !== markdownText) {
        editor.dispatch({ changes: { from: 0, to: editor.state.doc.length, insert: markdownText } })
      }
      visual.destroy()
      visual = null
    }
    mode = next
    for (const key of ['source', 'visual', 'preview'])
      $('#' + key).classList.toggle('active', mode === key)
    $('#rich').hidden = mode !== 'visual'
    src.hidden = mode !== 'source'
    if (!src.hidden) editor.requestMeasure()
    $('#format').hidden = mode === 'preview'
    $('#split').disabled = mode === 'preview'
    view.hidden = mode !== 'preview' && !$('#split').classList.contains('active')
    update()
  }
  for (const key of ['source', 'visual', 'preview']) bind(key, () => display(key))
  $('#split').onclick = () => {
    $('#split').classList.toggle('active')
    display(mode)
  }
  if (innerWidth > 1050) $('#split').click()
  for (const pane of [editor.scrollDOM, $('#rich')]) {
    pane.onscroll = () => {
      if (view.hidden || mode === 'preview') return
      const ratio = pane.scrollTop / Math.max(1, pane.scrollHeight - pane.clientHeight)
      view.scrollTop = ratio * (view.scrollHeight - view.clientHeight)
    }
  }
  $('#title').oninput = (e) => {
    meta.title = e.target.value
    changed()
  }
  function insert(before, after = '') {
    const { from, to } = editor.state.selection.main
    editor.dispatch({
      changes: { from, to, insert: before + markdownText.slice(from, to) + after },
      selection: { anchor: from + before.length, head: to + before.length },
      scrollIntoView: true,
      userEvent: 'input',
    })
    editor.focus()
  }
  async function upload(image, cover = false) {
    if (!image || busy) return
    if (image.name === 'image.png') image = new File([image], Date.now() + '.png', { type: image.type })
    if (!confirm('立即提交图片到 uploads/' + image.name + ' ？')) return
    busy = true
    try {
      await repo.save('uploads/' + image.name, image)
      const url = '/uploads/' + encodeURIComponent(image.name)
      if (cover) $('#detail_image').value = url
      else if (visual) visual.image(url)
      else insert('![](' + url + ')')
    } catch (e) {
      alert(e.message)
    } finally {
      busy = false
    }
  }
  $('#format').onmousedown = (e) => e.preventDefault()
  $('#format').onclick = async (e) => {
    const key = e.target.closest('button')?.dataset.cmd
    if (!key) return
    if (key === 'Image') {
      const insertImage = (path) => {
        close()
        if (visual) visual.image(path)
        else insert('![](' + path + ')')
      }
      modal(
        '插入图片',
        `<label class="field">图片地址<input id="imageUrl" placeholder="https:// 或 /uploads/…"></label>
        <div class="bar">${button('local', 'Upload', '本地上传')}${button('linkImage', 'Check', '插入', 'primary')}</div>
        <h3>媒体库</h3><div id="picker" class="gallery">正在加载…</div>`,
      )
      bind('local', async () => {
        const file = await chooseImage()
        if (file) {
          close()
          await upload(file)
        }
      })
      bind('linkImage', () => {
        const path = $('#imageUrl').value.trim()
        if (/^(https?:\/\/|\/)/i.test(path)) insertImage(path.replaceAll(' ', '%20'))
        else $('#imageUrl').focus()
      })
      const picker = $('#picker')
      try {
        const items = (await repo.list('uploads')).filter((f) =>
          /\.(png|gif|jpe?g|webp|avif)$/i.test(f.name),
        )
        picker.innerHTML =
          items
            .map(
              (file, i) =>
                '<button data-i="' +
                i +
                '"><img loading="lazy" alt="" src="/uploads/' +
                encodeURIComponent(file.name) +
                '"><span>' +
                esc(file.name) +
                '</span></button>',
            )
            .join('') || '暂无图片'
        picker.onclick = (e) => {
          const item = e.target.closest('button')
          if (item) insertImage('/uploads/' + encodeURIComponent(items[item.dataset.i].name))
        }
      } catch (e) {
        picker.textContent = e.message
      }
    } else if (visual) visual.command(key)
    else insert(...commands[key].slice(1))
  }
  const finish = (update) => {
    clearTimeout(timer)
    visual?.destroy()
    editor.destroy()
    window.onbeforeunload = null
    document.removeEventListener('keydown', shortcut)
    home(folder, update)
  }
  window.onbeforeunload = (e) => {
    if (dirty || busy) {
      persist()
      e.preventDefault()
      e.returnValue = ''
    }
  }
  bind('back', () => {
    if (busy) return
    if (dirty) persist()
    finish()
  })
  function settings(publish = false) {
    modal(
      post ? '文章设置' : '页面设置',
      `<p class="filename">${esc(path())}</p>
      ${
        post
          ? `<div class="checks">${[...new Set(['code', 'life', 'work', 'game', ...categories()])].map((c) => `<label><input type="checkbox" name="cat" value="${esc(c)}" ${categories().includes(c) ? 'checked' : ''}> ${esc(c)}</label>`).join('')}</div>`
          : `<label><input id="comments" type="checkbox" ${meta.comments ? 'checked' : ''}> 允许评论</label>`
      }
      ${fields.map((key) => `<label class="field">${names[key]}<input id="${key}" value="${esc(meta[key])}"></label>`).join('')}
      ${button('cover', 'Image', '上传封面')}
      <div class="bar actions">${file ? button('delete', 'Trash2', '删除', 'danger') : '<span></span>'}
      ${button('apply', 'Check', publish ? '确认提交到 main' : '应用设置', 'primary')}</div>`,
    )
    bind('cover', async () => upload(await chooseImage(), true))
    if (file)
      bind('delete', async () => {
        if (busy || !confirm('确认从 main 删除 ' + file.name + ' 吗？')) return
        busy = true
        try {
          await repo.remove(file)
          localStorage.removeItem(draftKey)
          close()
          finish()
        } finally {
          busy = false
        }
      })
    bind('apply', async () => {
      if (busy) return
      if (post)
        meta.categories = Array.from(document.querySelectorAll('[name=cat]:checked'), (el) => el.value)
      else if ($('#comments').checked !== Boolean(meta.comments)) meta.comments = $('#comments').checked
      for (const key of fields)
        if ($('#' + key).value !== String(meta[key] ?? '')) meta[key] = $('#' + key).value
      if (post && !meta.categories.length) return alert('请至少选择一个分类')
      if (publish && post && !meta.description?.trim()) return $('#description').focus()
      changed()
      if (!publish) return close()
      if (conflict) return alert('远端已更新，请先复制草稿，重新打开远端版本后合并。')
      if (post && (!file || meta.title !== doc.get('title'))) meta.filename = slug(meta.title)
      for (const key of [...fields, 'categories', 'title', 'comments', 'filename']) {
        if (meta[key] !== undefined && JSON.stringify(meta[key]) !== JSON.stringify(doc.toJS()[key]))
          doc.set(key, meta[key])
      }
      const content = '---\n' + doc.toString({ lineWidth: 0 }) + '---\n' + markdownText
      busy = true
      $('dialog').inert = true
      try {
        const result = await repo.save(path(), new Blob([content]), file?.sha)
        localStorage.removeItem(draftKey)
        close()
        finish({ ...meta, name: result.name })
        notify('已提交到 main')
      } catch (e) {
        alert(e.message)
      } finally {
        busy = false
        $('dialog').inert = false
      }
    })
  }
  bind('settings', () => settings())
  bind('publish', () => {
    if (!meta.title?.trim() || (!file && !slug(meta.title))) return $('#title').focus()
    if (!markdownText.trim()) return notify('请填写正文')
    settings(true)
  })
  function shortcut(e) {
    if ((e.metaKey || e.ctrlKey) && e.key === 's') {
      e.preventDefault()
      if (!$('dialog').open) $('#publish').click()
    }
  }
  document.addEventListener('keydown', shortcut)
  update()
  if (restore) changed()
}

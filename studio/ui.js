import {
  createElement,
  FileText,
  Files,
  PanelsTopLeft,
  Images,
  Layers,
  LogIn,
  LogOut,
  ArrowUpRight,
  GitBranch,
  Plus,
  Search,
  ChevronRight,
  Trash2,
  Copy,
  ArrowLeft,
  Settings2,
  Upload,
  Bold,
  Italic,
  Heading2,
  List,
  ListOrdered,
  CodeXml,
  Link,
  Image,
  Quote,
  Table,
  X,
  Columns2,
  Eye,
  PenLine,
  Check,
  Undo2,
  Redo2,
} from 'lucide'
const icons = {
  FileText,
  Files,
  PanelsTopLeft,
  Images,
  Layers,
  Github: LogIn,
  LogOut,
  ArrowUpRight,
  GitBranch,
  Plus,
  Search,
  ChevronRight,
  Trash2,
  Copy,
  ArrowLeft,
  Settings2,
  Upload,
  Bold,
  Italic,
  Heading2,
  List,
  ListOrdered,
  CodeXml,
  Link,
  Image,
  Quote,
  Table,
  X,
  Columns2,
  Eye,
  PenLine,
  Check,
  Undo2,
  Redo2,
}
export const $ = (selector) => document.querySelector(selector)
export const esc = (value) =>
  String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
export const icon = (name) =>
  createElement(icons[name], { width: 18, height: 18, 'stroke-width': 1.7, 'aria-hidden': true })
    .outerHTML
export const button = (id, name, label = '', cls = '') =>
  `<button type="button" id="${id}" class="${cls}">${name ? icon(name) : ''}${label}</button>`
let timer
export function notify(message) {
  clearTimeout(timer)
  $('#notice').textContent = message
  $('#notice').hidden = false
  timer = setTimeout(() => ($('#notice').hidden = true), 4500)
}
export async function run(el, action) {
  el.disabled = true
  try {
    await action()
  } catch (e) {
    notify(e.message)
    console.error(e)
  } finally {
    el.disabled = false
  }
}
export function bind(id, action) {
  const el = $('#' + id)
  el.onclick = () => run(el, action)
}
export const close = () => $('dialog').close()
export function modal(title, html) {
  $('dialog').innerHTML = `<div class="bar"><h2>${title}</h2>${button('close', 'X')}</div>${html}`
  $('#close').ariaLabel = '关闭'
  $('#close').onclick = close
  $('dialog').showModal()
}
export function chooseImage() {
  return new Promise((resolve) => {
    const el = document.createElement('input')
    el.type = 'file'
    el.accept = 'image/*'
    el.onchange = () => resolve(el.files[0])
    el.oncancel = () => resolve(null)
    el.click()
  })
}

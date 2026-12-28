export const sessionKey = 'netlify-cms-user'
export const token = JSON.parse(localStorage.getItem(sessionKey) || 'null')?.token
const base = 'https://api.github.com/repos/springhack/springhack/contents/'

async function request(path, method = 'GET', body, raw = false) {
  const url = base + path.split('/').map(encodeURIComponent).join('/')
  const response = await fetch(url + (body ? '' : '?ref=main'), {
    method,
    cache: 'no-store',
    headers: {
      Authorization: 'Bearer ' + token,
      Accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json',
      'Content-Type': 'application/json',
    },
    body: body && JSON.stringify({ branch: 'main', ...body }),
  })
  if (!response.ok) {
    const errors = {
      401: '登录已过期，请退出后重新登录',
      403: '权限不足或已达 GitHub 请求上限',
      409: '远端文件已更新，请先备份并刷新',
      422: '文件名已存在或提交内容不合法',
    }
    throw Error(errors[response.status] || 'GitHub 请求失败 · ' + response.status)
  }
  return raw ? response.blob() : response.json()
}

export async function list(folder) {
  const files = await request(folder)
  return files
    .filter((f) => f.type === 'file' && (folder === 'uploads' || f.name.endsWith('.md')))
    .sort((a, b) => (a.name === b.name ? 0 : (a.name < b.name ? 1 : -1) * (folder === 'pages' ? -1 : 1)))
}

export async function read(file) {
  const data = await request(file.path)
  if (data.encoding !== 'base64') throw Error('文件超出编辑器支持的大小')
  file.sha = data.sha
  return new TextDecoder().decode(Uint8Array.from(atob(data.content), (c) => c.charCodeAt(0)))
}

export async function save(path, blob, sha) {
  const content = await new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result.split(',')[1])
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
  const message = (sha ? 'Update ' : 'Add ') + path
  return (await request(path, 'PUT', { sha, message, content })).content
}

export const remove = (file) =>
  request(file.path, 'DELETE', { sha: file.sha, message: 'Delete ' + file.path })
export const download = (file) => request(file.path, 'GET', null, true)

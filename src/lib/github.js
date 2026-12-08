// The hobby journals use this GitHub repo as their database.
//
// Signing in (at /login) means pasting a fine-grained GitHub token that can only write to this
// one repo. It is kept in *your* browser only (localStorage). Publishing a post commits the
// Markdown file + photos to the repo in one commit, then the GitHub Action rebuilds the site.
// Visitors have no token, so they can only read.
import { parsePost, sortPosts } from './posts.js'

// The deploy workflow fills these in from the repo it runs in, so renaming the repo or your
// GitHub account doesn't break posting. The fallbacks are only used for `npm run dev`.
export const OWNER = import.meta.env.VITE_GH_OWNER || 'chaniva24'
export const REPO = import.meta.env.VITE_GH_REPO || 'ivanaccc-portfolio'
export const BRANCH = 'main'

const KEY = 'garden-gh-token'
const API = `https://api.github.com/repos/${OWNER}/${REPO}`
const postDir = (hobby) => `src/content/hobbies/${hobby}`

export const getToken = () => localStorage.getItem(KEY) || ''
export const signOut = () => localStorage.removeItem(KEY)

async function gh(token, path, { method = 'GET', body, raw } = {}) {
  const res = await fetch(`${API}${path}`, {
    method,
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  if (res.status === 401) throw new Error('Your GitHub token is invalid or expired. Sign in again at /login.')
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    const err = new Error(data.message || `GitHub request failed (${res.status})`)
    err.status = res.status
    throw err
  }
  return raw ? res.text() : res.json()
}

// Check a token can write to the repo, then remember it.
export async function signIn(token) {
  token = token.trim()
  const repo = await gh(token, '')
  if (!repo.permissions?.push)
    throw new Error('That token can read the repo but not write to it. Give it "Contents: Read and write".')
  localStorage.setItem(KEY, token)
}

const toBase64 = (blob) =>
  new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(String(r.result).split(',')[1])
    r.onerror = () => reject(r.error)
    r.readAsDataURL(blob)
  })

// One commit containing every change: files = [{ path, blob }] to add/replace, remove = [path].
async function commit(token, message, files, remove = []) {
  const blobs = await Promise.all(
    files.map(async (f) => {
      const { sha } = await gh(token, '/git/blobs', {
        method: 'POST',
        body: { content: await toBase64(f.blob), encoding: 'base64' },
      })
      return { path: f.path, mode: '100644', type: 'blob', sha }
    }),
  )
  const tree = [...blobs, ...remove.map((path) => ({ path, mode: '100644', type: 'blob', sha: null }))]

  // retry once if something else pushed in between
  for (let attempt = 0; ; attempt++) {
    const ref = await gh(token, `/git/ref/heads/${BRANCH}`)
    const parent = ref.object.sha
    const base = await gh(token, `/git/commits/${parent}`)
    const newTree = await gh(token, '/git/trees', { method: 'POST', body: { base_tree: base.tree.sha, tree } })
    const c = await gh(token, '/git/commits', { method: 'POST', body: { message, tree: newTree.sha, parents: [parent] } })
    try {
      await gh(token, `/git/refs/heads/${BRANCH}`, { method: 'PATCH', body: { sha: c.sha } })
      return
    } catch (e) {
      if (attempt > 0 || e.status !== 422) throw e
    }
  }
}

// What's in the repo right now (newer than the deployed site until the rebuild finishes).
export async function livePosts(token, hobby) {
  let list
  try {
    list = await gh(token, `/contents/${postDir(hobby)}?ref=${BRANCH}`)
  } catch (e) {
    if (e.status === 404) return []
    throw e
  }
  const md = list.filter((f) => f.type === 'file' && f.name.endsWith('.md'))
  const posts = await Promise.all(
    md.map(async (f) => parsePost(hobby, f.name.slice(0, -3), await gh(token, `/contents/${f.path}?ref=${BRANCH}`, { raw: true }))),
  )
  return sortPosts(posts)
}

export const rawUrl = (path) => `https://raw.githubusercontent.com/${OWNER}/${REPO}/${BRANCH}/${path}`

export const photoName = (ext) => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.${ext}`

// newPhotos: [{ path: '/hobbies/<id>/x.jpg', blob }], removedPhotos: ['/hobbies/<id>/y.jpg']
export function savePost(token, hobby, slug, markdown, newPhotos, removedPhotos, isNew) {
  return commit(
    token,
    `${isNew ? 'Add' : 'Update'} ${hobby} post: ${slug}`,
    [
      { path: `${postDir(hobby)}/${slug}.md`, blob: new Blob([markdown], { type: 'text/markdown' }) },
      ...newPhotos.map((p) => ({ path: `public${p.path}`, blob: p.blob })),
    ],
    removedPhotos.map((p) => `public${p}`),
  )
}

export function deletePost(token, hobby, post) {
  return commit(token, `Delete ${hobby} post: ${post.slug}`, [], [
    `${postDir(hobby)}/${post.slug}.md`,
    ...post.photos.filter((p) => p.startsWith(`/hobbies/${hobby}/`)).map((p) => `public${p}`),
  ])
}

// Project only this fork family. Quotes are fetched on demand from the saved PR.
export function branchMap(id, sessions, state) {
  const known = new Set(sessions.map(row => row.sessionId))
  if (!known.has(id)) throw Error('当前会话已归档或不可用')
  const parents = new Map()
  const children = new Map()
  for (const row of sessions) {
    const child = row.sessionId
    const parent = state.edges[child] || row.parentSessionId
    if (known.has(parent) && parent !== child) {
      parents.set(child, parent)
      if (!children.has(parent)) children.set(parent, [])
      children.get(parent).push(child)
    }
  }
  let root = id
  const path = new Set([id])
  while (parents.has(root)) {
    root = parents.get(root)
    if (path.has(root)) throw Error('会话父子记录存在循环')
    path.add(root)
  }
  const nodes = [{id:root, parent:null}]
  for (const node of nodes) {
    for (const child of children.get(node.id) || []) nodes.push({id:child, parent:node.id})
  }
  const members = new Set(nodes.map(node => node.id))
  const merges = state.requests.filter(pr => members.has(pr.source) && members.has(pr.target)
    && pr.items.some(item => item.status === 'accepted'))
    .map(({number, source, target}) => ({number, source, target}))
  return {nodes, merges}
}

export function acceptedDetail(requests, target, number) {
  const pr = requests.find(p => p.target === target && p.number === number)
  const items = pr?.items.filter(item => item.status === 'accepted')
  if (!items?.length) throw Error('没有找到已采纳的结论')
  return {number, title:pr.title, source:pr.source, target, items:items.map(
    ({id,text,condition,refs,replacedBy}) => ({id,text,condition,refs,replacedBy}))}
}

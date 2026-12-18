function indexSessions(rows) {
  return new Map(rows.filter(row => row.origin !== 'subagent' && row.origin !== 'side').map(row => [row.sessionId, row]))
}

function parentOf(id, index, recorded) {
  return Object.hasOwn(recorded, id) ? recorded[id] : index.get(id)?.parentSessionId
}

export function ancestors(id, rows, recorded) {
  const index = indexSessions(rows)
  if (!index.has(id)) return null
  const seen = new Set([id])
  const chain = []
  let parent = parentOf(id, index, recorded)
  while (parent) {
    if (!index.has(parent) || seen.has(parent)) return null
    chain.push(parent)
    seen.add(parent)
    parent = parentOf(parent, index, recorded)
  }
  return chain
}

export function projectTree(rows, recorded, collapsed) {
  const index = indexSessions(rows)
  const children = new Map()
  const roots = []
  for (const id of index.keys()) {
    const parent = parentOf(id, index, recorded)
    if (!index.has(parent)) roots.push(id)
    else {
      if (!children.has(parent)) children.set(parent, [])
      children.get(parent).push(id)
    }
  }
  const result = []
  const seen = new Set()
  const pending = roots.reverse().map(id => ({ id, depth:0, visible:true }))
  while (pending.length) {
    const { id, depth, visible } = pending.pop()
    if (seen.has(id)) continue
    seen.add(id)
    const kids = children.get(id) ?? []
    if (visible) result.push({ ...index.get(id), id, depth, hasChildren:kids.length > 0 })
    for (let i=kids.length-1; i>=0; i--) {
      pending.push({ id:kids[i], depth:depth+1, visible:visible && !collapsed.has(id) })
    }
  }
  for (const [id,row] of index) {
    if (!seen.has(id)) result.push({ ...row,id,depth:0,hasChildren:false })
  }
  return result
}

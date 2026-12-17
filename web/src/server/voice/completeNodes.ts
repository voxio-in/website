// The voice and call servers lay a demo's graph over the account's own flow, and refuse any
// node that flow doesn't already have unless it states `next` and `input_variables`, even
// when both are empty. Every graph this site sends goes through here.

type Node = { next?: unknown; parameters?: Record<string, unknown> }

export function completeNodes<T extends object>(customs: T): T {
  const agent = (customs as { agent_id?: { workflow?: { nodes?: Record<string, Node> } } }).agent_id
  const nodes = agent?.workflow?.nodes
  if (!agent || !nodes) return customs
  const complete = Object.fromEntries(
    Object.entries(nodes).map(([name, node]) => [
      name,
      { ...node, next: node.next ?? [], parameters: { ...node.parameters, input_variables: node.parameters?.input_variables ?? {} } },
    ]),
  )
  return { ...customs, agent_id: { ...agent, workflow: { ...agent.workflow, nodes: complete } } }
}

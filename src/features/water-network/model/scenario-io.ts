import type { EdgeStatus, NodeType, WaterGraph } from './types';

export interface ScenarioFile {
  schemaVersion: 1;
  name: string;
  graph: WaterGraph;
}

const nodeTypes = new Set<NodeType>(['reservoir', 'treatment', 'tank', 'neighbourhood']);
const edgeStatuses = new Set<EdgeStatus>(['active', 'leaking', 'blocked', 'maintenance']);
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const isFiniteNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);

export function parseScenarioFile(value: unknown): ScenarioFile {
  if (!isRecord(value) || value.schemaVersion !== 1 || typeof value.name !== 'string' || !isRecord(value.graph)) {
    throw new Error('Unsupported or malformed scenario file.');
  }
  const { nodes, edges } = value.graph;
  if (!Array.isArray(nodes) || !Array.isArray(edges)) throw new Error('Scenario graph must contain node and edge arrays.');
  const ids = new Set<string>();
  for (const node of nodes) {
    if (!isRecord(node) || typeof node.id !== 'string' || !node.id || ids.has(node.id)
      || typeof node.name !== 'string' || !nodeTypes.has(node.type as NodeType)
      || !isFiniteNumber(node.x) || !isFiniteNumber(node.y)
      || (node.population !== undefined && !isFiniteNumber(node.population))
      || (node.demand !== undefined && !isFiniteNumber(node.demand))) {
      throw new Error('Scenario contains an invalid or duplicate node.');
    }
    ids.add(node.id);
  }
  const edgeIds = new Set<string>();
  for (const edge of edges) {
    if (!isRecord(edge) || typeof edge.id !== 'string' || !edge.id || edgeIds.has(edge.id)
      || typeof edge.label !== 'string' || typeof edge.source !== 'string' || typeof edge.target !== 'string'
      || edge.source === edge.target || !ids.has(edge.source) || !ids.has(edge.target)
      || !edgeStatuses.has(edge.status as EdgeStatus) || !isFiniteNumber(edge.capacity) || edge.capacity < 0
      || !isFiniteNumber(edge.leakRate) || !isFiniteNumber(edge.currentLoad)
      || typeof edge.overloaded !== 'boolean' || typeof edge.isRerouted !== 'boolean') {
      throw new Error('Scenario contains an invalid pipeline.');
    }
    edgeIds.add(edge.id);
  }
  return value as unknown as ScenarioFile;
}

export function serializeScenario(name: string, graph: WaterGraph): string {
  return JSON.stringify({ schemaVersion: 1, name, graph }, null, 2);
}

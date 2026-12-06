import assert from 'node:assert/strict';
import test from 'node:test';
import { freshCity } from '../src/features/water-network/model/presets.ts';
import { parseScenarioFile, serializeScenario } from '../src/features/water-network/model/scenario-io.ts';

test('scenario JSON round-trips through the versioned schema', () => {
  const graph = freshCity();
  const result = parseScenarioFile(JSON.parse(serializeScenario('Normal Flow', graph)));
  assert.equal(result.name, 'Normal Flow');
  assert.deepEqual(result.graph, graph);
});

test('scenario schema rejects dangling pipeline endpoints', () => {
  const scenario = JSON.parse(serializeScenario('Broken', freshCity()));
  scenario.graph.edges[0].target = 'missing-node';
  assert.throws(() => parseScenarioFile(scenario), /invalid pipeline/i);
});

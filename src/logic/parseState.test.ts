import sampleJson from '../data/sample-data.json';
import { parseState } from './parseState';

describe('parseState', () => {
  it('reads the sample data', () => {
    const state = parseState(sampleJson);
    expect(state?.members).toHaveLength(5);
    expect(state?.expenses).toHaveLength(6);
  });

  it('returns null for data that cannot be used', () => {
    expect(parseState(null)).toBeNull();
    expect(parseState('hello')).toBeNull();
    expect(parseState({ members: [], expenses: [{ id: 'e1' }] })).toBeNull();
    expect(parseState({ members: [{ id: 1 }], expenses: [] })).toBeNull();
  });
});

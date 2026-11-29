import { parseState } from '../logic/parseState';
import type { TripState } from '../types';
import sampleJson from './sample-data.json';

export const sampleState: TripState = parseState(sampleJson) ?? { members: [], expenses: [] };

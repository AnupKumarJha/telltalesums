// The website embeds these tables as inert JSON on Proof. Node imports the same records directly.
export { default as data } from '../../data/accuracy.json' with { type: 'json' };
export { default as notes } from '../../data/proof-text.json' with { type: 'json' };
export { default as vectors } from '../../tests/vectors/second-engine.json' with { type: 'json' };
export { examples } from './published.ts';
export { otherWords, strangers, strangerWords } from './strangers.ts';

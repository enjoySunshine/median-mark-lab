const test = require('node:test');
const assert = require('node:assert');
const centerMedian = require('../index.js').centerMedian;
test('three pins return one point', () => {
  const fc = { type:'FeatureCollection', features:[
    { type:'Feature', properties:{}, geometry:{ type:'Point', coordinates:[0,0] } },
    { type:'Feature', properties:{}, geometry:{ type:'Point', coordinates:[2,0] } },
    { type:'Feature', properties:{}, geometry:{ type:'Point', coordinates:[1,2] } }
  ]};
  const out = centerMedian(fc, { counter: 1 });
  assert.strictEqual(out.geometry.type, 'Point');
  assert.strictEqual(out.geometry.coordinates.length, 2);
  assert.ok(Array.isArray(out.properties.medianCandidates));
});

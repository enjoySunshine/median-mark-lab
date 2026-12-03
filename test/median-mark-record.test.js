const test = require('node:test');
const assert = require('node:assert/strict');
const { centerMedian } = require('../index.js');

// 记录顺序按题面：
// 1. 不写次数时的落点、10 个候选，以及落点与最后一个候选的两笔差；
// 2. 次数 0/10、次数 1、容差 1、次数 2；
// 3. mass 分量场景放在最后，并核对五处原件的横、竖坐标始终保留。
const MARKS = [
  { label: '甲', coordinates: [3.4, 36.2], mass: 1.2 },
  { label: '乙', coordinates: [8.1, 35.6], mass: 0 },
  { label: '丙', coordinates: [6.7, 40.8], mass: 3.4 },
  { label: '丁', coordinates: [11.2, 38.4], mass: 0.5 },
  { label: '戊', coordinates: [4.9, 39.1], mass: 2.2 }
];

const ORIGINAL_COORDINATES = MARKS.map((mark) => mark.coordinates);

const DEFAULT_POINT = [6.344417469636857, 38.342470738785174];
const DEFAULT_FIRST_CANDIDATE = [6.640235060881347, 38.13232424468599];
const DEFAULT_LAST_CANDIDATE = [6.345953582738594, 38.34122885497465];
const DEFAULT_CANDIDATES = [
  [6.640235060881347, 38.13232424468599],
  [6.519763967989555, 38.2087940853586],
  [6.4504615216053764, 38.25863152965325],
  [6.409119510503437, 38.29043758055141],
  [6.3838573752437355, 38.3105354609213],
  [6.368195496580934, 38.32318092347416],
  [6.35840549233973, 38.331126150562056],
  [6.352258727400142, 38.33611785818205],
  [6.348390563270927, 38.33925546068652],
  [6.345953582738594, 38.34122885497465]
];

const COUNT_ONE_POINT = [6.519763967989555, 38.2087940853586];
const COUNT_TWO_POINT = [6.4504615216053764, 38.25863152965325];

const WEIGHTED_POINT = [5.470525831012866, 39.04316629244002];
const WEIGHTED_FIRST_CANDIDATE = [5.860876909698606, 39.16614746080182];
const WEIGHTED_LAST_CANDIDATE = [5.479428245341504, 39.04333425341196];
const WEIGHTED_CANDIDATES = [
  [5.860876909698606, 39.16614746080182],
  [5.762705460899991, 39.09399018306114],
  [5.68358532015104, 39.06628276386958],
  [5.624759075867201, 39.05462053423112],
  [5.58126315863262, 39.04919122081608],
  [5.548763887630743, 39.046434475512115],
  [5.524168517057063, 39.044943900389626],
  [5.505336925322637, 39.04410411384253],
  [5.49077659401134, 39.043618816312225],
  [5.479428245341504, 39.04333425341196]
];

function makeFeatureCollection({ weighted = false } = {}) {
  return {
    type: 'FeatureCollection',
    features: MARKS.map(({ label, coordinates, mass }) => ({
      type: 'Feature',
      properties: weighted ? { label, mass } : { label },
      geometry: {
        type: 'Point',
        coordinates: [...coordinates]
      }
    }))
  };
}

const pointOf = (result) => result.geometry.coordinates;
const candidatesOf = (result) => result.properties.medianCandidates;
const containsPoint = (candidates, point) =>
  candidates.some(([x, y]) => x === point[0] && y === point[1]);

test('不写次数：记录默认落点、10 个候选以及与最后候选的两笔差', () => {
  const result = centerMedian(makeFeatureCollection(), {});
  const point = pointOf(result);
  const candidates = candidatesOf(result);

  assert.equal(result.geometry.type, 'Point');
  assert.deepStrictEqual(point, DEFAULT_POINT);
  assert.equal(candidates.length, 10);
  assert.deepStrictEqual(candidates, DEFAULT_CANDIDATES);
  assert.deepStrictEqual(candidates[0], DEFAULT_FIRST_CANDIDATE);
  assert.deepStrictEqual(candidates[9], DEFAULT_LAST_CANDIDATE);

  // 题面指定先记的两笔：落点减最后一个候选。
  assert.strictEqual(
    point[0] - candidates[9][0],
    -0.0015361131017366247
  );
  assert.strictEqual(
    point[1] - candidates[9][1],
    0.0012418838105219265
  );

  // 反向比较与题面文字一致：最后候选横更多，竖更少。
  assert.strictEqual(
    candidates[9][0] - point[0],
    0.0015361131017366247
  );
  assert.strictEqual(
    point[1] - candidates[9][1],
    0.0012418838105219265
  );

  // 第一个候选的两笔差。
  assert.strictEqual(
    point[0] - candidates[0][0],
    -0.29581759124448936
  );
  assert.strictEqual(
    point[1] - candidates[0][1],
    0.21014649409918462
  );

  // 候选个数和落点分开记；默认落点不在 10 个候选中。
  assert.equal(containsPoint(candidates, point), false);
});

test('次数 10 和次数 0 都保持默认落点与 10 个候选', () => {
  const byDefault = centerMedian(makeFeatureCollection(), {});
  const byTen = centerMedian(makeFeatureCollection(), { counter: 10 });
  const byZero = centerMedian(makeFeatureCollection(), { counter: 0 });

  for (const result of [byTen, byZero]) {
    assert.deepStrictEqual(pointOf(result), DEFAULT_POINT);
    assert.equal(candidatesOf(result).length, 10);
    assert.deepStrictEqual(candidatesOf(result), DEFAULT_CANDIDATES);
  }

  assert.strictEqual(
    pointOf(byTen)[0] - pointOf(byDefault)[0],
    0
  );
  assert.strictEqual(
    pointOf(byTen)[1] - pointOf(byDefault)[1],
    0
  );
  assert.strictEqual(
    pointOf(byZero)[0] - pointOf(byDefault)[0],
    0
  );
  assert.strictEqual(
    pointOf(byZero)[1] - pointOf(byDefault)[1],
    0
  );
});

test('次数 1：落点记录为第二个迭代点，候选只剩第一个', () => {
  const result = centerMedian(makeFeatureCollection(), { counter: 1 });
  const point = pointOf(result);
  const candidates = candidatesOf(result);

  assert.deepStrictEqual(point, COUNT_ONE_POINT);
  assert.equal(candidates.length, 1);
  assert.deepStrictEqual(candidates[0], DEFAULT_FIRST_CANDIDATE);

  // 迭代序列中，次数 1 的落点正是默认记录里的第二个候选。
  assert.deepStrictEqual(point, DEFAULT_CANDIDATES[1]);

  assert.strictEqual(
    point[0] - candidates[0][0],
    -0.12047109289179136
  );
  assert.strictEqual(
    point[1] - candidates[0][1],
    0.07646984067260831
  );

  // 题面方向：次数 1 落点横比第一候选少，竖比第一候选多。
  assert.strictEqual(
    candidates[0][0] - point[0],
    0.12047109289179136
  );
  assert.strictEqual(
    point[1] - candidates[0][1],
    0.07646984067260831
  );

  assert.equal(containsPoint(candidates, point), false);
});

test('容差记成 1：与次数 1 是同一落点，候选也是 1 个', () => {
  const byCountOne = centerMedian(makeFeatureCollection(), { counter: 1 });
  const byToleranceOne = centerMedian(makeFeatureCollection(), { tolerance: 1 });
  const byCountOneAndToleranceOne = centerMedian(
    makeFeatureCollection(),
    { counter: 1, tolerance: 1 }
  );

  for (const result of [byToleranceOne, byCountOneAndToleranceOne]) {
    assert.deepStrictEqual(pointOf(result), COUNT_ONE_POINT);
    assert.equal(candidatesOf(result).length, 1);
    assert.deepStrictEqual(candidatesOf(result)[0], DEFAULT_FIRST_CANDIDATE);
    assert.strictEqual(
      pointOf(result)[0] - pointOf(byCountOne)[0],
      0
    );
    assert.strictEqual(
      pointOf(result)[1] - pointOf(byCountOne)[1],
      0
    );
  }
});

test('次数 2：记录两个候选，第二个候选就是次数 1 的落点', () => {
  const result = centerMedian(makeFeatureCollection(), { counter: 2 });
  const point = pointOf(result);
  const candidates = candidatesOf(result);

  assert.deepStrictEqual(point, COUNT_TWO_POINT);
  assert.equal(candidates.length, 2);
  assert.deepStrictEqual(candidates, [
    DEFAULT_FIRST_CANDIDATE,
    COUNT_ONE_POINT
  ]);
  assert.deepStrictEqual(point, DEFAULT_CANDIDATES[2]);
  assert.equal(containsPoint(candidates, point), false);
});

test('mass 分量：加权落点放在最后，并记录首个和最后一个加权候选', () => {
  const unweighted = centerMedian(makeFeatureCollection(), {});
  const source = makeFeatureCollection({ weighted: true });
  const result = centerMedian(source, { weight: 'mass' });
  const point = pointOf(result);
  const candidates = candidatesOf(result);

  assert.deepStrictEqual(point, WEIGHTED_POINT);
  assert.equal(candidates.length, 10);
  assert.deepStrictEqual(candidates, WEIGHTED_CANDIDATES);
  assert.deepStrictEqual(candidates[0], WEIGHTED_FIRST_CANDIDATE);
  assert.deepStrictEqual(candidates[9], WEIGHTED_LAST_CANDIDATE);

  // 加权落点减不带分量的落点。
  assert.strictEqual(
    point[0] - pointOf(unweighted)[0],
    -0.8738916386239914
  );
  assert.strictEqual(
    point[1] - pointOf(unweighted)[1],
    0.700695553654846
  );
  assert.deepStrictEqual(pointOf(unweighted), DEFAULT_POINT);

  // 加权落点减最后一个加权候选。
  assert.strictEqual(
    point[0] - candidates[9][0],
    -0.00890241432863803
  );
  assert.strictEqual(
    point[1] - candidates[9][1],
    -0.00016796097194315962
  );

  assert.equal(containsPoint(candidates, point), false);

  // 五处记号的横、竖以及 mass 分量都仍在原件上。
  assert.deepStrictEqual(
    source.features.map((feature) => feature.geometry.coordinates),
    ORIGINAL_COORDINATES
  );
  assert.deepStrictEqual(
    source.features.map((feature) => feature.properties.label),
    ['甲', '乙', '丙', '丁', '戊']
  );
  assert.deepStrictEqual(
    source.features.map((feature) => feature.properties.mass),
    [1.2, 0, 3.4, 0.5, 2.2]
  );
  assert.deepStrictEqual(
    source.features[0].geometry.coordinates,
    [3.4, 36.2]
  );
  assert.deepStrictEqual(
    source.features[1].geometry.coordinates,
    [8.1, 35.6]
  );
});

test('多次调用后五处原件的横竖坐标仍然保留', () => {
  const source = makeFeatureCollection({ weighted: true });

  centerMedian(source, {});
  centerMedian(source, { counter: 0 });
  centerMedian(source, { counter: 1 });
  centerMedian(source, { counter: 2 });
  centerMedian(source, { tolerance: 1 });
  centerMedian(source, { weight: 'mass' });

  assert.deepStrictEqual(
    source.features.map((feature) => feature.geometry.coordinates),
    ORIGINAL_COORDINATES
  );
  assert.deepStrictEqual(
    source.features.map((feature) => feature.properties.mass),
    [1.2, 0, 3.4, 0.5, 2.2]
  );
});

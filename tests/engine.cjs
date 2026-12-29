const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync('src/engine.js', 'utf8');
const engine = vm.runInThisContext(
  '(() => {\n' + source +
  '\nreturn { sq, puzzles, move, pos, seed, legal, choices, play, unplay, result, state, choose }; })()',
  { filename: 'src/engine.js' }
);
const { sq, puzzles, move, pos, seed, legal, choices, play, unplay, result, state, choose } = engine;

assert.equal(sq.length, 91);
assert.equal(choices(seed(), 1).length, 12);
assert.equal(legal(seed(), 1, move('d4e5')), false);
assert.throws(() => state([move('d4f4'), move('d4g4')]), /Secuencia no válida/);

// En la ilustración, el mismo destino puede dar la victoria a cualquiera.
for (const [origin, winner] of [['d4', 2], ['f5', 1]]) {
  const b = new Int8Array(49);
  for (const point of ['a3', 'd4', 'b5', 'f5', 'b7', 'd7']) b[pos(point)] = 1;
  for (const point of ['b4', 'f4', 'b6', 'd6', 'a7']) b[pos(point)] = 2;
  const m = move(origin + 'd5');
  assert(legal(b, 1, m));
  play(b, 1, m);
  assert.equal(result(b, 1, m).win, winner);
}

// Una primera jugada fuerza la victoria si todas las defensas permiten ganarla.
function forcesWin(b, player, action, depth) {
  play(b, player, action);
  const end = result(b, player, action);
  const win = end ? end.win === player : depth > 1 && choices(b, 3 - player).every(reply => {
    play(b, 3 - player, reply);
    const response = result(b, 3 - player, reply);
    const wins = response ? response.win === player :
      choices(b, player).some(next => forcesWin(b, player, next, depth - 2));
    unplay(b, 3 - player, reply);
    return wins;
  });
  unplay(b, player, action);
  return win;
}

for (const z of puzzles) {
  const { b, p } = state(z.start);
  const solutions = choices(b, p).filter(m => forcesWin(b, p, m, z.sol.length));
  assert.deepEqual(solutions, [z.sol[0]], z.title);
  assert.equal(state([...z.start, ...z.sol]).end.win, p);
  console.log('Primera jugada ganadora única en «' + z.title + '».');
}

const gift = state([...puzzles[1].start, move('b6a6')]);
assert(gift.end.double);
assert.equal(gift.end.win, 1);
const trap = state([...puzzles[3].start, move('d1g1'), move('d1c1')]);
assert.equal(trap.end.win, 2);

for (const [level, count] of [[0, 60], [1, 60], [2, 4]]) {
  for (let i = 0; i < count; i++) {
    const b = seed();
    let p = 1;
    for (let k = 1; k <= 48; k++) {
      const m = choose(b, p, level, 160);
      assert(legal(b, p, m));
      play(b, p, m);
      assert.equal(b.filter(Boolean).length, 1 + k);
      assert.equal(b.filter(x => x === 1).length, 1 + Math.floor(k / 2));
      if (result(b, p, m)) break;
      assert(k < 48);
      p = 3 - p;
    }
  }
  console.log(count, 'partidas completadas en el nivel', level + 1);
}

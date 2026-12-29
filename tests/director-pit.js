// Run from the repository root with Node.js and Lua 5.1: node tests/director-pit.js
// Exercise the shipped functions without starting CSP or a browser.
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');

const root = 'apps/lua/paddock_cameras/';
const editor = readFileSync(root + 'web/editor.html', 'utf8');
const lua = readFileSync(root + 'paddock_cameras.lua', 'utf8');

function between(source, start, end) {
  const from = source.indexOf(start);
  const to = source.indexOf(end, from + start.length);
  assert.ok(from >= 0 && to > from, 'Cannot locate ' + start);
  return source.slice(from, to);
}

const model = runInNewContext([
  between(editor, 'const fmtN =', 'const KMH ='),
  between(editor, 'const KMH =', '\n'),
  between(editor, 'const S = {', 'function stamp('),
  between(editor, 'function ruleMatches(', 'function renderDirector('),
  '({ S, loadModel, serialize, ruleMatches })',
].join('\n'));

const checkLua = [
  'local CAMS, DIRECTOR, CAM_ALIASES, ac = {}, {}, {}, {log = function() end}',
  'io.load = function() return io.read("*a") end',
  between(lua, 'local function iniParse(', '\nloadConfig()'),
  between(lua, 'local function ruleMatches(', '\n    end') + '\n    end',
  `assert(loadConfig())
   local rule = DIRECTOR.rules[1]
   assert(rule.speedMin == 25 and table.concat(rule.pool, "|") == "T-Cam|Pit Cam")
   for _, inPit in ipairs({false, true}) do
     print(ruleMatches(rule, {inPit = inPit, speed = 30}))
   end`,
].join('\n');

for (const [value, expected] of [['', [true, true]], ['0', [true, false]], ['1', [false, true]]]) {
  const label = value === '' ? 'omitted' : 'IN_PIT=' + value;
  const entry = value === '' ? '' : label;
  model.loadModel('[RULE_0]\n' + entry + '\nSPEED_MIN=25\nPOOL=T-Cam|Pit Cam\n');
  const saved = model.serialize();
  model.loadModel(saved);
  const result = [false, true].map(pit => model.ruleMatches(model.S.rules[0], { pit, speed: 108 }));
  assert.deepEqual(result, expected, 'Editor: ' + label);
  const output = execFileSync(process.env.LUA || 'lua5.1', ['-e', checkLua], {
    input: saved, encoding: 'utf8', timeout: 5000,
  });
  assert.deepEqual(output.trim().split(/\s+/), expected.map(String), 'Lua: ' + label);
}
console.log('6/6 pit conditions agree after editor save and Lua reload.');

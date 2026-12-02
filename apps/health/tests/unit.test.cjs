const test = require('node:test');
const assert = require('node:assert/strict');

// 1. Volume Calculation Unit Test
function computeVolume(exercises) {
  let vol = 0;
  for (const ex of exercises || []) {
    for (const s of ex.sets || []) {
      if (s.completed && s.weight && s.actualReps) {
        vol += Number(s.weight) * Number(s.actualReps);
      }
    }
  }
  return vol;
}

test('Volume Calculation: accurately computes total kg across completed sets', () => {
  const exercises = [
    {
      sets: [
        { weight: 80, actualReps: 5, completed: true },   // 400
        { weight: 90, actualReps: 5, completed: true },   // 450
        { weight: 100, actualReps: 3, completed: false }  // uncompleted, excluded
      ]
    },
    {
      sets: [
        { weight: 32, actualReps: 10, completed: true }   // 320
      ]
    }
  ];
  assert.equal(computeVolume(exercises), 1170);
});

test('Volume Calculation: returns 0 when no sets are completed', () => {
  const exercises = [{ sets: [{ weight: 100, actualReps: 10, completed: false }] }];
  assert.equal(computeVolume(exercises), 0);
});

// 2. Time Formatting Unit Test
function formatTime(seconds) {
  const hrs = String(Math.floor(seconds / 3600)).padStart(2, '0');
  const mins = String(Math.floor((seconds % 3600) / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');
  return `${hrs}:${mins}:${secs}`;
}

test('Time Formatting: accurately formats seconds into HH:MM:SS', () => {
  assert.equal(formatTime(0), '00:00:00');
  assert.equal(formatTime(65), '00:01:05');
  assert.equal(formatTime(3665), '01:01:05');
  assert.equal(formatTime(7322), '02:02:02');
});

// 3. Zero Trust Email Authorization Unit Test
function isAuthorizedEmail(email) {
  if (!email || typeof email !== 'string') return false;
  const clean = email.trim().toLowerCase();
  return clean.endsWith('@gencdogus.net') && clean.length > '@gencdogus.net'.length;
}

test('Zero Trust Authorization: allows valid @gencdogus.net addresses and rejects outsiders', () => {
  assert.equal(isAuthorizedEmail('owner@gencdogus.net'), true);
  assert.equal(isAuthorizedEmail('admin@gencdogus.net'), true);
  assert.equal(isAuthorizedEmail('OWNER@GENCDOGUS.NET'), true); // case insensitivity

  assert.equal(isAuthorizedEmail('owner@gmail.com'), false);
  assert.equal(isAuthorizedEmail('attacker@evilgencdogus.net'), false);
  assert.equal(isAuthorizedEmail('@gencdogus.net'), false); // empty local-part
  assert.equal(isAuthorizedEmail(''), false);
  assert.equal(isAuthorizedEmail(null), false);
});

// 5. Postpone & Schedule Shift Engine Unit Tests
function shiftScheduleForward(fromDayKey, currentMapping) {
  const order = [1, 2, 3, 4, 5, 6, 0];
  const fromIdx = order.indexOf(Number(fromDayKey));
  if (fromIdx === -1) return currentMapping;

  const currentList = order.map(d => currentMapping[d]);
  const nextList = [...currentList];
  nextList[fromIdx] = '0';
  for (let i = fromIdx + 1; i < order.length; i++) {
    nextList[i] = currentList[i - 1];
  }
  const result = {};
  order.forEach((d, i) => {
    result[d] = nextList[i];
  });
  return result;
}

test('Schedule Shift: postponing Monday pushes Monday to Tuesday, and preserves all 6 workouts', () => {
  const defaultMapping = { 1: '1', 2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 0: '0' };
  const shifted = shiftScheduleForward(1, defaultMapping);

  // Monday becomes Rest
  assert.equal(shifted[1], '0');
  // Tuesday gets Monday's Push workout
  assert.equal(shifted[2], '1');
  // Wednesday gets Tuesday's Pull workout
  assert.equal(shifted[3], '2');
  // Thursday gets Wednesday's Cardio
  assert.equal(shifted[4], '3');
  // Friday gets Thursday's Legs
  assert.equal(shifted[5], '4');
  // Saturday gets Friday's Cardio
  assert.equal(shifted[6], '5');
  // Sunday absorbs Saturday's Upper workout (no workouts lost)
  assert.equal(shifted[0], '6');
});

test('Schedule Shift: postponing Wednesday leaves Monday/Tuesday intact and shifts Wed-Sun', () => {
  const defaultMapping = { 1: '1', 2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 0: '0' };
  const shifted = shiftScheduleForward(3, defaultMapping);

  assert.equal(shifted[1], '1'); // Mon untouched
  assert.equal(shifted[2], '2'); // Tue untouched
  assert.equal(shifted[3], '0'); // Wed is now Rest
  assert.equal(shifted[4], '3'); // Thu gets Wed Cardio
  assert.equal(shifted[5], '4'); // Fri gets Thu Legs
  assert.equal(shifted[6], '5'); // Sat gets Fri Cardio
  assert.equal(shifted[0], '6'); // Sun gets Sat Upper
});

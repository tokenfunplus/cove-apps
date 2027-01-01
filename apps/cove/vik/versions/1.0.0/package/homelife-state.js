import { householdPaths } from './cabin-paths.js';
import { layout } from './cabin-layout.js';
import { restHours } from './wander.js';

const { PI, hypot, atan2 } = Math;
export const meals = [
  [6.25, 7, 7.75],
  [12.25, 13, 13.75],
  [18.25, 19, 20.25],
];
function mealAt(hour) {
  for (const meal of meals) if (hour >= meal[0] && hour < meal[2]) return meal;
}

export function mealPeriod(climate) {
  const meal = mealAt(climate?.hour);
  return meal ? (climate.hour < meal[1] ? 'cook' : 'eat') : '';
}

// Indoor paths follow the aisle around the dining table. Measure their
// progress in clock minutes so a rest, save or frame drop gives the same
// positions to both the interaction prompts and the character render.
function walk(path, elapsed, reverse = false) {
  let distance = Math.max(0, elapsed) * 1.46;
  for (let i = 1; i < path.length; ++i) {
    const start = path[i - 1],
      end = path[i];
    const dx = end.x - start.x,
      dz = end.z - start.z;
    const length = hypot(dx, dz);
    if (distance < length) {
      const ratio = reverse ? 1 - distance / length : distance / length;
      return {
        x: start.x + dx * ratio,
        z: start.z + dz * ratio,
        yaw: reverse ? atan2(-dx, dz) : atan2(dx, -dz),
        activity: 'walk',
      };
    }
    distance -= length;
  }
}

function atHome(p, house, furniture, person, slot) {
  const { beds, seats, counter } = furniture;
  const { hour, minutes } = p.climate;
  const seat = seats[slot],
    bed = beds[slot];
  const local = person.local && p.locals[person.id];
  const entry = local?.homeEntry;
  const { door, fireside, desk, toBed, toStove, toSeat, fromStove, fromSeat } = householdPaths(
    house,
    furniture,
  )[slot];
  const seated = { x: seat.x, z: seat.z, yaw: seat.yaw };
  const host = counter && !local;
  const meal = mealAt(hour);
  if (restHours(p.climate)) {
    const approach =
      hour < 6
        ? walk(toBed, (6 - hour) * 60, true)
        : walk(toBed, local && entry != null ? minutes - entry : (hour - 21) * 60);
    return approach || { x: bed.x, z: bed.z, yaw: PI - bed.angle, activity: 'sleep' };
  }
  if (host) return { ...desk, activity: 'serve' };
  if (meal) {
    const cook = house.people.findIndex((a) => !counter || a.local) === slot;
    const arrival = entry != null && walk(cook ? toStove : toSeat, minutes - entry);
    if (arrival) return arrival;
    if (hour < meal[1]) {
      if (!cook) return { ...seated, activity: 'work' };
      const reaching = !local && walk(fromSeat, (hour - meal[0]) * 60);
      return reaching || { ...fireside, activity: 'cook' };
    }
    const reachTable = cook && walk(fromStove, (hour - meal[1]) * 60);
    const leaving = local && walk(toSeat, (meal[2] - hour) * 60, true);
    return reachTable || leaving || { ...seated, activity: 'eat' };
  }
  if (local) return { ...door, yaw: PI, activity: 'walk' };
  return { ...seated, activity: 'work' };
}

export function residentsAt(p, house) {
  const people = [];
  const furniture = layout(house);
  house.people.forEach((person, slot) => {
    if (person.local && !(p.locals[person.id].inside > 0.5)) return;
    people.push({ ...person, slot, ...atHome(p, house, furniture, person, slot) });
  });
  return people;
}

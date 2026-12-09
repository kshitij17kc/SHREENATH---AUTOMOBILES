import * as migration_20261208_231555_initial from './20261208_231555_initial';
import * as migration_20261208_234156_pickup_and_drop from './20261208_234156_pickup_and_drop';
import * as migration_20261209_000008_booking_pickup from './20261209_000008_booking_pickup';

export const migrations = [
  {
    up: migration_20261208_231555_initial.up,
    down: migration_20261208_231555_initial.down,
    name: '20261208_231555_initial',
  },
  {
    up: migration_20261208_234156_pickup_and_drop.up,
    down: migration_20261208_234156_pickup_and_drop.down,
    name: '20261208_234156_pickup_and_drop',
  },
  {
    up: migration_20261209_000008_booking_pickup.up,
    down: migration_20261209_000008_booking_pickup.down,
    name: '20261209_000008_booking_pickup'
  },
];

import { DevilFlag1Event } from './DevilFlag1Event';
import { DevilFlag2Event } from './DevilFlag2Event';
import { DevilFlag3Event } from './DevilFlag3Event';
import { HangedManFlagEvent } from './HangedManFlagEvent';
import { HierophantFlagEvent } from './HierophantFlagEvent';
import { JusticeFlag1Event } from './JusticeFlag1Event';
import { JusticeFlag2Event } from './JusticeFlag2Event';
import { JusticeFlag3Event } from './JusticeFlag3Event';
import { MoonFlagEvent } from './MoonFlagEvent';
import { TowerFlag2Event } from './TowerFlag2Event';
import { TowerFlagEvent } from './TowerFlagEvent';
import { FlagEventsNames } from './types';

export const FlagEvents = {
  [FlagEventsNames.MoonFlag]: MoonFlagEvent,
  [FlagEventsNames.TowerFlag]: TowerFlagEvent,
  [FlagEventsNames.TowerFlag2]: TowerFlag2Event,
  [FlagEventsNames.JusticeFlag1]: JusticeFlag1Event,
  [FlagEventsNames.JusticeFlag2]: JusticeFlag2Event,
  [FlagEventsNames.JusticeFlag3]: JusticeFlag3Event,
  [FlagEventsNames.HangedManFlag]: HangedManFlagEvent,
  [FlagEventsNames.HierophantFlag]: HierophantFlagEvent,
  [FlagEventsNames.DevilFlag1]: DevilFlag1Event,
  [FlagEventsNames.DevilFlag2]: DevilFlag2Event,
  [FlagEventsNames.DevilFlag3]: DevilFlag3Event,
} as const;

export type FlagEventsType = (typeof FlagEvents)[keyof typeof FlagEvents];

export { MoonFlagEvent } from './MoonFlagEvent';
export { TowerFlagEvent } from './TowerFlagEvent';
export { TowerFlag2Event } from './TowerFlag2Event';
export { HangedManFlagEvent } from './HangedManFlagEvent';
export { HierophantFlagEvent } from './HierophantFlagEvent';
export { DevilFlag1Event } from './DevilFlag1Event';
export { DevilFlag2Event } from './DevilFlag2Event';
export { DevilFlag3Event } from './DevilFlag3Event';
export { JusticeFlag1Event } from './JusticeFlag1Event';
export { JusticeFlag2Event } from './JusticeFlag2Event';
export { JusticeFlag3Event } from './JusticeFlag3Event';
export { FlagEventsNames, type FlagEventsNamesType } from './types';

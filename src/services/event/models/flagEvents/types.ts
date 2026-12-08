export const FlagEventsNames = {
  MoonFlag: 'MoonFlagEvent',
  TowerFlag: 'TowerFlagEvent',
  TowerFlag2: 'TowerFlag2Event',
  JusticeFlag1: 'JusticeFlag1Event',
  JusticeFlag2: 'JusticeFlag2Event',
  JusticeFlag3: 'JusticeFlag3Event',
  HangedManFlag: 'HangedManFlagEvent',
  HierophantFlag: 'HierophantFlagEvent',
  DevilFlag1: 'DevilFlag1Event',
  DevilFlag2: 'DevilFlag2Event',
  DevilFlag3: 'DevilFlag3Event',
} as const;

export type FlagEventsNamesType = (typeof FlagEventsNames)[keyof typeof FlagEventsNames];

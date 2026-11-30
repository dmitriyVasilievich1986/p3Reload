import dayjs from 'dayjs';

import { Card } from '@components/card';
import { LabelRow, CheckboxRow } from '@components/row';
import { Arcanas } from '@constants/arcanas';
import { DayOfWeek } from '@constants/dayOfWeek';
import { Flags } from '@constants/flags';
import { Districts } from '@constants/places';
import { socialLinkFullNames } from '@constants/socialLinkNames';
import {
  CharacterStatsAvailability,
  DateAvailability,
  DayOfWeekAvailability,
  IsEventInHistoryAvailability,
  SocialLinkLevelAvailability,
} from '@services/availability';
import { BaseEvent } from '@services/event/base';
import { CharacterStatsNames } from '@services/stats/characterStats/types';

import { FlagEventsNames, type FlagEventsNamesType } from './types';

import type { AvailabilityBase, IsAvailableProps } from '@services/availability';
import type { EventProps } from '@services/event/types';
import type { Stats } from '@services/stats/stats';

export class DevilFlag1Event extends BaseEvent {
  static readonly name: FlagEventsNamesType = FlagEventsNames.DevilFlag1;

  static readonly header: string = 'Devil [Prerequisites]';

  static readonly availabilities: AvailabilityBase[] = [
    new IsEventInHistoryAvailability({ name: Flags.DevilFlag1, isInHistory: false }),
    new SocialLinkLevelAvailability({ name: Arcanas.Hermit, operator: 'ge', level: 4 }),
    new CharacterStatsAvailability({ name: CharacterStatsNames.Charm, operator: 'ge', level: 4 }),
    new DateAvailability({ operator: 'ge', value: dayjs('2009-05-16') }),
    new DayOfWeekAvailability({
      daysOfWeek: [DayOfWeek.Tuesday, DayOfWeek.Saturday],
    }),
  ];

  constructor(props: EventProps) {
    super({ ...props, skipCheck: false, isChangeable: false });
  }

  calculateStats(this: DevilFlag1Event, _props: IsAvailableProps): Stats {
    const additionalStats = this.stats.additionalStats.addEvent(Flags.DevilFlag1);
    return this.stats.updateAdditionalStats(additionalStats);
  }

  render(this: DevilFlag1Event, props: IsAvailableProps): React.ReactNode {
    const constructor = this.constructor as typeof DevilFlag1Event;
    return (
      <Card
        key={`${constructor.name}-${props.time}`}
        isSelectable={this.isChangeable}
        time={props.time}
        body={
          <>
            <LabelRow key="name" label="Name:" text={socialLinkFullNames.Devil} />
            <LabelRow key="district" label="District:" text={Districts.PaulowniaMall} />
            <CheckboxRow key="devilFlag1" text={`Give ${socialLinkFullNames.Devil} ¥20,000.`} />
          </>
        }
        header={constructor.header}
      />
    );
  }
}

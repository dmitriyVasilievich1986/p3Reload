import { Card } from '@components/card';
import { LabelRow, CheckboxRow } from '@components/row';
import { DayOfWeek } from '@constants/dayOfWeek';
import { Flags } from '@constants/flags';
import { Districts } from '@constants/places';
import { socialLinkFullNames } from '@constants/socialLinkNames';
import { DayOfWeekAvailability, IsEventInHistoryAvailability } from '@services/availability';
import { BaseEvent } from '@services/event/base';

import { FlagEventsNames, type FlagEventsNamesType } from './types';

import type { AvailabilityBase, IsAvailableProps } from '@services/availability';
import type { EventProps } from '@services/event/types';
import type { Stats } from '@services/stats/stats';

export class DevilFlag3Event extends BaseEvent {
  static readonly name: FlagEventsNamesType = FlagEventsNames.DevilFlag3;

  static readonly header: string = 'Devil [Prerequisites]';

  static readonly availabilities: AvailabilityBase[] = [
    new IsEventInHistoryAvailability({ name: Flags.DevilFlag2, isInHistory: true }),
    new IsEventInHistoryAvailability({ name: Flags.DevilFlag3, isInHistory: false }),
    new DayOfWeekAvailability({
      daysOfWeek: [DayOfWeek.Tuesday, DayOfWeek.Saturday],
    }),
  ];

  constructor(props: EventProps) {
    super({ ...props, skipCheck: false, isChangeable: false });
  }

  calculateStats(this: DevilFlag3Event, _props: IsAvailableProps): Stats {
    const additionalStats = this.stats.additionalStats.addEvent(Flags.DevilFlag3);
    return this.stats.updateAdditionalStats(additionalStats);
  }

  render(this: DevilFlag3Event, props: IsAvailableProps): React.ReactNode {
    const constructor = this.constructor as typeof DevilFlag3Event;
    return (
      <Card
        key={`${constructor.name}-${props.time}`}
        isSelectable={this.isChangeable}
        time={props.time}
        body={
          <>
            <LabelRow key="name" label="Name:" text={socialLinkFullNames.Devil} />
            <LabelRow key="district" label="District:" text={Districts.PaulowniaMall} />
            <CheckboxRow key="devilFlag3" text={`Give ${socialLinkFullNames.Devil} ¥10,000.`} />
          </>
        }
        header={constructor.header}
      />
    );
  }
}

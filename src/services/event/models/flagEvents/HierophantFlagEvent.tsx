import dayjs from 'dayjs';

import { Card } from '@components/card';
import { LabelRow, CheckboxRow } from '@components/row';
import { DayOfWeek } from '@constants/dayOfWeek';
import { Flags } from '@constants/flags';
import { Places } from '@constants/places';
import { socialLinkFullNames } from '@constants/socialLinkNames';
import {
  DateAvailability,
  DayOfWeekAvailability,
  IsEventInHistoryAvailability,
} from '@services/availability';
import { BaseEvent } from '@services/event/base';

import { FlagEventsNames, type FlagEventsNamesType } from './types';

import type { AvailabilityBase, IsAvailableProps } from '@services/availability';
import type { EventProps } from '@services/event/types';
import type { Stats } from '@services/stats/stats';

export class HierophantFlagEvent extends BaseEvent {
  static readonly name: FlagEventsNamesType = FlagEventsNames.HierophantFlag;

  static readonly header: string = 'Hierophant [Prerequisites]';

  static readonly availabilities: AvailabilityBase[] = [
    new IsEventInHistoryAvailability({ name: Flags.HierophantFlag, isInHistory: false }),
    new DateAvailability({ operator: 'ge', value: dayjs('2009-04-25') }),
    new DayOfWeekAvailability({
      daysOfWeek: [
        DayOfWeek.Tuesday,
        DayOfWeek.Wednesday,
        DayOfWeek.Thursday,
        DayOfWeek.Friday,
        DayOfWeek.Saturday,
        DayOfWeek.Sunday,
      ],
    }),
  ];

  constructor(props: EventProps) {
    super({ ...props, skipCheck: false, isChangeable: false });
  }

  calculateStats(this: HierophantFlagEvent, _props: IsAvailableProps): Stats {
    const additionalStats = this.stats.additionalStats.addEvent(Flags.HierophantFlag);
    return this.stats.updateAdditionalStats(additionalStats);
  }

  render(this: HierophantFlagEvent, props: IsAvailableProps): React.ReactNode {
    const constructor = this.constructor as typeof HierophantFlagEvent;
    return (
      <Card
        key={`${constructor.name}-${props.time}`}
        isSelectable={this.isChangeable}
        time={props.time}
        body={
          <>
            <LabelRow key="name" label="Name:" text={socialLinkFullNames.Hierophant} />
            <LabelRow key="place" label="Place:" text={Places.BookwormsUsedBooks} />
            <CheckboxRow key="talk" text="Enter Bookworms bookstore to talk to them." />
            <CheckboxRow
              key="persimmonLeaf"
              text="Retrieve a Persimmon Leaf from Gekkoukan High School, Corridor."
            />
          </>
        }
        header={constructor.header}
      />
    );
  }
}

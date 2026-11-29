import { Card } from '@components/card';
import { LabelRow, CheckboxRow, TextRow } from '@components/row';
import { Separator } from '@components/separator';
import { Arcanas } from '@constants/arcanas';
import { DayOfWeek } from '@constants/dayOfWeek';
import { Flags } from '@constants/flags';
import { Places, Districts } from '@constants/places';
import { socialLinkFullNames } from '@constants/socialLinkNames';
import {
  ExamAvailability,
  DayOffAvailability,
  DayOfWeekAvailability,
  IsEventInHistoryAvailability,
  SocialLinkLevelAvailability,
} from '@services/availability';
import { BaseEvent } from '@services/event/base';

import { FlagEventsNames, type FlagEventsNamesType } from './types';

import type { AvailabilityBase, IsAvailableProps } from '@services/availability';
import type { EventProps } from '@services/event/types';
import type { Stats } from '@services/stats/stats';

export class TowerFlagEvent extends BaseEvent {
  static readonly name: FlagEventsNamesType = FlagEventsNames.TowerFlag;

  static readonly header: string = 'Tower [Prerequisites]';

  static readonly availabilities: AvailabilityBase[] = [
    new IsEventInHistoryAvailability({ name: Flags.TowerFlag, isInHistory: false }),
    new SocialLinkLevelAvailability({ name: Arcanas.Strength, operator: 'ge', level: 4 }),
    new ExamAvailability({ isAvailableOnAnExamDay: false }),
    new DayOffAvailability({ isAvailableOnADayOff: false }),
    new DayOfWeekAvailability({
      daysOfWeek: [DayOfWeek.Wednesday, DayOfWeek.Saturday],
    }),
  ];

  constructor(props: EventProps) {
    super({ ...props, skipCheck: false, isChangeable: false });
  }

  calculateStats(this: TowerFlagEvent, _props: IsAvailableProps): Stats {
    const additionalStats = this.stats.additionalStats.addEvent(Flags.TowerFlag);
    return this.stats.updateAdditionalStats(additionalStats);
  }

  render(this: TowerFlagEvent, props: IsAvailableProps): React.ReactNode {
    const constructor = this.constructor as typeof TowerFlagEvent;
    return (
      <Card
        key={`${constructor.name}-${props.time}`}
        isSelectable={this.isChangeable}
        time={props.time}
        body={
          <>
            <LabelRow key="district" label="District:" text={Districts.GekkoukanHighSchool} />
            <LabelRow key="place" label="Place:" text={Places.Classroom2FHallway} />
            <CheckboxRow
              key="towerFlag"
              text={`Talk to "${socialLinkFullNames.Strength}" about Strange Monk`}
            />
            <Separator className="my-2" />
            <LabelRow key="district-bar" label="District:" text={Districts.PaulowniaMall} />
            <LabelRow key="place-bar" label="Place:" text={Places.ClubEscapade} />
            <TextRow text="Talk to the monk located upstairs; he wants his booze. Talk to the bartender downstairs and get the order of the drinks right to start the social link. The drink order is:" />
            <CheckboxRow key="Margarita" text="Margarita." />
            <CheckboxRow key="BloodyMary" text="Bloody Mary." />
            <CheckboxRow key="Screwdriver" text="Screwdriver." />
            <CheckboxRow key="OolongTea" text="Oolong Tea." />
          </>
        }
        header={constructor.header}
      />
    );
  }
}

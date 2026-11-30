import { Card } from '@components/card';
import { LabelRow, CheckboxRow, TextRow } from '@components/row';
import { Arcanas } from '@constants/arcanas';
import { DayOfWeek } from '@constants/dayOfWeek';
import { Flags } from '@constants/flags';
import { Places, Districts } from '@constants/places';
import { Times } from '@constants/times';
import {
  CharacterStatsAvailability,
  DayOfWeekAvailability,
  IsEventInHistoryAvailability,
  SocialLinkLevelAvailability,
  TimeAvailability,
} from '@services/availability';
import { BaseEvent } from '@services/event/base';
import { CharacterStatsNames } from '@services/stats/characterStats';

import { FlagEventsNames, type FlagEventsNamesType } from './types';

import type { AvailabilityBase, IsAvailableProps } from '@services/availability';
import type { EventProps } from '@services/event/types';
import type { Stats } from '@services/stats/stats';

/**
 * Second Tower prerequisite: get the monk his drinks at Club Escapade.
 * Requires TowerFlagEvent and otherwise mirrors the Tower social link's
 * availability, but in the Evening Free Time slot right before it.
 */
export class TowerFlag2Event extends BaseEvent {
  static readonly name: FlagEventsNamesType = FlagEventsNames.TowerFlag2;

  static readonly header: string = 'Tower [Prerequisites]';

  static readonly availabilities: AvailabilityBase[] = [
    new IsEventInHistoryAvailability({ name: Flags.TowerFlag, isInHistory: true }),
    new IsEventInHistoryAvailability({ name: Flags.TowerFlag2, isInHistory: false }),
    new SocialLinkLevelAvailability({ name: Arcanas.Strength, operator: 'ge', level: 4 }),
    new SocialLinkLevelAvailability({ name: Arcanas.Tower, operator: 'lt', level: 10 }),
    new TimeAvailability({ times: [Times.EveningFreeTime] }),
    new CharacterStatsAvailability({
      level: 2,
      name: CharacterStatsNames.Courage,
      operator: 'ge',
    }),
    new DayOfWeekAvailability({
      daysOfWeek: [DayOfWeek.Thursday, DayOfWeek.Friday, DayOfWeek.Saturday, DayOfWeek.Sunday],
    }),
  ];

  constructor(props: EventProps) {
    super({ ...props, skipCheck: false, isChangeable: false });
  }

  calculateStats(this: TowerFlag2Event, _props: IsAvailableProps): Stats {
    const additionalStats = this.stats.additionalStats.addEvent(Flags.TowerFlag2);
    return this.stats.updateAdditionalStats(additionalStats);
  }

  render(this: TowerFlag2Event, props: IsAvailableProps): React.ReactNode {
    const constructor = this.constructor as typeof TowerFlag2Event;
    return (
      <Card
        key={`${constructor.name}-${props.time}`}
        isSelectable={this.isChangeable}
        time={props.time}
        body={
          <>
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

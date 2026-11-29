import dayjs from 'dayjs';

import { Arcanas, type ArcanasType } from '@constants/arcanas';
import { DayOfWeek } from '@constants/dayOfWeek';
import { Flags } from '@constants/flags';
import { Places, Districts } from '@constants/places';
import { socialLinkFullNames } from '@constants/socialLinkNames';
import { Times } from '@constants/times';
import {
  type AvailabilityBase,
  TimeAvailability,
  IsLevelUpAvailable,
  DayOfWeekAvailability,
  DateAvailability,
  IsEventInHistoryAvailability,
} from '@services/availability';
import { SocialLinkLevel } from '@services/stats';

import { SocialLinkEventBase } from '../base';
import data from './data.json';

export class HierophantEvent extends SocialLinkEventBase {
  /** Arcana identifier for this social link. */
  static readonly name: ArcanasType = Arcanas.Hierophant;
  /** Display name shown in the event card. */
  static readonly socialLinkName: string = socialLinkFullNames.Hierophant;
  /** Location label shown in the event card. */
  static readonly place: string = Places.BookwormsUsedBooks;
  /** District label shown in the event card. */
  static readonly district: string = Districts.PortIslandStation;

  static readonly levels = data.map((l) => new SocialLinkLevel(l));

  static readonly availabilities: AvailabilityBase[] = [
    new IsEventInHistoryAvailability({
      name: Flags.HierophantFlag,
      isInHistory: true,
      previousDay: true,
    }),
    new IsLevelUpAvailable({ name: Arcanas.Hierophant, isLevelUpAvailable: true }),
    new DateAvailability({ operator: 'gt', value: dayjs('2009-04-25') }),
    new TimeAvailability({ times: [Times.Day] }),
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
}

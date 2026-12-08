export type StatPointsTooltipRow = {
  label: string;
  value: string;
};

const POINTS_UNIT = 'pts.';

function formatPoints(points: number): string {
  return `${points} ${POINTS_UNIT}`;
}

/**
 * Builds label/value rows for a stat-badge tooltip.
 *
 * `isNewLevel` is meant for social links only: their points reset on level
 * up, so when it's true the previous points are shown as 0 (e.g. "0 -> 5 pts.")
 * instead of the previous level's total.
 */
export function getStatPointsTooltipRows(
  currentPoints: number,
  pointsToNextLevel: number | null,
  previousPoints?: number,
  isNewLevel = false
): StatPointsTooltipRow[] {
  const nextLabel = pointsToNextLevel == null ? 'max' : formatPoints(pointsToNextLevel);
  const pointsLeft = pointsToNextLevel == null ? 0 : Math.max(0, pointsToNextLevel - currentPoints);
  const shownPreviousPoints = isNewLevel ? 0 : previousPoints;
  const currentValue =
    shownPreviousPoints != null && shownPreviousPoints !== currentPoints
      ? `${shownPreviousPoints} -> ${formatPoints(currentPoints)}`
      : formatPoints(currentPoints);

  return [
    { label: 'Current', value: currentValue },
    { label: 'Next', value: nextLabel },
    { label: 'Left', value: formatPoints(pointsLeft) },
  ];
}

export const SeparatorPositions = {
  left: 'left',
  center: 'center',
  right: 'right',
} as const;

export type SeparatorPosition = (typeof SeparatorPositions)[keyof typeof SeparatorPositions];

export type SeparatorProps = {
  label?: string;
  position?: SeparatorPosition;
  className?: string;
};

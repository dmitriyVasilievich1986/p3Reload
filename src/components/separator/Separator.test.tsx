import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { Separator } from './Separator';
import { SeparatorPositions } from './types';

describe('Separator', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders a plain line when no label is given', () => {
    render(<Separator />);

    const separator = screen.getByRole('separator');

    expect(separator).toHaveClass('h-px');
    expect(separator).toBeEmptyDOMElement();
  });

  it('renders the label on the line', () => {
    render(<Separator label="Evening" />);

    expect(screen.getByRole('separator', { name: 'Evening' })).toBeInTheDocument();
    expect(screen.getByText('Evening')).toBeInTheDocument();
  });

  it('centers the label by default', () => {
    render(<Separator label="Centered" />);

    expect(screen.getByTestId('separator-line-before')).toHaveClass('flex-1');
    expect(screen.getByTestId('separator-line-after')).toHaveClass('flex-1');
  });

  it('places the label on the left', () => {
    render(<Separator label="Left" position={SeparatorPositions.left} />);

    expect(screen.getByTestId('separator-line-before')).toHaveClass('w-4');
    expect(screen.getByTestId('separator-line-after')).toHaveClass('flex-1');
  });

  it('places the label on the right', () => {
    render(<Separator label="Right" position={SeparatorPositions.right} />);

    expect(screen.getByTestId('separator-line-before')).toHaveClass('flex-1');
    expect(screen.getByTestId('separator-line-after')).toHaveClass('w-4');
  });

  it('includes dark-mode classes', () => {
    render(<Separator />);

    expect(screen.getByRole('separator')).toHaveClass('dark:bg-slate-700');
  });
});

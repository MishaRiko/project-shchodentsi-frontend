import type { ComponentPropsWithoutRef } from 'react';

type IconName =
  | 'arrow-back'
  | 'arrow-forward'
  | 'balance'
  | 'bookmark'
  | 'chevron-left'
  | 'chevron-right'
  | 'close'
  | 'edit'
  | 'facebook'
  | 'instagram'
  | 'keyboard-arrow-down'
  | 'keyboard-arrow-up'
  | 'logout'
  | 'menu'
  | 'steps'
  | 'x'
  | 'youtube';

type IconProps = Pick<
  ComponentPropsWithoutRef<'svg'>,
  'className' | 'width' | 'height' | 'viewBox'
> & {
  name: IconName;
  size?: number;
  label?: string;
};

export default function Icon({
  name,
  size = 24,
  width = size,
  height = size,
  viewBox = '0 0 24 24',
  className,
  label,
}: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox={viewBox}
      className={className}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <use href={`/icons/sprite.svg#${name}`} width={24} height={24} />
    </svg>
  );
}

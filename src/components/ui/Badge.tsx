import React from 'react';

type BadgeVariant = 'green' | 'yellow' | 'red' | 'blue' | 'purple' | 'gray' | 'orange';

const variantMap: Record<BadgeVariant, string> = {
  green:  'badge-green',
  yellow: 'badge-yellow',
  red:    'badge-red',
  blue:   'badge-blue',
  purple: 'badge-purple',
  gray:   'badge-gray',
  orange: 'badge-orange',
};

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
}

export function Badge({ variant = 'gray', children }: BadgeProps) {
  return <span className={variantMap[variant]}>{children}</span>;
}

import React from 'react';

export function Spinner({ size = 24 }: { size?: number }) {
  return (
    <div
      className="border-2 border-gray-200 border-t-brand-blue rounded-full animate-spin"
      style={{ width: size, height: size }}
    />
  );
}

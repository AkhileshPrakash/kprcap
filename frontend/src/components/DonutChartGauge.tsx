import React from 'react';

interface DonutChartGaugeProps {
  percentage: number;
  label: string;
  size?: 'large' | 'small';
  color?: string;
  textColor?: string;
}

export const DonutChartGauge: React.FC<DonutChartGaugeProps> = ({
  percentage,
  label,
  size = 'small',
  color,
  textColor = 'text-white',
}) => {
  const isLarge = size === 'large';
  const diameter = isLarge ? 140 : 80;
  const strokeWidth = isLarge ? 12 : 7;
  const radius = (diameter - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  // Determine dynamic color based on thresholds if color not explicitly passed
  let gaugeColor = color;
  if (!gaugeColor) {
    if (percentage >= 75) gaugeColor = '#38a169'; // Green
    else if (percentage >= 65) gaugeColor = '#dd6b20'; // Orange
    else gaugeColor = '#e53e3e'; // Red
  }

  return (
    <div className="flex flex-col items-center justify-center my-1">
      <div className="relative flex items-center justify-center" style={{ width: diameter, height: diameter }}>
        <svg width={diameter} height={diameter} className="transform -rotate-90">
          {/* Background circle track */}
          <circle
            cx={diameter / 2}
            cy={diameter / 2}
            r={radius}
            stroke="#2d3748"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          {/* Foreground colored ring */}
          <circle
            cx={diameter / 2}
            cy={diameter / 2}
            r={radius}
            stroke={gaugeColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            className="transition-all duration-700 ease-out"
          />
        </svg>

        {/* Center Percentage Text */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span
            className={`font-extrabold ${textColor} ${
              isLarge ? 'text-2xl' : 'text-xs'
            }`}
          >
            {percentage}%
          </span>
        </div>
      </div>

      {/* Label underneath */}
      <span
        className={`mt-1.5 font-semibold text-center ${
          isLarge ? 'text-sm text-gray-100' : 'text-xs text-gray-300'
        }`}
      >
        {label}
      </span>
    </div>
  );
};

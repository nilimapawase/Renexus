import React from 'react';
import { scaleLinear } from 'd3-scale';
import { interpolateRdYlGn } from 'd3-scale-chromatic';
import { WorkloadData } from '../../../types';

interface HeatMapProps {
  data: WorkloadData[];
}

export const HeatMap: React.FC<HeatMapProps> = ({ data }) => {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  const members = Array.from(new Set(data.map((d) => d.member)));
  
  const colorScale = scaleLinear<number>()
    .domain([0, 8])
    .range([0, 1]);

  const getColor = (value: number) => {
    return interpolateRdYlGn(colorScale(value));
  };

  return (
    <div className="w-full h-full">
      <div className="grid grid-cols-[auto_1fr] gap-2">
        {/* Day labels */}
        <div className="grid grid-rows-[auto_1fr] gap-2">
          <div className="h-8" /> {/* Spacer for alignment */}
          {members.map((member) => (
            <div
              key={member}
              className="text-sm text-gray-600 flex items-center"
            >
              {member}
            </div>
          ))}
        </div>

        {/* Heat map grid */}
        <div className="grid grid-cols-5 gap-1">
          {/* Day headers */}
          {days.map((day) => (
            <div
              key={day}
              className="text-sm text-gray-600 text-center h-8 flex items-center justify-center"
            >
              {day}
            </div>
          ))}

          {/* Heat map cells */}
          {members.map((member) =>
            days.map((day) => {
              const cellData = data.find(
                (d) => d.member === member && d.day === day
              );
              const value = cellData?.value || 0;

              return (
                <div
                  key={`${member}-${day}`}
                  className="aspect-square rounded-sm"
                  style={{
                    backgroundColor: getColor(value),
                  }}
                  title={`${member}: ${value} hours`}
                />
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}; 
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { useRef, useEffect } from 'react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface BarChartProps {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    backgroundColor: string | string[];
  }[];
  title?: string;
  yAxisLabel?: string;
  stacked?: boolean;
  enablePan?: boolean;
  onBarClick?: (index: number) => void;
  onHover?: (index: number | null) => void;
  highlightIndex?: number | null;
}

export default function BarChart({
  labels,
  datasets,
  title,
  yAxisLabel,
  stacked,
  onBarClick,
  onHover,
  highlightIndex,
}: BarChartProps) {
  const chartRef = useRef<ChartJS<'bar'>>(null);
  const lastHighlightRef = useRef<number | null>(null);

  // Sync highlight from external state (without causing re-render loops)
  useEffect(() => {
    const chart = chartRef.current;
    if (!chart || highlightIndex === lastHighlightRef.current) return;

    lastHighlightRef.current = highlightIndex ?? null;

    if (highlightIndex !== null && highlightIndex !== undefined && highlightIndex >= 0) {
      chart.setActiveElements([{ datasetIndex: 0, index: highlightIndex }]);
    } else {
      chart.setActiveElements([]);
    }
    chart.update('none');
  }, [highlightIndex]);

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    onHover: (_e: unknown, elements: { index: number }[]) => {
      if (!onHover) return;
      const newIndex = elements.length > 0 ? elements[0].index : null;
      // Only call if changed to prevent loops
      if (newIndex !== lastHighlightRef.current) {
        onHover(newIndex);
      }
    },
    onClick: onBarClick
      ? (_e: unknown, elements: { index: number }[]) => {
          if (elements.length > 0) onBarClick(elements[0].index);
        }
      : undefined,
    plugins: {
      legend: {
        display: datasets.length > 1,
        labels: { color: '#9ca3af' },
      },
      title: {
        display: !!title,
        text: title,
        color: '#f3f4f6',
      },
      tooltip: {
        enabled: true,
      },
    },
    scales: {
      x: {
        stacked,
        ticks: { color: '#9ca3af', maxRotation: 45, minRotation: 45 },
        grid: { color: '#374151' },
      },
      y: {
        stacked,
        title: { display: !!yAxisLabel, text: yAxisLabel, color: '#9ca3af' },
        ticks: { color: '#9ca3af' },
        grid: { color: '#374151' },
      },
    },
  };

  return (
    <div className="relative h-full">
      <Bar ref={chartRef} options={options} data={{ labels, datasets }} />
    </div>
  );
}

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import zoomPlugin from 'chartjs-plugin-zoom';
import { Line } from 'react-chartjs-2';
import { useRef } from 'react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  zoomPlugin
);

interface LineChartProps {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    borderColor: string;
    backgroundColor?: string;
    fill?: boolean;
  }[];
  title?: string;
  yAxisLabel?: string;
  enablePan?: boolean;
}

export default function LineChart({ labels, datasets, title, yAxisLabel, enablePan = true }: LineChartProps) {
  const chartRef = useRef<ChartJS<'line'>>(null);

  const resetZoom = () => {
    chartRef.current?.resetZoom();
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: datasets.length > 1,
        labels: {
          color: '#9ca3af',
        },
      },
      title: {
        display: !!title,
        text: title,
        color: '#f3f4f6',
      },
      zoom: enablePan ? {
        pan: {
          enabled: true,
          mode: 'x' as const,
        },
        zoom: {
          wheel: {
            enabled: true,
          },
          pinch: {
            enabled: true,
          },
          mode: 'x' as const,
        },
        limits: {
          x: { min: 'original' as const, max: 'original' as const },
        },
      } : undefined,
    },
    scales: {
      x: {
        ticks: {
          color: '#9ca3af',
          maxRotation: 45,
          minRotation: 45,
        },
        grid: {
          color: '#374151',
        },
      },
      y: {
        title: {
          display: !!yAxisLabel,
          text: yAxisLabel,
          color: '#9ca3af',
        },
        ticks: {
          color: '#9ca3af',
        },
        grid: {
          color: '#374151',
        },
      },
    },
  };

  const data = {
    labels,
    datasets: datasets.map((ds) => ({
      ...ds,
      tension: 0.3,
      pointRadius: 2,
      pointHoverRadius: 5,
    })),
  };

  return (
    <div className="relative h-full">
      {enablePan && (
        <button
          onClick={resetZoom}
          className="absolute top-0 right-0 z-10 px-2 py-1 text-xs bg-gray-700 hover:bg-gray-600 rounded"
        >
          Reset
        </button>
      )}
      <Line ref={chartRef} options={options} data={data} />
    </div>
  );
}

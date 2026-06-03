import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { getCostPerKwhHistory } from '@/services/costCalculator';
import { useChargingStore } from '@/stores/chargingStore';

export default function CostChart() {
  const sessions = useChargingStore((s) => s.sessions);
  const history = getCostPerKwhHistory(sessions);

  if (history.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>
          Registra tu primera carga para ver el gráfico de coste/kWh
        </Text>
      </View>
    );
  }

  const maxCost = Math.max(...history.map((h) => h.costPerKwh));
  const minCost = Math.min(...history.map((h) => h.costPerKwh));
  const range = maxCost - minCost || 1;
  const chartHeight = 160;
  const chartWidth = 300;
  const padding = 10;

  // Build SVG path
  const points = history.map((h, i) => {
    const x = padding + (i / Math.max(history.length - 1, 1)) * (chartWidth - 2 * padding);
    const y = padding + (1 - (h.costPerKwh - minCost) / range) * (chartHeight - 2 * padding);
    return { x, y, ...h };
  });

  const pathD = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
    .join(' ');

  const areaD = `${pathD} L ${points[points.length - 1].x} ${chartHeight - padding} L ${points[0].x} ${chartHeight - padding} Z`;

  // Grid lines
  const gridLines = [0, 0.25, 0.5, 0.75, 1].map((ratio) => {
    const y = padding + (1 - ratio) * (chartHeight - 2 * padding);
    const value = minCost + ratio * range;
    return { y, value };
  });

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Coste por kWh</Text>
      <View style={styles.chartContainer}>
        <svg width={chartWidth} height={chartHeight} style={styles.svg}>
          {/* Grid lines */}
          {gridLines.map((line, i) => (
            <g key={i}>
              <line
                x1={padding}
                y1={line.y}
                x2={chartWidth - padding}
                y2={line.y}
                stroke="#e5e7eb"
                strokeWidth="1"
              />
              <text
                x={padding - 4}
                y={line.y + 4}
                fontSize="9"
                fill="#9ca3af"
                textAnchor="end"
              >
                {line.value.toFixed(3)}
              </text>
            </g>
          ))}
          {/* Area fill */}
          <path d={areaD} fill="#16a34a" opacity="0.1" />
          {/* Line */}
          <path d={pathD} fill="none" stroke="#16a34a" strokeWidth="2.5" />
          {/* Points */}
          {points.map((p, i) => (
            <circle
              key={i}
              cx={p.x}
              cy={p.y}
              r="4"
              fill="#16a34a"
              stroke="#fff"
              strokeWidth="2"
            />
          ))}
        </svg>
      </View>
      <View style={styles.summary}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Mínimo</Text>
          <Text style={styles.summaryValue}>{minCost.toFixed(3)} €/kWh</Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Máximo</Text>
          <Text style={styles.summaryValue}>{maxCost.toFixed(3)} €/kWh</Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Promedio</Text>
          <Text style={styles.summaryValue}>
            {(history.reduce((s, h) => s + h.costPerKwh, 0) / history.length).toFixed(3)} €/kWh
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a2e',
    marginBottom: 12,
  },
  chartContainer: {
    alignItems: 'center',
    marginBottom: 12,
  },
  svg: {
    overflow: 'visible',
  },
  summary: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    paddingTop: 12,
  },
  summaryItem: {
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#16a34a',
  },
  empty: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
  },
});

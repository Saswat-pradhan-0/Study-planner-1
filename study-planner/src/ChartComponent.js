import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer
} from "recharts";
import { useState, useEffect, useRef } from "react";

const COLORS = [
  "#ef4444",
  "#3b82f6",
  "#22c55e",
  "#eab308",
  "#f97316",
  "#ec4899",
  "#8b5cf6",
  "#000000",
  "#a16207",
  "#ffffff",
  "#6b7280",
  "#06b6d4"
];

const formatTime = (hours) => {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return `${h}h ${m}m`;
};

const formatYAxis = (value) => `${value}h`;

function ChartComponent({ plan }) {
  const [activeIndex, setActiveIndex] = useState(null);
  const [angle, setAngle] = useState(360);
  const prevLength = useRef(plan.length);

  useEffect(() => {
    if (plan.length !== prevLength.current) {
      setAngle(0);

      let startTime = performance.now();
      const duration = 1000;

      const animate = (time) => {
        const progress = Math.min((time - startTime) / duration, 1);
        const ease = 1 - Math.pow(1 - progress, 3);
        setAngle(360 * ease);
        if (progress < 1) requestAnimationFrame(animate);
      };

      requestAnimationFrame(animate);
      prevLength.current = plan.length;
    }
  }, [plan]);

  const pieData = plan.map((s, i) => ({
    name: s.name,
    value: s.daily,
    color: COLORS[i % COLORS.length]
  }));

  return (
    <div className="chart-container">
      <div className="chart-box">
        <h3>Study Distribution</h3>
        <div className="chart-wrapper">
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={pieData}
                dataKey="value"
                nameKey="name"
                outerRadius={90}
                startAngle={90}
                endAngle={90 - angle}
                isAnimationActive={false}
                onMouseEnter={(_, index) => setActiveIndex(index)}
                onMouseLeave={() => setActiveIndex(null)}
                label={({ percent, value }) =>
                  `${(percent * 100).toFixed(0)}% ${formatTime(value)}`
                }
              >
                {pieData.map((entry, index) => (
                  <Cell
                    key={index}
                    fill={entry.color}
                    style={{
                      transform:
                        activeIndex === index
                          ? "scale(1.1)"
                          : "scale(1)",
                      transformOrigin: "center",
                      transition: "0.25s ease"
                    }}
                  />
                ))}
              </Pie>

              <Tooltip
                formatter={(value, name) => [
                  formatTime(value),
                  name
                ]}
                contentStyle={{
                  background: "#111",
                  border: "none",
                  borderRadius: "8px",
                  color: "#fff"
                }}
                itemStyle={{ color: "#fff" }}
                labelStyle={{ color: "#fff" }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="chart-box">
        <h3>Daily Hours</h3>
        <div className="chart-wrapper">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={pieData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis
                tickFormatter={formatYAxis}
                domain={[0, "dataMax + 1"]}
                allowDecimals={false}
              />
              <Tooltip
                formatter={(value, name) => [
                  formatTime(value),
                  name
                ]}
                contentStyle={{
                  background: "#111",
                  border: "none",
                  borderRadius: "8px",
                  color: "#fff"
                }}
                itemStyle={{ color: "#fff" }}
                labelStyle={{ color: "#fff" }}
              />
              <Bar dataKey="value" animationDuration={600}>
                {pieData.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export default ChartComponent;
import { ArrowUpRight, CalendarDays, GraduationCap, Users } from "lucide-react";
import type { ReactNode } from "react";

const enrollmentTrend = [
  { month: "Apr", value: 420 },
  { month: "May", value: 468 },
  { month: "Jun", value: 452 },
  { month: "Jul", value: 520 },
  { month: "Aug", value: 558 },
  { month: "Sep", value: 602 },
  { month: "Oct", value: 641 },
  { month: "Nov", value: 690 },
];

const sectionCounts = [
  { label: "Grade 9 · A", value: 42, color: "bg-[#6c63e9]" },
  { label: "Grade 9 · B", value: 38, color: "bg-[#8b83f1]" },
  { label: "Grade 10 · A", value: 35, color: "bg-[#a59ef5]" },
  { label: "Grade 10 · B", value: 31, color: "bg-[#c2bdf9]" },
];

const attendance = [72, 84, 78, 92, 88, 96, 90];
const chartWidth = 640;
const chartHeight = 220;
const chartPadding = { top: 18, right: 12, bottom: 32, left: 40 };

function pointsFor(values: number[]) {
  const plotWidth = chartWidth - chartPadding.left - chartPadding.right;
  const plotHeight = chartHeight - chartPadding.top - chartPadding.bottom;
  const min = 300;
  const max = 750;
  return values.map((value, index) => ({
    x: chartPadding.left + (index / (values.length - 1)) * plotWidth,
    y: chartPadding.top + ((max - value) / (max - min)) * plotHeight,
  }));
}

function TrendChart() {
  const points = pointsFor(enrollmentTrend.map((item) => item.value));
  const line = points.map((point) => `${point.x},${point.y}`).join(" ");
  const area = `${chartPadding.left},${chartHeight - chartPadding.bottom} ${line} ${chartWidth - chartPadding.right},${chartHeight - chartPadding.bottom}`;

  return (
    <svg
      aria-label="Illustrative student enrollment trend from April to November"
      className="mt-4 h-auto w-full overflow-visible"
      role="img"
      viewBox={`0 0 ${chartWidth} ${chartHeight}`}
    >
      <defs>
        <linearGradient id="enrollment-fill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#756cf0" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#756cf0" stopOpacity="0.01" />
        </linearGradient>
      </defs>
      {[350, 450, 550, 650, 750].map((tick) => {
        const y =
          chartPadding.top +
          ((750 - tick) / 450) *
            (chartHeight - chartPadding.top - chartPadding.bottom);
        return (
          <g key={tick}>
            <line
              x1={chartPadding.left}
              x2={chartWidth - chartPadding.right}
              y1={y}
              y2={y}
              stroke="#eeedf5"
              strokeDasharray="3 5"
            />
            <text
              x={chartPadding.left - 9}
              y={y + 4}
              fill="#a3a3b2"
              fontSize="10"
              textAnchor="end"
            >
              {tick}
            </text>
          </g>
        );
      })}
      <polygon points={area} fill="url(#enrollment-fill)" />
      <polyline
        points={line}
        fill="none"
        stroke="#6c63e9"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="3"
      />
      {points.map((point, index) => (
        <g key={enrollmentTrend[index]!.month}>
          <circle
            cx={point.x}
            cy={point.y}
            r="4"
            fill="white"
            stroke="#6c63e9"
            strokeWidth="2.5"
          />
          <text
            x={point.x}
            y={chartHeight - 8}
            fill="#9294a7"
            fontSize="10"
            textAnchor="middle"
          >
            {enrollmentTrend[index]!.month}
          </text>
        </g>
      ))}
    </svg>
  );
}

function PreviewTag() {
  return (
    <span className="rounded-full border border-[#e8e5ff] bg-[#f6f5ff] px-2.5 py-1 text-[9px] font-semibold text-[#6c63e9]">
      PREVIEW DATA
    </span>
  );
}

export function InstitutionInsights({
  institutionType,
}: {
  institutionType: "school" | "college";
}) {
  const groups =
    institutionType === "college"
      ? [
          "BCA · Sem 1 · A",
          "BCA · Sem 1 · B",
          "BCA · Sem 2 · A",
          "BCA · Sem 2 · B",
        ]
      : sectionCounts.map((item) => item.label);

  return (
    <section aria-labelledby="insights-title" className="space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[9px] font-bold uppercase tracking-[1.1px] text-[#999bad]">
            Your institution
          </p>
          <h2
            id="insights-title"
            className="mt-1 font-display text-[17px] font-bold tracking-[-.4px] text-[#292a3e]"
          >
            At a glance
          </h2>
          <p className="mt-1 text-[10px] text-[#9294a7]">
            A preview of the analytics planned for a future module.
          </p>
        </div>
        <PreviewTag />
      </header>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <PreviewMetric
          icon={<GraduationCap size={16} />}
          label="Students enrolled"
          value="690"
          note="Across all sections"
          tone="violet"
        />
        <PreviewMetric
          icon={<Users size={16} />}
          label="Teaching staff"
          value="42"
          note="Active this term"
          tone="blue"
        />
        <PreviewMetric
          icon={<CalendarDays size={16} />}
          label="Attendance today"
          value="92%"
          note="Illustrative sample"
          tone="green"
        />
        <PreviewMetric
          icon={<ArrowUpRight size={16} />}
          label="Enrollment trend"
          value="+8.4%"
          note="Compared with last month"
          tone="amber"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.65fr)_minmax(280px,.85fr)]">
        <article className="rounded-2xl border border-[#edecf3] bg-white p-4 shadow-[0_4px_18px_#28264a06] sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-display text-[12px] font-bold text-[#292a3e]">
                Student enrollment
              </h3>
              <p className="mt-1 text-[9px] text-[#9294a7]">
                Illustrative trend across the academic year
              </p>
            </div>
            <span className="rounded-lg bg-[#f6f5ff] px-2.5 py-1.5 text-[9px] font-semibold text-[#6c63e9]">
              Apr — Nov
            </span>
          </div>
          <TrendChart />
        </article>

        <article className="rounded-2xl border border-[#edecf3] bg-white p-4 shadow-[0_4px_18px_#28264a06] sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-display text-[12px] font-bold text-[#292a3e]">
                Students by section
              </h3>
              <p className="mt-1 text-[9px] text-[#9294a7]">
                Sample distribution · 146 students
              </p>
            </div>
            <PreviewTag />
          </div>
          <div className="mt-5 space-y-4">
            {groups.map((label, index) => {
              const item = sectionCounts[index] ?? sectionCounts[0]!;
              return (
                <div key={label}>
                  <div className="mb-1.5 flex items-center justify-between text-[9px]">
                    <span className="font-medium text-[#66687b]">{label}</span>
                    <span className="tabular-nums text-[#9294a7]">
                      {item.value}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[#f0eff6]">
                    <div
                      className={`h-full rounded-full ${item.color}`}
                      style={{ width: `${(item.value / 50) * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-6 flex items-center justify-between border-t border-[#f0eff5] pt-3 text-[9px]">
            <span className="text-[#9294a7]">Largest section</span>
            <span className="font-semibold text-[#55566c]">
              {groups[0]} · 42 students
            </span>
          </div>
        </article>
      </div>

      <article className="rounded-2xl border border-[#edecf3] bg-white p-4 shadow-[0_4px_18px_#28264a06] sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-[12px] font-bold text-[#292a3e]">
              Weekly attendance pulse
            </h3>
            <p className="mt-1 text-[9px] text-[#9294a7]">
              Sample attendance rate · attendance module planned for later
            </p>
          </div>
          <div className="flex items-center gap-2 text-[9px] text-[#77798b]">
            <i className="size-2 rounded-full bg-[#37b58a]" />
            Attendance rate
          </div>
        </div>
        <div className="mt-4 grid grid-cols-7 gap-2">
          {attendance.map((value, index) => (
            <div key={index} className="flex flex-col items-center gap-2">
              <div className="flex h-24 w-full items-end rounded-lg bg-[#f7f8fb] p-1.5">
                <div
                  className="w-full rounded-md bg-gradient-to-t from-[#36b58b] to-[#81d8ba]"
                  style={{ height: `${value}%` }}
                  title={`${value}% sample attendance`}
                />
              </div>
              <span className="text-[8px] text-[#9294a7]">
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][index]}
              </span>
            </div>
          ))}
        </div>
      </article>
    </section>
  );
}

function PreviewMetric({
  icon,
  label,
  value,
  note,
  tone,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  note: string;
  tone: "violet" | "blue" | "green" | "amber";
}) {
  const tones = {
    violet: "bg-[#f1efff] text-[#6c63e9]",
    blue: "bg-[#eaf3ff] text-[#5b91d0]",
    green: "bg-[#eaf8f2] text-[#39a981]",
    amber: "bg-[#fff5e8] text-[#d39334]",
  };
  return (
    <article className="rounded-2xl border border-[#edecf3] bg-white p-3.5 shadow-[0_4px_18px_#28264a06] sm:p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[9px] text-[#858698]">{label}</span>
        <span
          className={`grid size-7 place-items-center rounded-lg ${tones[tone]}`}
        >
          {icon}
        </span>
      </div>
      <strong className="mt-2 block font-display text-[23px] font-bold tracking-[-.7px] text-[#292a3e]">
        {value}
      </strong>
      <p className="mt-1 text-[8px] text-[#a1a2b1]">{note}</p>
    </article>
  );
}

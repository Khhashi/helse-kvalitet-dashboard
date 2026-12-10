const ribbons = [
  { d: "M620 330C860 330 960 120 1180 170S1480 120 1720-20", color: "#ffffff", width: 130 },
  { d: "M760 230C960 240 1060 40 1260 90S1520 40 1720-90", color: "#6cace4", width: 100 },
  { d: "M700 300C920 300 1010 95 1220 140S1500 90 1720-50", color: "#f2f9ff", width: 40 },
];

/** Nordlys i lyseblått og hvitt. Bare pynt, så det er skjult for skjermlesere. */
export function NorthernLights() {
  return (
    <svg
      viewBox="0 0 1600 600"
      preserveAspectRatio="xMaxYMin slice"
      aria-hidden="true"
      className="absolute inset-0 size-full"
    >
      <defs>
        <filter id="lights-blur" x="-20%" y="-60%" width="140%" height="220%">
          <feGaussianBlur stdDeviation="30" />
        </filter>
        {ribbons.map(({ color }, index) => (
          <linearGradient key={color} id={`lights-${index}`}>
            <stop offset="0" stopColor={color} stopOpacity="0" />
            <stop offset="0.55" stopColor={color} stopOpacity="0.7" />
            <stop offset="1" stopColor={color} stopOpacity="0.5" />
          </linearGradient>
        ))}
      </defs>
      {ribbons.map(({ d, width }, index) => (
        <path
          key={d}
          d={d}
          fill="none"
          stroke={`url(#lights-${index})`}
          strokeWidth={width}
          filter="url(#lights-blur)"
        />
      ))}
    </svg>
  );
}

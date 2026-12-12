import React, { memo } from "react";

// Orthographic projection. The visible equator has semi-axes R and depth.
const R = 224;
const depth = 64;
const pole = Math.sqrt(R ** 2 - depth ** 2);
const sky = "M-224 0 A224 224 0 0 1 224 0 A224 64 0 0 1 -224 0Z";
const range = n => Array.from({ length: n }, (_, i) => i);

// Insert finer divisions between existing ones at each step of the opening.
const meridians = range(31).map(i => {
  const angle = (i + 1) * Math.PI / 32;
  const x = R * Math.cos(angle);
  const y = depth * Math.sin(angle);
  // Stop the projected arc at the horizon, where its depth reaches zero.
  const limit = Math.atan2(pole * Math.sin(angle), depth);
  const c = Math.cos(limit);
  const s = Math.sin(limit);
  const k = 4 / 3 * Math.tan(limit / 4);
  const endX = x * c;
  const endY = y * c + pole * s;
  const level = (i + 1) % 4 === 0 ? 0 : i % 2 ? 1 : 2;
  return <path key={i} className="draw" pathLength="1" style={{ "--delay": 340 + level * 155 + i * 4 + "ms" }}
    strokeWidth={level === 0 ? 1.15 : .65}
    d={`M${x} ${y} C${x} ${y + k * pole} ${endX + k * x * s} ${endY + k * (y * s - pole * c)} ${endX} ${endY}`}/>;
});

const parallels = range(11).map(i => {
  const angle = (i + 1) * Math.PI / 28;
  const w = R * Math.cos(angle);
  const h = depth * Math.cos(angle);
  const y = R ** 2 * Math.sin(angle) / pole;
  const x = Math.sqrt(R ** 2 - y ** 2);
  return <path key={i} className="draw" pathLength="1" style={{ "--delay": 340 + i * 35 + "ms" }}
    d={`M${-x} ${y} A${w} ${h} 0 0 0 ${x} ${y}`}/>;
});

// One reproducible field, typeset as a few paths rather than hundreds of nodes.
function starField() {
  let seed = 129;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  return [540, 170, 30].map((count, i) => {
    const dots = range(count).map(() =>
      `M${(random() * R * 2 - R).toFixed(1)} ${(random() * (R + depth) - R).toFixed(1)}h.01`
    );
    return <path key={i} d={dots.join("")} strokeWidth={[1, 1.8, 3][i]} opacity={[.68, .87, 1][i]}/>;
  });
}
const stars = starField();

// The solid branches share one observation. Beyond it the paths are conjectures.
const observed = "M-360 0 C-360 70 -182 112 0 112";
const forecast = "M0 112 C158 112 280 61 280 0";
const paper = "var(--paper)";

export const Projection = memo(function Projection({ label }) {
  return <svg className="projection" viewBox="0 0 720 600" role="img" aria-label={label}
    fill="none" stroke="currentColor" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <clipPath id="sky"><path d={sky}/></clipPath>
    </defs>
    <g transform="translate(408 284) rotate(23)">
      <path className="draw" pathLength="1" style={{ "--delay": "180ms" }}
        d="M0 112 V-280 M0 112 V224 M-360 0 C-360 -148 280 -148 280 0" strokeWidth="1.3"/>
      <g className="axis-tip">
        <path className="draw" pathLength="1" d="M0 224V298" strokeWidth="1.3"/>
        <g className="endpoints" fill="currentColor">
          <circle cy="298" r="3.5"/>
          <path d="M-8 276H8" strokeWidth="1.5"/>
        </g>
      </g>
      <g className="extent">
        <circle r="224" fill={paper} strokeWidth="1.4"/>
        <circle r="230" strokeWidth=".7" strokeDasharray="1 4"/>
      </g>
      <g className="firmament">
        <path d={sky} fill="currentColor"/>
        <g stroke="white" clipPath="url(#sky)">
          <g strokeLinecap="round">{stars}</g>
          <g opacity=".48" strokeWidth=".65">
            <path d="M0 -255V65 M-224 0 A224 64 0 0 1 224 0 M-230 0H230" strokeDasharray="3 4"/>
            <circle cy="-135" r="49"/><circle cy="-135" r="110"/>
            <circle cy="-135" r="174"/>
            <path d="M-206 -214 214 -53 M-214 20 190 -272"/>
          </g>
          {[[0,-135,21], [-131,-44,8], [118,-111,6], [71,12,5], [-60,-173,4]].map(([x,y,r]) =>
            <path key={x} transform={`translate(${x} ${y}) scale(${r / 20})`} fill="white" stroke="none"
              d="M0 -26 Q1 -2 19 0 Q1 2 0 26 Q-1 2 -19 0 Q-1 -2 0 -26"/>)}
        </g>
      </g>
      <g strokeWidth=".85">
        {meridians}{parallels}
        <path className="draw" pathLength="1" d="M-224 0 A224 64 0 0 0 224 0" strokeWidth="2.6"/>
        <path className="draw" pathLength="1" d="M0 112V64 M0 112V224" strokeWidth="1.6"/>
      </g>
      <g className="observations">
        <path d={observed} stroke={paper} strokeWidth="16"/>
        {[-2, -1, 1, 2].map(i => <path key={i} strokeWidth=".9"
          d={`M-360 0 C-360 ${70 + i * 16} -182 ${112 + i * 9} 0 112`}/>)}
        <path d={observed} strokeWidth="3"/>
        <g fill="currentColor" stroke={paper} strokeWidth="2">
          <circle cx="-360" r="4"/><circle cx="-329" cy="47" r="5"/>
          <circle cx="-247.5" cy="81.25" r="6"/><circle cx="-133" cy="104" r="7"/>
        </g>
      </g>
      <g className="forecast">
        <path d={forecast} stroke={paper} strokeWidth="10"/>
        <path d={forecast} strokeWidth="2.5" strokeDasharray="6 5"/>
        <g fill={paper} strokeWidth="2">
          <circle cx="111" cy="103" r="6"/><circle cx="199" cy="79" r="5"/>
          <circle cx="258" cy="44" r="4"/><circle cx="280" r="3.5"/>
        </g>
      </g>
      <g className="endpoints" fill="currentColor">
        <circle cy="-280" r="3.5"/>
        <path d="M-8 -258H8" strokeWidth="1.5"/>
      </g>
      <g className="agent-point">
        <circle cy="112" r="14" fill={paper} strokeWidth="1.4"/>
        <circle cy="112" r="9" fill="currentColor"/>
      </g>
    </g>
  </svg>;
});

import React from 'react';

interface BikeGeometrySvgProps {
  type: string;
  className?: string;
  theme?: 'dark' | 'illustration';
}

export default function BikeGeometrySvg({ type, className = "w-full h-32", theme = "illustration" }: BikeGeometrySvgProps) {
  const isIllustration = theme === 'illustration';
  
  // Style and color config
  const bgColor = isIllustration ? 'bg-white' : 'bg-slate-950/80';
  const borderColor = isIllustration ? 'border-slate-200' : 'border-slate-800';
  
  const gridColor = isIllustration ? '#f8fafc' : '#1e293b';
  const bikeStrokeColor = isIllustration ? '#1e293b' : '#334155';
  const bikeComponentColor = isIllustration ? '#475569' : '#475569';
  const activeColor = isIllustration ? '#ef4444' : '#06b6d4'; // Red vs Cyan
  const activeLabelColor = isIllustration ? '#dc2626' : '#22d3ee';
  const activeAltColor = isIllustration ? '#ef4444' : '#f97316'; // Red for all in illustration, Orange for Mesa in dark
  const guideLineColor = isIllustration ? '#64748b' : '#3b82f6'; // Slate vs Blue guides

  const renderDefs = () => (
    <defs>
      {/* Glow filters for dark mode */}
      {!isIllustration && (
        <>
          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="glow-orange" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feColorMatrix type="matrix" values="
              1 0 0 0 1
              0 0.5 0 0 0.5
              0 0 0 0 0
              0 0 0 1 0" />
            <feMerge>
              <feMergeNode result="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </>
      )}

      {/* Elegant Technical Arrow markers */}
      <marker 
        id="arrow-start" 
        viewBox="0 0 10 10" 
        refX="1.5" 
        refY="5" 
        markerWidth="6" 
        markerHeight="6" 
        orient="auto-start-reverse"
      >
        <path d="M 10 0 L 0 5 L 10 10 z" fill={activeColor} />
      </marker>
      <marker 
        id="arrow-end" 
        viewBox="0 0 10 10" 
        refX="8.5" 
        refY="5" 
        markerWidth="6" 
        markerHeight="6" 
        orient="auto"
      >
        <path d="M 0 0 L 10 5 L 0 10 z" fill={activeColor} />
      </marker>

      <marker 
        id="arrow-alt-start" 
        viewBox="0 0 10 10" 
        refX="1.5" 
        refY="5" 
        markerWidth="6" 
        markerHeight="6" 
        orient="auto-start-reverse"
      >
        <path d="M 10 0 L 0 5 L 10 10 z" fill={activeAltColor} />
      </marker>
      <marker 
        id="arrow-alt-end" 
        viewBox="0 0 10 10" 
        refX="8.5" 
        refY="5" 
        markerWidth="6" 
        markerHeight="6" 
        orient="auto"
      >
        <path d="M 0 0 L 10 5 L 0 10 z" fill={activeAltColor} />
      </marker>
    </defs>
  );

  // 1. Bicycle Geometry SVGs
  if ([
    'stack', 'reach', 'stemLength', 'saddleHeight', 
    'saddleSetback', 'crankLength', 'handlebarWidth', 'handlebarHeight'
  ].includes(type)) {
    
    // Specifying bike coordinates for a sleek road/MTB side frame
    const R = { x: 50, y: 115 };      // Rear Axle
    const BB = { x: 120, y: 115 };    // Bottom Bracket (Movimento Central)
    const SC = { x: 150, y: 60 };     // Seat Collar / Top of seat tube
    const HT = { x: 235, y: 48 };     // Head Tube Top (Caixa de Direção)
    const F = { x: 260, y: 115 };     // Front Axle
    const S = { x: 138, y: 45 };      // Saddle middle
    const HB = { x: 252, y: 38 };     // Handlebar (Guidão)

    // Specific front-view rendering for handlebar width
    if (type === 'handlebarWidth') {
      return (
        <svg viewBox="0 0 300 130" className={`${className} ${bgColor} rounded-2xl p-2 border ${borderColor}`} referrerPolicy="no-referrer">
          {renderDefs()}
          {/* Background grid */}
          <g stroke={gridColor} strokeWidth="1" strokeDasharray="4,4">
            <line x1="0" y1="32.5" x2="300" y2="32.5" />
            <line x1="0" y1="65" x2="300" y2="65" />
            <line x1="0" y1="97.5" x2="300" y2="97.5" />
            <line x1="75" y1="0" x2="75" y2="130" />
            <line x1="150" y1="0" x2="150" y2="130" />
            <line x1="225" y1="0" x2="225" y2="130" />
          </g>

          {/* Front handlebar outline */}
          <g fill="none" stroke={bikeStrokeColor} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" opacity={isIllustration ? 0.95 : 0.6}>
            {/* Center clamp */}
            <rect x="140" y="55" width="20" height="10" rx="2" fill={isIllustration ? "#e2e8f0" : "#334155"} stroke={bikeStrokeColor} strokeWidth="1" />
            {/* Left side bar */}
            <path d="M 140 60 L 90 60 C 80 60, 65 58, 60 70 L 55 90" />
            {/* Right side bar */}
            <path d="M 160 60 L 210 60 C 220 60, 235 58, 240 70 L 245 90" />
          </g>

          {/* Measurements line - Glowing Cyan / Vibrant Red */}
          <g>
            {/* Extension lines */}
            <line x1="60" y1="50" x2="60" y2="25" stroke={guideLineColor} strokeWidth="1" strokeDasharray="3,3" />
            <line x1="240" y1="50" x2="240" y2="25" stroke={guideLineColor} strokeWidth="1" strokeDasharray="3,3" />
            
            {/* Highlighted Dimension with arrowheads */}
            <line 
              x1="60" 
              y1="30" 
              x2="240" 
              y2="30" 
              stroke={activeColor} 
              strokeWidth="2.5" 
              filter={!isIllustration ? "url(#glow)" : undefined} 
              markerStart="url(#arrow-start)"
              markerEnd="url(#arrow-end)"
            />
            
            {/* Highlight nodes */}
            <circle cx="60" cy="30" r="3.5" fill={activeColor} />
            <circle cx="240" cy="30" r="3.5" fill={activeColor} />
            
            <text x="150" y="20" fill={activeLabelColor} fontSize="9.5" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif" letterSpacing="1">
              LARGURA DO GUIDÃO
            </text>
          </g>
        </svg>
      );
    }

    // Side view bicycle geometry rendering
    return (
      <svg viewBox="0 0 300 140" className={`${className} ${bgColor} rounded-2xl p-2 border ${borderColor}`} referrerPolicy="no-referrer">
        {renderDefs()}
        
        {/* Background grid */}
        <g stroke={gridColor} strokeWidth="1" strokeDasharray="4,4">
          <line x1="0" y1="35" x2="300" y2="35" />
          <line x1="0" y1="70" x2="300" y2="70" />
          <line x1="0" y1="105" x2="300" y2="105" />
          <line x1="75" y1="0" x2="75" y2="140" />
          <line x1="150" y1="0" x2="150" y2="140" />
          <line x1="225" y1="0" x2="225" y2="140" />
        </g>

        {/* Wheels (context only) */}
        <circle cx={R.x} cy={R.y} r="22" fill="none" stroke={bikeStrokeColor} strokeWidth="2.5" strokeDasharray={isIllustration ? "none" : "3,3"} opacity={isIllustration ? 0.35 : 0.4} />
        <circle cx={F.x} cy={F.y} r="22" fill="none" stroke={bikeStrokeColor} strokeWidth="2.5" strokeDasharray={isIllustration ? "none" : "3,3"} opacity={isIllustration ? 0.35 : 0.4} />
        <circle cx={R.x} cy={R.y} r="2" fill={bikeComponentColor} />
        <circle cx={F.x} cy={F.y} r="2" fill={bikeComponentColor} />

        {/* Background frame (clean outline) */}
        <g stroke={bikeStrokeColor} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={isIllustration ? 0.9 : 0.6}>
          {/* Rear Triangle */}
          <line x1={R.x} y1={R.y} x2={BB.x} y2={BB.y} />
          <line x1={R.x} y1={R.y} x2={SC.x} y2={SC.y} />
          {/* Front Triangle */}
          <line x1={BB.x} y1={BB.y} x2={SC.x} y2={SC.y} />
          <line x1={BB.x} y1={BB.y} x2={HT.x} y2={HT.y} strokeWidth="3" />
          <line x1={SC.x} y1={SC.y} x2={HT.x} y2={HT.y} strokeWidth="3" />
          {/* Fork */}
          <line x1={HT.x} y1={HT.y} x2={F.x} y2={F.y} />
          {/* Seatpost & Saddle */}
          <line x1={SC.x} y1={SC.y} x2={S.x} y2={S.y - 3} strokeWidth="2.2" />
          <path d={`M ${S.x - 12} ${S.y - 6} L ${S.x + 15} ${S.y - 6} C ${S.x + 20} ${S.y - 6}, ${S.x + 22} ${S.y - 4}, ${S.x + 25} ${S.y}`} strokeWidth="3.2" fill={isIllustration ? "#cbd5e1" : "none"} />
          {/* Stem & Handlebar */}
          <line x1={HT.x} y1={HT.y} x2={HB.x} y2={HB.y} strokeWidth="2.2" />
          <circle cx={HB.x} cy={HB.y} r="3" fill={bikeComponentColor} stroke="none" />
        </g>

        {/* Highlighted Dimension based on the type */}
        {type === 'stack' && (
          <g>
            {/* Guide line horizontals */}
            <line x1={BB.x} y1={BB.y} x2={BB.x - 40} y2={BB.y} stroke={guideLineColor} strokeWidth="1" strokeDasharray="3,3" />
            <line x1={HT.x} y1={HT.y} x2={BB.x - 40} y2={HT.y} stroke={guideLineColor} strokeWidth="1" strokeDasharray="3,3" />
            
            {/* Glowing/Crisp vertical measurement */}
            <line 
              x1={BB.x - 25} 
              y1={BB.y} 
              x2={BB.x - 25} 
              y2={HT.y} 
              stroke={activeColor} 
              strokeWidth="2.5" 
              filter={!isIllustration ? "url(#glow)" : undefined} 
              markerStart="url(#arrow-start)"
              markerEnd="url(#arrow-end)"
            />
            <circle cx={BB.x - 25} cy={BB.y} r="3.5" fill={activeColor} />
            <circle cx={BB.x - 25} cy={HT.y} r="3.5" fill={activeColor} />
            
            <text x={BB.x - 33} y={(BB.y + HT.y)/2 + 3.5} fill={activeLabelColor} fontSize="9.5" fontWeight="bold" textAnchor="end" fontFamily="sans-serif">
              STACK (V)
            </text>
          </g>
        )}

        {type === 'reach' && (
          <g>
            {/* Guide line verticals */}
            <line x1={BB.x} y1={BB.y} x2={BB.x} y2={HT.y - 15} stroke={guideLineColor} strokeWidth="1" strokeDasharray="3,3" />
            <line x1={HT.x} y1={HT.y} x2={HT.x} y2={HT.y - 15} stroke={guideLineColor} strokeWidth="1" strokeDasharray="3,3" />
            
            {/* Glowing horizontal measurement */}
            <line 
              x1={BB.x} 
              y1={HT.y - 8} 
              x2={HT.x} 
              y2={HT.y - 8} 
              stroke={activeColor} 
              strokeWidth="2.5" 
              filter={!isIllustration ? "url(#glow)" : undefined} 
              markerStart="url(#arrow-start)"
              markerEnd="url(#arrow-end)"
            />
            <circle cx={BB.x} cy={HT.y - 8} r="3.5" fill={activeColor} />
            <circle cx={HT.x} cy={HT.y - 8} r="3.5" fill={activeColor} />
            
            <text x={(BB.x + HT.x)/2} y={HT.y - 15} fill={activeLabelColor} fontSize="9.5" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">
              REACH (H)
            </text>
          </g>
        )}

        {type === 'stemLength' && (
          <g>
            {/* Highlighted Stem length */}
            <line 
              x1={HT.x} 
              y1={HT.y} 
              x2={HB.x} 
              y2={HB.y} 
              stroke={activeAltColor} 
              strokeWidth="3.2" 
              filter={!isIllustration ? "url(#glow-orange)" : undefined} 
              markerStart="url(#arrow-alt-start)"
              markerEnd="url(#arrow-alt-end)"
            />
            <circle cx={HT.x} cy={HT.y} r="3.5" fill={activeAltColor} />
            <circle cx={HB.x} cy={HB.y} r="3.5" fill={activeAltColor} />
            
            <text x={(HT.x + HB.x)/2 + 10} y={(HT.y + HB.y)/2 - 8} fill={isIllustration ? activeLabelColor : activeAltColor} fontSize="9.5" fontWeight="bold" textAnchor="start" fontFamily="sans-serif">
              MESA
            </text>
          </g>
        )}

        {type === 'saddleHeight' && (
          <g>
            {/* Highlighted Saddle Height along seat tube axis */}
            <line 
              x1={BB.x} 
              y1={BB.y} 
              x2={S.x} 
              y2={S.y - 6} 
              stroke={activeColor} 
              strokeWidth="2.5" 
              filter={!isIllustration ? "url(#glow)" : undefined} 
              markerStart="url(#arrow-start)"
              markerEnd="url(#arrow-end)"
            />
            <circle cx={BB.x} cy={BB.y} r="4" fill={activeColor} />
            <circle cx={S.x} cy={S.y - 6} r="4" fill={activeColor} />
            
            <text x={(BB.x + S.x)/2 - 12} y={(BB.y + S.y)/2} fill={activeLabelColor} fontSize="9.5" fontWeight="bold" textAnchor="end" fontFamily="sans-serif">
              ALTURA DO SELIM
            </text>
          </g>
        )}

        {type === 'saddleSetback' && (
          <g>
            {/* Vertical through BB center */}
            <line x1={BB.x} y1={BB.y} x2={BB.x} y2={S.y - 15} stroke={guideLineColor} strokeWidth="1" strokeDasharray="3,3" />
            
            {/* Horizontal from saddle tip to vertical BB line */}
            <line 
              x1={BB.x} 
              y1={S.y - 6} 
              x2={S.x - 12} 
              y2={S.y - 6} 
              stroke={activeColor} 
              strokeWidth="2.5" 
              filter={!isIllustration ? "url(#glow)" : undefined} 
              markerStart="url(#arrow-start)"
              markerEnd="url(#arrow-end)"
            />
            <circle cx={BB.x} cy={S.y - 6} r="3.5" fill={activeColor} />
            <circle cx={S.x - 12} cy={S.y - 6} r="3.5" fill={activeColor} />
            
            <text x={(BB.x + S.x - 12)/2} y={S.y - 13} fill={activeLabelColor} fontSize="9.5" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">
              RECUO DO SELIM
            </text>
          </g>
        )}

        {type === 'crankLength' && (
          <g>
            {/* Crankarm down */}
            <line 
              x1={BB.x} 
              y1={BB.y} 
              x2={BB.x - 10} 
              y2={BB.y + 18} 
              stroke={activeColor} 
              strokeWidth="3.2" 
              filter={!isIllustration ? "url(#glow)" : undefined} 
              markerStart="url(#arrow-start)"
              markerEnd="url(#arrow-end)"
            />
            <circle cx={BB.x} cy={BB.y} r="4" fill={activeColor} />
            <circle cx={BB.x - 10} cy={BB.y + 18} r="4" fill={activeColor} />
            <rect x={BB.x - 15} y={BB.y + 15} width="10" height="6" fill={isIllustration ? "#94a3b8" : "#475569"} stroke={bikeStrokeColor} strokeWidth="0.5" />
            
            <text x={BB.x + 8} y={BB.y + 14} fill={activeLabelColor} fontSize="9.5" fontWeight="bold" textAnchor="start" fontFamily="sans-serif">
              PEDIVELA
            </text>
          </g>
        )}

        {type === 'handlebarHeight' && (
          <g>
            {/* Ground line */}
            <line x1="10" y1="135" x2="290" y2="135" stroke={bikeStrokeColor} strokeWidth="1" />
            {/* Vertical from ground to handlebar center */}
            <line 
              x1={HB.x + 15} 
              y1="135" 
              x2={HB.x + 15} 
              y2={HB.y} 
              stroke={activeColor} 
              strokeWidth="2.5" 
              filter={!isIllustration ? "url(#glow)" : undefined} 
              markerStart="url(#arrow-start)"
              markerEnd="url(#arrow-end)"
            />
            <circle cx={HB.x + 15} cy="135" r="3.5" fill={activeColor} />
            <circle cx={HB.x + 15} cy={HB.y} r="3.5" fill={activeColor} />
            
            {/* Guide line horizontal from handlebar center */}
            <line x1={HB.x} y1={HB.y} x2={HB.x + 22} y2={HB.y} stroke={guideLineColor} strokeWidth="1" strokeDasharray="3,3" />

            <text x={HB.x + 22} y={(135 + HB.y)/2 + 3.5} fill={activeLabelColor} fontSize="9.5" fontWeight="bold" textAnchor="start" fontFamily="sans-serif">
              ALTURA DO GUIDÃO
            </text>
          </g>
        )}
      </svg>
    );
  }

  // 2. Anthropometry Geometry SVGs (Human Body diagram)
  if ([
    'height', 'inseam', 'torso', 'arm', 'forearm', 'shoulder'
  ].includes(type)) {
    
    // Human coordinates
    const Head = { cx: 100, cy: 30, r: 10 };
    const Neck = { x: 100, y: 40 };
    const ShoulderL = { x: 80, y: 45 };
    const ShoulderR = { x: 120, y: 45 };
    const Chest = { x: 100, y: 52 };
    const HipL = { x: 86, y: 85 };
    const HipR = { x: 114, y: 85 };
    const Pelvis = { x: 100, y: 85 };
    const WristL = { x: 62, y: 92 };
    const WristR = { x: 138, y: 92 };
    const ElbowL = { x: 70, y: 68 };
    const ElbowR = { x: 130, y: 68 };
    const KneeL = { x: 86, y: 115 };
    const KneeR = { x: 114, y: 115 };
    const FootL = { x: 86, y: 145 };
    const FootR = { x: 114, y: 145 };
    const GroundY = 145;

    return (
      <svg viewBox="0 0 200 160" className={`${className} ${bgColor} rounded-2xl p-2 border ${borderColor}`} referrerPolicy="no-referrer">
        {renderDefs()}

        {/* Background grid */}
        <g stroke={gridColor} strokeWidth="1" strokeDasharray="4,4">
          <line x1="0" y1="40" x2="200" y2="40" />
          <line x1="0" y1="80" x2="200" y2="80" />
          <line x1="0" y1="120" x2="200" y2="120" />
          <line x1="50" y1="0" x2="50" y2="160" />
          <line x1="100" y1="0" x2="100" y2="160" />
          <line x1="150" y1="0" x2="150" y2="160" />
        </g>

        {/* Ground line */}
        <line x1="30" y1={GroundY} x2="170" y2={GroundY} stroke={bikeStrokeColor} strokeWidth="1" />

        {/* Background human frame */}
        <g stroke={bikeStrokeColor} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={isIllustration ? 0.9 : 0.5}>
          {/* Head */}
          <circle cx={Head.cx} cy={Head.cy} r={Head.r} fill={isIllustration ? "#cbd5e1" : "none"} />
          {/* Neck */}
          <line x1={Head.cx} y1={Head.cy + Head.r} x2={Neck.x} y2={Neck.y} />
          {/* Shoulder line */}
          <line x1={ShoulderL.x} y1={ShoulderL.y} x2={ShoulderR.x} y2={ShoulderR.y} />
          {/* Torso outline (hips to shoulders) */}
          <line x1={ShoulderL.x} y1={ShoulderL.y} x2={HipL.x} y2={HipL.y} />
          <line x1={ShoulderR.x} y1={ShoulderR.y} x2={HipR.x} y2={HipR.y} />
          <line x1={HipL.x} y1={HipL.y} x2={HipR.x} y2={HipR.y} />
          {/* Left Arm */}
          <line x1={ShoulderL.x} y1={ShoulderL.y} x2={ElbowL.x} y2={ElbowL.y} />
          <line x1={ElbowL.x} y1={ElbowL.y} x2={WristL.x} y2={WristL.y} />
          {/* Right Arm */}
          <line x1={ShoulderR.x} y1={ShoulderR.y} x2={ElbowR.x} y2={ElbowR.y} />
          <line x1={ElbowR.x} y1={ElbowR.y} x2={WristR.x} y2={WristR.y} />
          {/* Left Leg */}
          <line x1={HipL.x} y1={HipL.y} x2={KneeL.x} y2={KneeL.y} />
          <line x1={KneeL.x} y1={KneeL.y} x2={FootL.x} y2={FootL.y} />
          {/* Right Leg */}
          <line x1={HipR.x} y1={HipR.y} x2={KneeR.x} y2={KneeR.y} />
          <line x1={KneeR.x} y1={KneeR.y} x2={FootR.x} y2={FootR.y} />
        </g>

        {/* Highlighted Dimension based on type */}
        {type === 'height' && (
          <g>
            {/* Guide horizontal lines */}
            <line x1="100" y1={Head.cy - Head.r} x2="45" y2={Head.cy - Head.r} stroke={guideLineColor} strokeWidth="1" strokeDasharray="3,3" />
            <line x1="100" y1={GroundY} x2="45" y2={GroundY} stroke={guideLineColor} strokeWidth="1" strokeDasharray="3,3" />
            
            {/* Glowing/Crisp measurement line */}
            <line 
              x1="55" 
              y1={Head.cy - Head.r} 
              x2="55" 
              y2={GroundY} 
              stroke={activeColor} 
              strokeWidth="2.5" 
              filter={!isIllustration ? "url(#glow)" : undefined} 
              markerStart="url(#arrow-start)"
              markerEnd="url(#arrow-end)"
            />
            <circle cx="55" cy={Head.cy - Head.r} r="3.5" fill={activeColor} />
            <circle cx="55" cy={GroundY} r="3.5" fill={activeColor} />
            
            <text x="47" y={(Head.cy - Head.r + GroundY)/2 + 3.5} fill={activeLabelColor} fontSize="9.5" fontWeight="bold" textAnchor="end" fontFamily="sans-serif">
              ALTURA
            </text>
          </g>
        )}

        {type === 'inseam' && (
          <g>
            {/* Horizontal guide at crotch */}
            <line x1={Pelvis.x} y1={Pelvis.y} x2="155" y2={Pelvis.y} stroke={guideLineColor} strokeWidth="1" strokeDasharray="3,3" />
            
            {/* Glowing vertical inseam line */}
            <line 
              x1="145" 
              y1={Pelvis.y} 
              x2="145" 
              y2={GroundY} 
              stroke={activeColor} 
              strokeWidth="2.5" 
              filter={!isIllustration ? "url(#glow)" : undefined} 
              markerStart="url(#arrow-start)"
              markerEnd="url(#arrow-end)"
            />
            <circle cx="145" cy={Pelvis.y} r="3.5" fill={activeColor} />
            <circle cx="145" cy={GroundY} r="3.5" fill={activeColor} />
            
            <text x="153" y={(Pelvis.y + GroundY)/2 + 3.5} fill={activeLabelColor} fontSize="9.5" fontWeight="bold" textAnchor="start" fontFamily="sans-serif">
              CAVALO
            </text>
          </g>
        )}

        {type === 'torso' && (
          <g>
            {/* Sternum / Shoulder height to Pelvis height */}
            <line x1="100" y1={Chest.y} x2="45" y2={Chest.y} stroke={guideLineColor} strokeWidth="1" strokeDasharray="3,3" />
            <line x1="100" y1={Pelvis.y} x2="45" y2={Pelvis.y} stroke={guideLineColor} strokeWidth="1" strokeDasharray="3,3" />
            
            {/* Glowing measurement line */}
            <line 
              x1="55" 
              y1={Chest.y} 
              x2="55" 
              y2={Pelvis.y} 
              stroke={activeColor} 
              strokeWidth="2.5" 
              filter={!isIllustration ? "url(#glow)" : undefined} 
              markerStart="url(#arrow-start)"
              markerEnd="url(#arrow-end)"
            />
            <circle cx="55" cy={Chest.y} r="3.5" fill={activeColor} />
            <circle cx="55" cy={Pelvis.y} r="3.5" fill={activeColor} />
            
            <text x="47" y={(Chest.y + Pelvis.y)/2 + 3.5} fill={activeLabelColor} fontSize="9.5" fontWeight="bold" textAnchor="end" fontFamily="sans-serif">
              TRONCO
            </text>
          </g>
        )}

        {type === 'arm' && (
          <g>
            {/* Glowing measurement line from shoulder through elbow to wrist */}
            <path 
              d={`M ${ShoulderR.x} ${ShoulderR.y} L ${ElbowR.x} ${ElbowR.y} L ${WristR.x} ${WristR.y}`} 
              fill="none" 
              stroke={activeColor} 
              strokeWidth="2.5" 
              filter={!isIllustration ? "url(#glow)" : undefined} 
              markerEnd="url(#arrow-end)"
            />
            <circle cx={ShoulderR.x} cy={ShoulderR.y} r="3.5" fill={activeColor} />
            <circle cx={WristR.x} cy={WristR.y} r="3.5" fill={activeColor} />
            
            <text x={WristR.x + 8} y={WristR.y - 12} fill={activeLabelColor} fontSize="9.5" fontWeight="bold" textAnchor="start" fontFamily="sans-serif">
              BRAÇO
            </text>
          </g>
        )}

        {type === 'forearm' && (
          <g>
            {/* Glowing measurement line from elbow to wrist */}
            <line 
              x1={ElbowR.x} 
              y1={ElbowR.y} 
              x2={WristR.x} 
              y2={WristR.y} 
              stroke={activeColor} 
              strokeWidth="2.5" 
              filter={!isIllustration ? "url(#glow)" : undefined} 
              markerStart="url(#arrow-start)"
              markerEnd="url(#arrow-end)"
            />
            <circle cx={ElbowR.x} cy={ElbowR.y} r="3.5" fill={activeColor} />
            <circle cx={WristR.x} cy={WristR.y} r="3.5" fill={activeColor} />
            
            <text x={WristR.x + 8} y={WristR.y + 4} fill={activeLabelColor} fontSize="9.5" fontWeight="bold" textAnchor="start" fontFamily="sans-serif">
              ANTEBRAÇO
            </text>
          </g>
        )}

        {type === 'shoulder' && (
          <g>
            {/* Extension lines */}
            <line x1={ShoulderL.x} y1={ShoulderL.y} x2={ShoulderL.x} y2={ShoulderL.y - 15} stroke={guideLineColor} strokeWidth="1" strokeDasharray="3,3" />
            <line x1={ShoulderR.x} y1={ShoulderR.y} x2={ShoulderR.x} y2={ShoulderR.y - 15} stroke={guideLineColor} strokeWidth="1" strokeDasharray="3,3" />
            
            {/* Glowing horizontal shoulder width measurement */}
            <line 
              x1={ShoulderL.x} 
              y1={ShoulderL.y - 10} 
              x2={ShoulderR.x} 
              y2={ShoulderR.y - 10} 
              stroke={activeColor} 
              strokeWidth="2.5" 
              filter={!isIllustration ? "url(#glow)" : undefined} 
              markerStart="url(#arrow-start)"
              markerEnd="url(#arrow-end)"
            />
            <circle cx={ShoulderL.x} cy={ShoulderL.y - 10} r="3.5" fill={activeColor} />
            <circle cx={ShoulderR.x} cy={ShoulderR.y - 10} r="3.5" fill={activeColor} />
            
            <text x="100" y={ShoulderL.y - 16} fill={activeLabelColor} fontSize="9.5" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">
              LARG. OMBROS
            </text>
          </g>
        )}
      </svg>
    );
  }

  // Fallback placeholder
  return (
    <div className={`${className} bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-center text-slate-500 font-mono text-[10px]`}>
      [ILUSTRAÇÃO: {type.toUpperCase()}]
    </div>
  );
}

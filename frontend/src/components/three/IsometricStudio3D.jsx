import { Component, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Float, Html, Line, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import { useLocation } from 'react-router-dom';
import { useSpatial } from '../../context/SpatialContext';

class WebGLErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError() {
        return { hasError: true };
    }

    render() {
        if (this.state.hasError) {
            return <div className="fixed inset-0 bg-[#f7f9fc] bg-grid-paper pointer-events-none" />;
        }
        return this.props.children;
    }
}

const PIN_PALETTE = ['#ef4444', '#2563eb', '#f59e0b', '#10b981'];

// Stylized 2D continent outlines extruded into tactile 3D clay islands
const CONTINENT_POLYGONS = [
    {
        name: 'Americas_North',
        color: '#86efac',
        points: [
            [-3.8, -1.9], [-2.5, -2.1], [-1.9, -1.4], [-2.1, -0.5],
            [-2.7, -0.1], [-3.2, -0.3], [-3.7, -0.9],
        ],
    },
    {
        name: 'Americas_South',
        color: '#6ee7b7',
        points: [
            [-2.4, 0.25], [-1.7, 0.35], [-1.45, 0.95], [-1.85, 1.85],
            [-2.3, 2.05], [-2.55, 1.35], [-2.65, 0.7],
        ],
    },
    {
        name: 'Europe_Africa',
        color: '#86efac',
        points: [
            [-0.4, -1.85], [0.65, -1.95], [0.95, -1.2], [0.5, -0.75],
            [0.85, -0.1], [0.7, 1.05], [0.15, 1.7], [-0.35, 1.15],
            [-0.5, 0.15], [-0.25, -0.65], [-0.65, -1.15],
        ],
    },
    {
        name: 'Asia',
        color: '#4ade80',
        points: [
            [1.05, -1.95], [2.95, -2.0], [3.65, -1.35], [3.4, -0.45],
            [2.8, 0.25], [2.1, 0.35], [1.45, -0.15], [1.0, -0.85],
        ],
    },
    {
        name: 'Oceania',
        color: '#6ee7b7',
        points: [
            [2.45, 0.85], [3.35, 0.75], [3.55, 1.4], [2.9, 1.75], [2.35, 1.4],
        ],
    },
];

export function computeMapPinPositions(count) {
    const anchors = [
        [-2.85, 0.38, -1.15], // North America West/Central
        [0.25, 0.38, -1.25],  // Europe Hub
        [2.35, 0.38, -0.95],  // East/South Asia Hub
        [-2.05, 0.38, 1.05],  // South America Hub
        [0.22, 0.38, 0.55],   // Africa Hub
        [2.95, 0.38, 1.22],   // Oceania Hub
        [-2.25, 0.38, -1.45], // North America East
        [1.55, 0.38, -0.65],  // Middle East / Central Asia
        [3.15, 0.38, -1.25],  // Japan / East Pacific
        [-0.05, 0.38, -0.35], // Mediterranean
        [2.1, 0.38, -0.1],    // Southeast Asia
        [-3.25, 0.38, -0.75], // West Coast
    ];
    return Array.from({ length: count }, (_, i) => anchors[i % anchors.length]);
}

function getRouteCameraPreset(pathname) {
    if (pathname === '/') {
        return { pos: [4.6, 5.6, 10.4], look: [-2.0, 0.15, 0.1] };
    }
    if (pathname === '/3d-preview') {
        return { pos: [2.8, 6.4, 9.8], look: [0, 0.25, 0] };
    }
    if (pathname === '/login' || pathname === '/register') {
        return { pos: [4.0, 5.6, 10.2], look: [-1.9, 0.2, 0] };
    }
    if (pathname.startsWith('/jobs/')) {
        return { pos: [4.3, 6.0, 10.2], look: [-1.0, 0.25, 0] };
    }
    return { pos: [5.2, 6.4, 10.9], look: [-1.1, 0.15, 0] };
}

function ContinentMesh({ points, color }) {
    const geometry = useMemo(() => {
        const shape = new THREE.Shape();
        points.forEach(([x, z], idx) => {
            if (idx === 0) shape.moveTo(x, -z);
            else shape.lineTo(x, -z);
        });
        shape.closePath();

        const geo = new THREE.ExtrudeGeometry(shape, {
            depth: 0.11,
            bevelEnabled: true,
            bevelThickness: 0.04,
            bevelSize: 0.045,
            bevelSegments: 3,
            curveSegments: 8,
        });
        geo.rotateX(-Math.PI / 2);
        return geo;
    }, [points]);

    useEffect(() => {
        return () => geometry.dispose();
    }, [geometry]);

    return (
        <mesh geometry={geometry} position={[0, 0.21, 0]} castShadow receiveShadow>
            <meshStandardMaterial color={color} roughness={0.55} metalness={0.04} />
        </mesh>
    );
}

function NetworkArc({ start, end, phaseOffset = 0, motionSpeed = 1 }) {
    const pulseRef = useRef(null);

    const { curve, arcPoints } = useMemo(() => {
        const p0 = new THREE.Vector3(start[0], 0.36, start[2]);
        const p2 = new THREE.Vector3(end[0], 0.36, end[2]);
        const dist = p0.distanceTo(p2);
        const mid = new THREE.Vector3()
            .addVectors(p0, p2)
            .multiplyScalar(0.5);
        mid.y += Math.min(1.35, 0.42 + dist * 0.2);

        const c = new THREE.QuadraticBezierCurve3(p0, mid, p2);
        return { curve: c, arcPoints: c.getPoints(28) };
    }, [start, end]);

    useFrame((state) => {
        if (!pulseRef.current) return;
        const t = (state.clock.elapsedTime * 0.28 * motionSpeed + phaseOffset) % 1;
        const pt = curve.getPoint(t);
        pulseRef.current.position.copy(pt);
    });

    return (
        <group>
            <Line
                points={arcPoints}
                color="#ef4444"
                lineWidth={1.6}
                dashed
                dashSize={0.18}
                gapSize={0.11}
                transparent
                opacity={0.72}
            />
            <mesh ref={pulseRef}>
                <sphereGeometry args={[0.055, 12, 12]} />
                <meshBasicMaterial color="#ef4444" />
            </mesh>
        </group>
    );
}

function ClayPerson({ position, shirtColor, pantsColor = '#1e293b', rotationY = 0 }) {
    return (
        <group position={position} rotation={[0, rotationY, 0]}>
            {/* Legs */}
            <mesh position={[-0.045, 0.14, 0]} castShadow>
                <capsuleGeometry args={[0.032, 0.16, 6, 10]} />
                <meshStandardMaterial color={pantsColor} roughness={0.6} />
            </mesh>
            <mesh position={[0.045, 0.14, 0]} castShadow>
                <capsuleGeometry args={[0.032, 0.16, 6, 10]} />
                <meshStandardMaterial color={pantsColor} roughness={0.6} />
            </mesh>
            {/* Torso */}
            <mesh position={[0, 0.35, 0]} castShadow>
                <capsuleGeometry args={[0.075, 0.16, 8, 12]} />
                <meshStandardMaterial color={shirtColor} roughness={0.5} />
            </mesh>
            {/* Head */}
            <mesh position={[0, 0.54, 0]} castShadow>
                <sphereGeometry args={[0.075, 16, 16]} />
                <meshStandardMaterial color="#fed7aa" roughness={0.55} />
            </mesh>
        </group>
    );
}

function MiniOfficeCluster({ position }) {
    return (
        <group position={position}>
            <RoundedBox args={[0.24, 0.56, 0.24]} radius={0.03} position={[0, 0.28, 0]} castShadow>
                <meshStandardMaterial color="#f8fafc" roughness={0.4} />
            </RoundedBox>
            <RoundedBox args={[0.18, 0.36, 0.18]} radius={0.03} position={[0.24, 0.18, 0.08]} castShadow>
                <meshStandardMaterial color="#bfdbfe" roughness={0.35} />
            </RoundedBox>
            <RoundedBox args={[0.16, 0.28, 0.16]} radius={0.025} position={[-0.21, 0.14, -0.06]} castShadow>
                <meshStandardMaterial color="#e2e8f0" roughness={0.45} />
            </RoundedBox>
        </group>
    );
}

function IsometricDeskStation({ position }) {
    return (
        <group position={position} rotation={[0, 0.35, 0]}>
            {/* Desk Top */}
            <RoundedBox args={[0.78, 0.06, 0.46]} radius={0.02} position={[0, 0.32, 0]} castShadow>
                <meshStandardMaterial color="#fde68a" roughness={0.5} />
            </RoundedBox>
            {/* Desk Legs */}
            {[
                [-0.32, 0.16, -0.17],
                [0.32, 0.16, -0.17],
                [-0.32, 0.16, 0.17],
                [0.32, 0.16, 0.17],
            ].map((legPos, i) => (
                <mesh key={i} position={legPos} castShadow>
                    <cylinderGeometry args={[0.02, 0.02, 0.32, 8]} />
                    <meshStandardMaterial color="#334155" roughness={0.5} />
                </mesh>
            ))}
            {/* Tiny Laptop */}
            <RoundedBox args={[0.26, 0.02, 0.18]} radius={0.008} position={[0, 0.36, 0.03]} castShadow>
                <meshStandardMaterial color="#475569" roughness={0.35} metalness={0.4} />
            </RoundedBox>
            <RoundedBox
                args={[0.26, 0.18, 0.02]}
                radius={0.008}
                position={[0, 0.45, -0.06]}
                rotation={[-0.2, 0, 0]}
                castShadow
            >
                <meshStandardMaterial color="#38bdf8" emissive="#bae6fd" emissiveIntensity={0.25} roughness={0.25} />
            </RoundedBox>
            {/* Yellow Chair + Seated Candidate */}
            <RoundedBox args={[0.22, 0.05, 0.22]} radius={0.02} position={[0, 0.2, 0.34]} castShadow>
                <meshStandardMaterial color="#f59e0b" roughness={0.45} />
            </RoundedBox>
            <ClayPerson position={[0, 0.1, 0.34]} shirtColor="#2563eb" rotationY={Math.PI} />
        </group>
    );
}

function IsometricBoard({ pinPositions, motionSpeed }) {
    const oceanGridLines = useMemo(() => {
        const lines = [];
        for (let x = -4; x <= 4; x += 1) {
            lines.push([
                [x, 0.225, -2.65],
                [x, 0.225, 2.65],
            ]);
        }
        for (let z = -2.5; z <= 2.5; z += 1) {
            lines.push([
                [-4.25, 0.225, z],
                [4.25, 0.225, z],
            ]);
        }
        return lines;
    }, []);

    const networkArcs = useMemo(() => {
        if (pinPositions.length < 2) return [];
        const arcs = [];
        const limit = Math.min(pinPositions.length, 8);
        for (let i = 0; i < limit; i++) {
            const next = (i + 1) % limit;
            arcs.push({ start: pinPositions[i], end: pinPositions[next], phase: i * 0.17 });
        }
        if (limit >= 5) {
            arcs.push({ start: pinPositions[0], end: pinPositions[2], phase: 0.33 });
            arcs.push({ start: pinPositions[1], end: pinPositions[4], phase: 0.66 });
        }
        return arcs;
    }, [pinPositions]);

    return (
        <group>
            {/* Outer Sleek White Map Tablet Frame */}
            <RoundedBox args={[9.8, 0.38, 6.5]} radius={0.18} smoothness={5} position={[0, 0, 0]} receiveShadow castShadow>
                <meshStandardMaterial color="#ffffff" roughness={0.35} metalness={0.06} />
            </RoundedBox>

            {/* Subtle Metallic Silver Bevel Trim */}
            <RoundedBox args={[9.35, 0.39, 6.05]} radius={0.14} smoothness={4} position={[0, 0.01, 0]}>
                <meshStandardMaterial color="#e2e8f0" roughness={0.3} metalness={0.25} />
            </RoundedBox>

            {/* Crisp Sky-Blue Ocean Canvas */}
            <RoundedBox args={[9.0, 0.12, 5.7]} radius={0.1} smoothness={4} position={[0, 0.16, 0]} receiveShadow>
                <meshStandardMaterial color="#dbeafe" roughness={0.55} metalness={0.02} />
            </RoundedBox>

            {/* Latitude/Longitude Subtle Map Grid */}
            {oceanGridLines.map((pts, i) => (
                <Line
                    key={`latlon-${i}`}
                    points={pts}
                    color="#93c5fd"
                    lineWidth={0.8}
                    transparent
                    opacity={0.38}
                />
            ))}

            {/* Extruded 3D Continents */}
            {CONTINENT_POLYGONS.map((cont) => (
                <ContinentMesh key={cont.name} points={cont.points} color={cont.color} />
            ))}

            {/* Mini Architectural Hubs & Clay Talent Figures on Map */}
            <MiniOfficeCluster position={[-2.6, 0.35, -1.0]} />
            <MiniOfficeCluster position={[0.45, 0.35, -1.35]} />
            <MiniOfficeCluster position={[2.65, 0.35, -0.75]} />

            <ClayPerson position={[-1.95, 0.35, 0.72]} shirtColor="#ef4444" rotationY={0.6} />
            <ClayPerson position={[0.1, 0.35, 0.25]} shirtColor="#0ea5e9" rotationY={-0.4} />
            <ClayPerson position={[1.85, 0.35, -0.35]} shirtColor="#f59e0b" rotationY={-0.9} />
            <ClayPerson position={[2.85, 0.35, 1.05]} shirtColor="#10b981" rotationY={2.2} />

            {/* Isometric Mini Desk + Seated Worker (Reference 2 corner) */}
            <IsometricDeskStation position={[-3.45, 0.24, 1.65]} />

            {/* Elevated Parabolic Network Arcs with Animated Talent Pulses */}
            {networkArcs.map((arc, i) => (
                <NetworkArc
                    key={`arc-${i}`}
                    start={arc.start}
                    end={arc.end}
                    phaseOffset={arc.phase}
                    motionSpeed={motionSpeed}
                />
            ))}

            {/* Minimalist Potted Plant on Top-Left (Reference 3) */}
            <group position={[-4.05, 0.26, -2.3]}>
                <mesh position={[0, 0.28, 0]} castShadow>
                    <cylinderGeometry args={[0.3, 0.23, 0.56, 24]} />
                    <meshStandardMaterial color="#f8fafc" roughness={0.38} />
                </mesh>
                <mesh position={[0, 0.53, 0]}>
                    <cylinderGeometry args={[0.26, 0.26, 0.04, 24]} />
                    <meshStandardMaterial color="#92400e" roughness={0.85} />
                </mesh>
                {[
                    { pos: [-0.1, 0.82, 0.02], rot: [0.18, 0, 0.28], len: 0.44, c: '#22c55e' },
                    { pos: [0.1, 0.88, 0.04], rot: [-0.12, 0, -0.25], len: 0.5, c: '#16a34a' },
                    { pos: [0, 0.9, -0.08], rot: [-0.28, 0, 0.04], len: 0.46, c: '#4ade80' },
                    { pos: [0.05, 0.78, -0.05], rot: [0.22, 0.3, -0.18], len: 0.36, c: '#15803d' },
                ].map((leaf, i) => (
                    <mesh key={i} position={leaf.pos} rotation={leaf.rot} castShadow>
                        <capsuleGeometry args={[0.075, leaf.len, 6, 12]} />
                        <meshStandardMaterial color={leaf.c} roughness={0.5} />
                    </mesh>
                ))}
            </group>

            {/* Floating 3D Magnifying Glass (References 1 & 3) */}
            <Float speed={1.5 * motionSpeed} rotationIntensity={0.08} floatIntensity={0.22}>
                <group position={[3.65, 0.78, 2.25]} rotation={[0.4, -0.58, 0.18]}>
                    <mesh castShadow>
                        <torusGeometry args={[0.62, 0.085, 16, 48]} />
                        <meshStandardMaterial color="#e2e8f0" roughness={0.22} metalness={0.72} />
                    </mesh>
                    <mesh rotation={[Math.PI / 2, 0, 0]}>
                        <cylinderGeometry args={[0.56, 0.56, 0.04, 36]} />
                        <meshPhysicalMaterial
                            color="#bae6fd"
                            transparent
                            opacity={0.45}
                            roughness={0.06}
                            transmission={0.6}
                        />
                    </mesh>
                    <mesh position={[0, -0.66, 0]} castShadow>
                        <cylinderGeometry args={[0.09, 0.09, 0.14, 16]} />
                        <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.25} />
                    </mesh>
                    <mesh position={[0, -1.06, 0]} castShadow>
                        <capsuleGeometry args={[0.095, 0.68, 8, 16]} />
                        <meshStandardMaterial color="#f59e0b" roughness={0.38} />
                    </mesh>
                </group>
            </Float>

            {/* Floating 3D Search Bar Clay Widget (Reference 1) */}
            <Float speed={1.4 * motionSpeed} rotationIntensity={0.05} floatIntensity={0.18}>
                <group position={[-3.35, 1.38, 2.1]} rotation={[0, 0.25, 0]}>
                    <RoundedBox args={[2.35, 0.44, 0.22]} radius={0.1} smoothness={4} castShadow>
                        <meshStandardMaterial color="#ffffff" roughness={0.38} />
                    </RoundedBox>
                    <RoundedBox args={[0.48, 0.44, 0.24]} radius={0.1} smoothness={4} position={[0.93, 0, 0.02]} castShadow>
                        <meshStandardMaterial color="#2563eb" roughness={0.32} />
                    </RoundedBox>
                    <RoundedBox args={[1.15, 0.1, 0.05]} radius={0.04} position={[-0.25, 0, 0.12]}>
                        <meshStandardMaterial color="#cbd5e1" roughness={0.5} />
                    </RoundedBox>
                </group>
            </Float>

            {/* Floating 3D Briefcase Accent (Job Portal Motif) */}
            <Float speed={1.7 * motionSpeed} rotationIntensity={0.12} floatIntensity={0.24}>
                <group position={[4.15, 1.35, -1.85]} rotation={[0.15, -0.4, 0.1]}>
                    <RoundedBox args={[0.76, 0.54, 0.26]} radius={0.08} smoothness={4} castShadow>
                        <meshStandardMaterial color="#f59e0b" roughness={0.42} />
                    </RoundedBox>
                    <RoundedBox args={[0.16, 0.12, 0.29]} radius={0.03} position={[0, 0.04, 0]}>
                        <meshStandardMaterial color="#ffffff" roughness={0.3} />
                    </RoundedBox>
                    <mesh position={[0, 0.34, 0]} castShadow>
                        <torusGeometry args={[0.16, 0.035, 10, 24, Math.PI]} />
                        <meshStandardMaterial color="#d97706" roughness={0.4} />
                    </mesh>
                </group>
            </Float>

            {/* Soft Clay Accent Sphere */}
            <Float speed={1.5 * motionSpeed} rotationIntensity={0.1} floatIntensity={0.2}>
                <mesh position={[-4.35, 1.75, -0.55]} castShadow>
                    <sphereGeometry args={[0.3, 24, 24]} />
                    <meshStandardMaterial color="#fca5a5" roughness={0.45} />
                </mesh>
            </Float>
        </group>
    );
}

function JobMapPin({ job, index, position, isHovered, isFocused, onHover, onSelect }) {
    const pinRef = useRef(null);
    const active = isHovered || isFocused;
    const pinColor = isFocused ? '#ef4444' : PIN_PALETTE[index % PIN_PALETTE.length];

    useFrame((state, delta) => {
        if (!pinRef.current) return;
        const targetScale = active ? 1.36 : 1;
        pinRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 1 - Math.exp(-delta * 9));
        const baseBounce = active
            ? Math.sin(state.clock.elapsedTime * 5) * 0.12 + 0.24
            : Math.sin(state.clock.elapsedTime * 1.8 + index) * 0.03;
        pinRef.current.position.y = THREE.MathUtils.lerp(
            pinRef.current.position.y,
            baseBounce,
            1 - Math.exp(-delta * 8)
        );
    });

    return (
        <group position={position}>
            <group
                ref={pinRef}
                onPointerOver={(e) => {
                    e.stopPropagation();
                    if (onHover) {
                        document.body.style.cursor = 'pointer';
                        onHover(job.id);
                    }
                }}
                onPointerOut={(e) => {
                    e.stopPropagation();
                    document.body.style.cursor = 'auto';
                    onHover?.(null);
                }}
                onClick={(e) => {
                    e.stopPropagation();
                    onSelect?.(job);
                }}
            >
                {/* Invisible generous hit cylinder */}
                <mesh position={[0, 0.45, 0]} visible={false}>
                    <cylinderGeometry args={[0.38, 0.38, 1.05, 12]} />
                    <meshBasicMaterial />
                </mesh>

                {/* Pin pointer cone */}
                <mesh position={[0, 0.26, 0]} rotation={[Math.PI, 0, 0]} castShadow>
                    <coneGeometry args={[0.17, 0.45, 22]} />
                    <meshStandardMaterial color={pinColor} roughness={0.32} />
                </mesh>

                {/* Pin head sphere */}
                <mesh position={[0, 0.51, 0]} castShadow>
                    <sphereGeometry args={[0.22, 24, 24]} />
                    <meshStandardMaterial color={pinColor} roughness={0.28} />
                </mesh>

                {/* Glossy white center dot */}
                <mesh position={[0, 0.51, 0.18]}>
                    <sphereGeometry args={[0.08, 16, 16]} />
                    <meshStandardMaterial color="#ffffff" roughness={0.18} />
                </mesh>

                {/* Ground pulse ring */}
                <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                    <ringGeometry args={[0.2, active ? 0.38 : 0.28, 32]} />
                    <meshBasicMaterial color={pinColor} transparent opacity={active ? 0.6 : 0.28} />
                </mesh>

                {active && (
                    <Html position={[0, 1.08, 0]} center style={{ pointerEvents: 'none' }}>
                        <div className="px-3.5 py-2 rounded-xl bg-white/95 backdrop-blur-md border border-slate-200 shadow-lg whitespace-nowrap">
                            <div className="flex items-center gap-2 text-xs">
                                <span className="font-mono text-[10px] font-bold text-primary-600">
                                    #{String(index + 1).padStart(2, '0')}
                                </span>
                                <span className="font-bold text-slate-900">{job.title}</span>
                            </div>
                            <p className="font-mono text-[10px] text-slate-500 mt-0.5">
                                {job.company?.name} • {job.location}
                            </p>
                        </div>
                    </Html>
                )}
            </group>
        </group>
    );
}

function CameraRig({ pathname, pointerRef, scrollRef, pinPositions, focusedIndex, motionSpeed }) {
    const { camera } = useThree();
    const basePos = useRef(new THREE.Vector3(4.6, 5.6, 10.4));
    const baseLook = useRef(new THREE.Vector3(-2.0, 0.15, 0.1));
    const currentLook = useRef(new THREE.Vector3(-2.0, 0.15, 0.1));

    useEffect(() => {
        if (focusedIndex >= 0 && pinPositions[focusedIndex]) {
            const [px, py, pz] = pinPositions[focusedIndex];
            gsap.to(basePos.current, {
                x: px + 2.3,
                y: py + 3.4,
                z: pz + 5.0,
                duration: 1.05,
                ease: 'power3.inOut',
            });
            gsap.to(baseLook.current, {
                x: px,
                y: py + 0.32,
                z: pz,
                duration: 1.05,
                ease: 'power3.inOut',
            });
            return;
        }

        const preset = getRouteCameraPreset(pathname);
        gsap.to(basePos.current, {
            x: preset.pos[0],
            y: preset.pos[1],
            z: preset.pos[2],
            duration: 1.15,
            ease: 'power3.inOut',
        });
        gsap.to(baseLook.current, {
            x: preset.look[0],
            y: preset.look[1],
            z: preset.look[2],
            duration: 1.15,
            ease: 'power3.inOut',
        });
    }, [pathname, focusedIndex, pinPositions]);

    useFrame((_, delta) => {
        const amp = 0.65 * motionSpeed;
        const scrollShift = Math.min(2.2, scrollRef.current * 0.0018);

        const targetX = basePos.current.x + pointerRef.current.x * amp;
        const targetY = basePos.current.y + pointerRef.current.y * (amp * 0.45) - scrollShift * 0.25;
        const targetZ = basePos.current.z - scrollShift * 0.35;

        const lerpFactor = 1 - Math.exp(-delta * 4.2);
        camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, lerpFactor);
        camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, lerpFactor);
        camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, lerpFactor);

        currentLook.current.lerp(baseLook.current, lerpFactor);
        camera.lookAt(currentLook.current);
    });

    return null;
}

export default function IsometricStudio3D() {
    const location = useLocation();
    const {
        spatialJobs,
        hoveredJobId,
        focusedJobId,
        setHoveredJobId,
        onSatelliteSelect,
        motionMode,
    } = useSpatial();

    const pointerRef = useRef({ x: 0, y: 0 });
    const scrollRef = useRef(0);
    const motionSpeed = motionMode === 'calm' ? 0.3 : 1;

    useEffect(() => {
        const handlePointerMove = (e) => {
            pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
            pointerRef.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
        };
        const handleScroll = () => {
            scrollRef.current = window.scrollY || 0;
        };

        window.addEventListener('pointermove', handlePointerMove, { passive: true });
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => {
            window.removeEventListener('pointermove', handlePointerMove);
            window.removeEventListener('scroll', handleScroll);
        };
    }, []);

    const visibleJobs = useMemo(() => spatialJobs.slice(0, 12), [spatialJobs]);
    const pinPositions = useMemo(() => computeMapPinPositions(visibleJobs.length), [visibleJobs.length]);
    const focusedIndex = useMemo(
        () => visibleJobs.findIndex((j) => j.id === focusedJobId),
        [visibleJobs, focusedJobId]
    );

    const isInteractiveRoute = location.pathname === '/3d-preview';

    return (
        <div
            className={`fixed inset-0 w-screen h-screen bg-[#f7f9fc] bg-grid-paper ${
                isInteractiveRoute ? 'z-0 pointer-events-auto' : 'z-0 pointer-events-none'
            }`}
        >
            {/* Soft Sky-Blue & Warm Coral Daylight Ambient Washes */}
            <div className="pointer-events-none fixed -top-36 -right-32 w-[680px] h-[680px] rounded-full bg-sky-200/50 blur-3xl" />
            <div className="pointer-events-none fixed -bottom-36 -left-24 w-[560px] h-[560px] rounded-full bg-rose-100/60 blur-3xl" />

            <WebGLErrorBoundary>
                <Canvas
                    shadows
                    dpr={[1, 1.75]}
                    camera={{ position: [4.6, 5.6, 10.4], fov: 40, near: 0.1, far: 100 }}
                    gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
                >
                    <ambientLight intensity={0.82} color="#ffffff" />
                    <hemisphereLight intensity={0.68} color="#eff6ff" groundColor="#f1f5f9" />
                    <directionalLight
                        position={[9, 14, 8]}
                        intensity={1.4}
                        color="#fffbeb"
                        castShadow
                        shadow-mapSize-width={1024}
                        shadow-mapSize-height={1024}
                    />
                    <directionalLight position={[-8, 6, -6]} intensity={0.55} color="#bae6fd" />

                    <group position={[0, -0.35, 0]}>
                        <IsometricBoard pinPositions={pinPositions} motionSpeed={motionSpeed} />

                        {visibleJobs.map((job, idx) => (
                            <JobMapPin
                                key={job.id}
                                job={job}
                                index={idx}
                                position={pinPositions[idx]}
                                isHovered={hoveredJobId === job.id}
                                isFocused={focusedJobId === job.id}
                                onHover={isInteractiveRoute ? setHoveredJobId : undefined}
                                onSelect={isInteractiveRoute ? onSatelliteSelect : undefined}
                            />
                        ))}

                        <ContactShadows
                            position={[0, -0.22, 0]}
                            opacity={0.24}
                            scale={16}
                            blur={2.4}
                            far={4}
                            color="#0f172a"
                        />
                    </group>

                    <CameraRig
                        pathname={location.pathname}
                        pointerRef={pointerRef}
                        scrollRef={scrollRef}
                        pinPositions={pinPositions}
                        focusedIndex={focusedIndex}
                        motionSpeed={motionSpeed}
                    />
                </Canvas>
            </WebGLErrorBoundary>
        </div>
    );
}

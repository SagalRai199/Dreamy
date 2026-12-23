import { useFrame } from "@react-three/fiber";
import { forwardRef, useMemo, useRef } from "react";
import * as THREE from "three";
const grad = new THREE.DataTexture(new Uint8Array([150, 150, 150, 255, 215, 215, 215, 255, 255, 255, 255, 255]), 3, 1);
grad.needsUpdate = true;
const G = {
    sphere: new THREE.SphereGeometry(1, 24, 16),
    box: new THREE.BoxGeometry(1, 1, 1),
    cone: new THREE.ConeGeometry(1, 1, 16),
    cyl: new THREE.CylinderGeometry(1, 1, 1, 12),
    ring: new THREE.TorusGeometry(1, 0.34, 8, 24),
    capsule: new THREE.CapsuleGeometry(1, 1, 5, 12),
    head: new THREE.LatheGeometry(
        [
            [0.015, -0.51],
            [0.18, -0.49],
            [0.31, -0.39],
            [0.4, -0.22],
            [0.445, 0.02],
            [0.42, 0.25],
            [0.32, 0.43],
            [0.14, 0.51],
            [0, 0.52],
        ].map(([x, y]) => new THREE.Vector2(x, y)),
        32,
    ),
    torso: new THREE.LatheGeometry(
        [
            [0.17, -0.43],
            [0.25, -0.34],
            [0.29, -0.12],
            [0.32, 0.2],
            [0.25, 0.4],
            [0.16, 0.43],
            [0, 0.43],
        ].map(([x, y]) => new THREE.Vector2(x, y)),
        24,
    ),
    skirt: new THREE.LatheGeometry(
        [
            [0.25, -0.19],
            [0.4, -0.14],
            [0.37, 0.12],
            [0.27, 0.2],
            [0, 0.2],
        ].map(([x, y]) => new THREE.Vector2(x, y)),
        24,
    ),
    lock: new THREE.LatheGeometry(
        [
            [0, -0.5],
            [0.06, -0.42],
            [0.13, -0.18],
            [0.16, 0.12],
            [0.12, 0.36],
            [0.045, 0.49],
            [0, 0.5],
        ].map(([x, y]) => new THREE.Vector2(x, y)),
        16,
    ),
    mouth: new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
            new THREE.Vector3(-0.075, 0.025, 0),
            new THREE.Vector3(-0.04, -0.012, 0),
            new THREE.Vector3(0, -0.022, 0),
            new THREE.Vector3(0.04, -0.012, 0),
            new THREE.Vector3(0.075, 0.025, 0),
        ]),
        16,
        0.012,
        6,
        false,
    ),
};
const mats = {};
const mat = (c, glow) =>
    (mats[c + !!glow] ||= new THREE.MeshStandardMaterial({
        color: c,
        roughness: 0.72,
        metalness: 0.02,
        emissive: glow ? c : "#000",
        emissiveIntensity: glow ? 1.1 : 0.05,
    }));
export const M = forwardRef(({ g = "sphere", c, p, s = 1, r, glow }, ref) => (
    <mesh
        ref={ref}
        geometry={G[g]}
        material={mat(c, glow)}
        position={p}
        scale={s}
        rotation={r}
        castShadow
        receiveShadow
    />
));
export const Shadow = ({ r = 0.6 }) => (
    <mesh rotation-x={-Math.PI / 2} position-y={0.05}>
        <circleGeometry args={[r, 20]} />
        <meshBasicMaterial color="#4d315d" transparent opacity={0.16} depthWrite={false} />
    </mesh>
);

// Redesigned character art: smooth organic forms, detailed hair, expressive faces, and animated accessories.
function HairLock({ points, radius = 0.055, color }) {
    const geometry = useMemo(() => {
        const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
        return new THREE.TubeGeometry(curve, 20, radius, 8, false);
    }, [points, radius]);
    return (
        <mesh geometry={geometry} castShadow>
            <meshStandardMaterial color={color} roughness={0.48} metalness={0.04} />
        </mesh>
    );
}

function SoftEye({ refName, position, iris = "#7e5e78", eyeScale = 1 }) {
    return (
        <group ref={refName} position={position} scale={eyeScale}>
            <mesh scale={[0.145, 0.19, 0.065]} castShadow>
                <sphereGeometry args={[1, 24, 16]} />
                <meshPhysicalMaterial color="#fffaf7" roughness={0.18} clearcoat={0.5} />
            </mesh>
            <mesh position={[0, -0.012, 0.058]} scale={[0.095, 0.125, 0.038]}>
                <sphereGeometry args={[1, 20, 14]} />
                <meshPhysicalMaterial color={iris} roughness={0.24} clearcoat={0.8} />
            </mesh>
            <mesh position={[0, -0.01, 0.091]} scale={[0.048, 0.075, 0.018]}>
                <sphereGeometry args={[1, 16, 12]} />
                <meshStandardMaterial color="#251827" roughness={0.12} />
            </mesh>
            <mesh position={[-0.038, 0.064, 0.102]} scale={0.027}>
                <sphereGeometry args={[1, 12, 8]} />
                <meshBasicMaterial color="#ffffff" />
            </mesh>
            <mesh position={[0.034, -0.055, 0.096]} scale={0.012}>
                <sphereGeometry args={[1, 10, 8]} />
                <meshBasicMaterial color="#ffd5df" />
            </mesh>
        </group>
    );
}

function ChibiEye({ refName, position, iris = "#7a5038" }) {
    return (
        <group ref={refName} position={position}>
            <mesh scale={[0.22, 0.245, 0.065]}>
                <sphereGeometry args={[1, 28, 18]} />
                <meshPhysicalMaterial color="#fffaf7" roughness={0.16} clearcoat={0.72} />
            </mesh>
            <mesh position={[0, -0.018, 0.058]} scale={[0.148, 0.17, 0.04]}>
                <sphereGeometry args={[1, 24, 16]} />
                <meshPhysicalMaterial color={iris} roughness={0.2} clearcoat={0.9} />
            </mesh>
            <mesh position={[0, -0.018, 0.094]} scale={[0.076, 0.102, 0.018]}>
                <sphereGeometry args={[1, 18, 12]} />
                <meshStandardMaterial color="#2d1d1c" roughness={0.12} />
            </mesh>
            <mesh position={[-0.062, 0.078, 0.107]} scale={[0.045, 0.052, 0.014]}>
                <sphereGeometry args={[1, 14, 10]} />
                <meshBasicMaterial color="#ffffff" />
            </mesh>
            <mesh position={[0.058, -0.082, 0.097]} scale={[0.02, 0.024, 0.009]}>
                <sphereGeometry args={[1, 12, 8]} />
                <meshBasicMaterial color="#ffe9cc" />
            </mesh>
        </group>
    );
}

export default function Person({
    hair = "#5a3a32",
    shirt = "#ff8fb4",
    pants = "#ffd6bd",
    scarf,
    girl = true,
    state,
    wave,
    cinematic = false,
}) {
    const root = useRef(),
        head = useRef(),
        body = useRef(),
        leftEye = useRef(),
        rightEye = useRef();
    const legs = [useRef(), useRef()],
        arms = [useRef(), useRef()],
        forearms = [useRef(), useRef()];

    useFrame(({ clock }) => {
        const t = clock.elapsedTime;
        const s = state?.current;
        const speed = s?.speed || 0;
        const running = speed > 5;
        const stride = speed ? Math.sin(t * (running ? 13 : 8)) * (running ? 0.82 : 0.46) : 0;
        const acting = s && performance.now() < s.act;
        const happy = wave && (t % 10 < 2 || (s && performance.now() < s.happy));

        legs.forEach((leg, i) => {
            if (!leg.current) return;
            leg.current.rotation.x = s?.sit
                ? -1.42
                : i
                  ? THREE.MathUtils.lerp(leg.current.rotation.x, stride, 0.16)
                  : THREE.MathUtils.lerp(leg.current.rotation.x, -stride, 0.16);
        });
        arms.forEach((arm, i) => {
            if (!arm.current) return;
            const idle = Math.sin(t * 1.15 + i * 1.7) * 0.025;
            arm.current.rotation.x = acting ? -1.08 : i ? -stride * 0.72 : stride * 0.72 + idle;
            arm.current.rotation.z = (i ? 1 : -1) * (0.13 + (happy && i ? 1.55 + Math.sin(t * 9) * 0.28 : 0));
            arm.current.rotation.y = Math.sin(t * 0.7 + i) * 0.055;
            if (forearms[i].current)
                forearms[i].current.rotation.x = THREE.MathUtils.lerp(
                    forearms[i].current.rotation.x,
                    acting ? -0.42 : 0,
                    0.14,
                );
        });
        if (body.current) {
            body.current.position.y = Math.sin(t * 2.2) * 0.018 + (cinematic ? Math.sin(t * 1.35) * 0.012 : 0);
            body.current.rotation.z = Math.sin(t * 0.72) * 0.012;
        }
        if (head.current) {
            head.current.rotation.y = Math.sin(t * 0.31) * 0.09;
            head.current.rotation.x = Math.sin(t * 0.43) * 0.022;
            head.current.rotation.z = Math.sin(t * 0.24) * 0.018;
        }
        const blinkCycle = t % 4.8;
        const blink = blinkCycle > 4.58 && blinkCycle < 4.72 ? 0.08 : 1;
        [leftEye, rightEye].forEach(ref => {
            if (ref.current) ref.current.scale.y = THREE.MathUtils.lerp(ref.current.scale.y, blink, 0.32);
        });
    });

    const skin = "#f7cfb8";
    const hairDark = hair;

    return (
        <group ref={root}>
            <group ref={body}>
                {[-0.19, 0.19].map((x, i) => (
                    <group key={x} ref={legs[i]} position={[x, 0.62, 0]}>
                        <mesh castShadow scale={[0.145, 0.34, 0.15]} position={[0, -0.16, 0]}>
                            <capsuleGeometry args={[1, 1, 7, 12]} />
                            <meshStandardMaterial color={pants} roughness={0.65} />
                        </mesh>
                        <mesh castShadow scale={[0.16, 0.11, 0.25]} position={[0, -0.5, 0.115]}>
                            <sphereGeometry args={[1, 18, 12]} />
                            <meshPhysicalMaterial color="#fffaf4" roughness={0.32} clearcoat={0.15} />
                        </mesh>
                        <mesh castShadow scale={[0.18, 0.072, 0.27]} position={[0, -0.48, 0.15]}>
                            <sphereGeometry args={[1, 18, 12]} />
                            <meshStandardMaterial color={shirt} roughness={0.48} />
                        </mesh>
                        <mesh scale={[0.145, 0.025, 0.22]} position={[0, -0.555, 0.13]}>
                            <sphereGeometry args={[1, 16, 10]} />
                            <meshStandardMaterial color="#f2d9b7" roughness={0.5} />
                        </mesh>
                    </group>
                ))}

                <mesh castShadow scale={[0.43, 0.56, 0.31]} position={[0, 1.03, 0]}>
                    <sphereGeometry args={[1, 28, 18]} />
                    <meshPhysicalMaterial color={shirt} roughness={0.58} clearcoat={0.08} />
                </mesh>
                {girl && (
                    <mesh castShadow position={[0, 0.67, 0]} scale={[0.47, 0.44, 0.37]}>
                        <sphereGeometry args={[1, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.74]} />
                        <meshPhysicalMaterial
                            color={THREE.Color ? shirt : shirt}
                            roughness={0.62}
                            side={THREE.DoubleSide}
                        />
                    </mesh>
                )}
                <mesh castShadow scale={[0.34, 0.055, 0.25]} position={[0, 1.48, 0.01]}>
                    <torusGeometry args={[1, 0.12, 10, 32]} />
                    <meshStandardMaterial color="#fff4df" roughness={0.55} />
                </mesh>

                {[-0.38, 0.38].map((x, i) => (
                    <group key={x} ref={arms[i]} position={[x, 1.32, 0]}>
                        <mesh castShadow scale={[0.13, 0.24, 0.13]} position={[0, -0.17, 0]}>
                            <capsuleGeometry args={[1, 1, 7, 12]} />
                            <meshStandardMaterial color={shirt} roughness={0.62} />
                        </mesh>
                        <mesh castShadow scale={[0.095, 0.22, 0.095]} position={[0, -0.42, 0]}>
                            <capsuleGeometry args={[1, 1, 7, 12]} />
                            <meshStandardMaterial color={skin} roughness={0.68} />
                        </mesh>
                        <group ref={forearms[i]} position={[0, -0.58, 0]}>
                            <mesh castShadow scale={[0.115, 0.105, 0.115]}>
                                <sphereGeometry args={[1, 20, 14]} />
                                <meshStandardMaterial color={skin} roughness={0.68} />
                            </mesh>
                            {[-0.055, -0.018, 0.018, 0.055].map((fx, fi) => (
                                <mesh
                                    key={fi}
                                    castShadow
                                    position={[fx, -0.09, 0.045]}
                                    scale={[0.018, 0.065 - fi * 0.008, 0.018]}
                                >
                                    <capsuleGeometry args={[1, 1, 5, 8]} />
                                    <meshStandardMaterial color={skin} roughness={0.7} />
                                </mesh>
                            ))}
                        </group>
                    </group>
                ))}

                {scarf && (
                    <group>
                        <mesh scale={[0.34, 0.075, 0.29]} position={[0, 1.43, 0]}>
                            <torusGeometry args={[1, 0.13, 10, 28]} />
                            <meshStandardMaterial color={scarf} roughness={0.68} />
                        </mesh>
                        <mesh
                            castShadow
                            scale={[0.07, 0.36, 0.025]}
                            position={[0.1, 1.12, 0.32]}
                            rotation={[0.05, 0, -0.16]}
                        >
                            <capsuleGeometry args={[1, 1, 7, 10]} />
                            <meshStandardMaterial color={scarf} roughness={0.68} />
                        </mesh>
                    </group>
                )}

                <group ref={head} position={[0, 1.92, 0]} scale={[0.94, 0.97, 0.94]}>
                    <mesh castShadow scale={[0.48, 0.54, 0.43]}>
                        <sphereGeometry args={[1, 32, 24]} />
                        <meshPhysicalMaterial color={skin} roughness={0.48} clearcoat={0.12} />
                    </mesh>
                    <mesh castShadow scale={[0.53, 0.55, 0.48]} position={[0, 0.16, -0.08]}>
                        <sphereGeometry args={[1, 32, 20]} />
                        <meshStandardMaterial color={hairDark} roughness={0.42} />
                    </mesh>
                    <mesh castShadow scale={[0.48, 0.48, 0.22]} position={[0, -0.02, -0.38]}>
                        <sphereGeometry args={[1, 24, 16]} />
                        <meshStandardMaterial color={hairDark} roughness={0.46} />
                    </mesh>

                    {[-0.38, -0.26, -0.12, 0.02, 0.16, 0.29, 0.4].map((x, i) => (
                        <HairLock
                            key={i}
                            color={hairDark}
                            radius={0.065 - i * 0.002}
                            points={[
                                [x, 0.43 - (i % 2) * 0.025, 0.29],
                                [x * 1.08, 0.33, 0.43],
                                [x * 1.18, 0.12, 0.46],
                                [x * 1.08, -0.06 + (i % 3) * 0.03, 0.39],
                            ]}
                        />
                    ))}
                    {[-0.46, -0.38, 0.38, 0.46].map((x, i) => (
                        <HairLock
                            key={x}
                            color={hairDark}
                            radius={0.09}
                            points={[
                                [x, 0.05, -0.02],
                                [x * 1.05, -0.18 - (i % 2) * 0.04, -0.02],
                                [x * 1.12, -0.5 - (i % 2) * 0.08, 0.04],
                                [x * 1.08, -0.68 - (i % 2) * 0.1, 0.12],
                            ]}
                        />
                    ))}

                    <SoftEye refName={leftEye} position={[-0.205, 0.018, 0.405]} iris="#84677f" />
                    <SoftEye refName={rightEye} position={[0.205, 0.018, 0.405]} iris="#84677f" />

                    {[-0.32, 0.32].map((x, i) => (
                        <mesh key={i} position={[x, -0.18, 0.39]} scale={[0.09, 0.048, 0.018]}>
                            <sphereGeometry args={[1, 16, 10]} />
                            <meshStandardMaterial color="#f09aa3" transparent opacity={0.58} roughness={0.6} />
                        </mesh>
                    ))}
                    <mesh position={[0, -0.14, 0.43]} scale={[0.038, 0.028, 0.022]}>
                        <sphereGeometry args={[1, 14, 10]} />
                        <meshStandardMaterial color="#d99b82" roughness={0.5} />
                    </mesh>
                    <mesh position={[0, -0.28, 0.418]} rotation={[0.05, 0, 0]} scale={[0.105, 0.045, 0.018]}>
                        <torusGeometry args={[1, 0.035, 8, 20, Math.PI]} />
                        <meshStandardMaterial color="#a85b70" roughness={0.48} />
                    </mesh>

                    {girl && (
                        <group position={[0.36, 0.36, 0.25]}>
                            <mesh scale={[0.13, 0.11, 0.075]}>
                                <torusGeometry args={[1, 0.18, 10, 24]} />
                                <meshStandardMaterial color="#ff86ad" roughness={0.42} />
                            </mesh>
                            <mesh position={[0.08, -0.02, 0.04]} scale={[0.11, 0.09, 0.055]}>
                                <sphereGeometry args={[1, 18, 12]} />
                                <meshStandardMaterial color="#ffc1d3" roughness={0.45} />
                            </mesh>
                        </group>
                    )}
                </group>
            </group>
        </group>
    );
}

export function Companion({ state, cinematic = false }) {
    const root = useRef(),
        body = useRef(),
        head = useRef(),
        leftEye = useRef(),
        rightEye = useRef(),
        leftArm = useRef(),
        rightArm = useRef(),
        leftLeg = useRef(),
        rightLeg = useRef();

    useFrame(({ clock }) => {
        const t = clock.elapsedTime;
        const s = state?.current;
        const speed = s?.speed || 0;
        const acting = s && performance.now() < s.act;
        const stride = speed ? Math.sin(t * (speed > 5 ? 12 : 8)) * (speed > 5 ? 0.48 : 0.28) : 0;

        if (body.current) {
            body.current.position.y = Math.sin(t * 2.8) * 0.035;
            body.current.rotation.z = Math.sin(t * 1.3) * 0.018;
        }
        if (head.current) {
            head.current.rotation.y = Math.sin(t * 0.55) * 0.11 + Math.sin(t * 0.17) * 0.04;
            head.current.rotation.x = Math.sin(t * 0.68) * 0.025;
            head.current.rotation.z = Math.sin(t * 0.43) * 0.018;
        }
        if (leftLeg.current)
            leftLeg.current.rotation.x = THREE.MathUtils.lerp(leftLeg.current.rotation.x, -stride, 0.18);
        if (rightLeg.current)
            rightLeg.current.rotation.x = THREE.MathUtils.lerp(rightLeg.current.rotation.x, stride, 0.18);
        if (leftArm.current)
            leftArm.current.rotation.z = THREE.MathUtils.lerp(
                leftArm.current.rotation.z,
                acting ? 1.15 : stride * 0.55 - 0.12,
                0.16,
            );
        if (rightArm.current)
            rightArm.current.rotation.z = THREE.MathUtils.lerp(
                rightArm.current.rotation.z,
                acting ? -1.15 : -stride * 0.55 + 0.12,
                0.16,
            );

        const blinkCycle = t % 5.1;
        const blink = blinkCycle > 4.9 && blinkCycle < 5.04 ? 0.09 : 1;
        [leftEye, rightEye].forEach(ref => {
            if (ref.current) ref.current.scale.y = THREE.MathUtils.lerp(ref.current.scale.y, blink, 0.38);
        });
        if (root.current) root.current.rotation.y = Math.sin(t * 0.42) * 0.055;
    });

    const skin = "#f3c3a6";
    const hair = "#302229";

    return (
        <group ref={root}>
            <group ref={body}>
                {/* legs and shorts */}
                {[-0.19, 0.19].map((x, i) => (
                    <group key={x} ref={i ? rightLeg : leftLeg} position={[x, 0.48, 0]}>
                        <mesh castShadow position={[0, -0.16, 0]} scale={[0.13, 0.23, 0.14]}>
                            <capsuleGeometry args={[1, 1, 7, 12]} />
                            <meshStandardMaterial color="#6f6b75" roughness={0.75} />
                        </mesh>
                        <mesh castShadow position={[0, -0.42, 0.08]} scale={[0.16, 0.095, 0.23]}>
                            <sphereGeometry args={[1, 18, 12]} />
                            <meshPhysicalMaterial color="#fff7eb" roughness={0.32} clearcoat={0.12} />
                        </mesh>
                        <mesh position={[0, -0.43, 0.19]} scale={[0.12, 0.018, 0.16]}>
                            <sphereGeometry args={[1, 14, 8]} />
                            <meshStandardMaterial color="#b9a887" roughness={0.55} />
                        </mesh>
                        {[0, 1, 2].map(n => (
                            <mesh
                                key={n}
                                position={[-0.055 + n * 0.055, -0.39, 0.29]}
                                rotation={[0, 0, n === 1 ? 0.12 : -0.12]}
                                scale={[0.025, 0.012, 0.04]}
                            >
                                <sphereGeometry args={[1, 8, 6]} />
                                <meshStandardMaterial color="#fffdf7" roughness={0.35} />
                            </mesh>
                        ))}
                    </group>
                ))}

                {/* soft green shirt */}
                <mesh castShadow position={[0, 0.92, 0]} scale={[0.38, 0.43, 0.29]}>
                    <sphereGeometry args={[1, 28, 18]} />
                    <meshPhysicalMaterial color="#9fc59a" roughness={0.58} clearcoat={0.06} />
                </mesh>
                <mesh position={[0, 0.7, 0]} scale={[0.36, 0.16, 0.27]}>
                    <sphereGeometry args={[1, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.7]} />
                    <meshStandardMaterial color="#9fc59a" roughness={0.64} />
                </mesh>
                <mesh position={[0.12, 0.98, 0.26]} scale={[0.055, 0.055, 0.012]}>
                    <torusGeometry args={[1, 0.16, 8, 16]} />
                    <meshStandardMaterial color="#d9c888" roughness={0.38} />
                </mesh>

                {/* knitted scarf */}
                <mesh castShadow position={[0, 1.24, 0.03]} scale={[0.38, 0.13, 0.31]}>
                    <torusGeometry args={[1, 0.15, 12, 32]} />
                    <meshStandardMaterial color="#c9b080" roughness={0.72} />
                </mesh>
                <mesh
                    castShadow
                    position={[-0.16, 0.98, 0.29]}
                    rotation={[0.12, 0.05, 0.12]}
                    scale={[0.12, 0.4, 0.055]}
                >
                    <boxGeometry args={[1, 1, 1]} />
                    <meshStandardMaterial color="#a89570" roughness={0.78} />
                </mesh>
                {[-0.16, -0.06, 0.04].map((x, i) => (
                    <mesh key={i} position={[x, 0.61 - i * 0.02, 0.33]} scale={[0.018, 0.07, 0.018]}>
                        <boxGeometry args={[1, 1, 1]} />
                        <meshStandardMaterial color="#806d52" />
                    </mesh>
                ))}

                {/* arms and hands */}
                {[-0.39, 0.39].map((x, i) => (
                    <group
                        key={x}
                        ref={i ? rightArm : leftArm}
                        position={[x, 1.1, 0]}
                        rotation={[0, 0, (i ? -1 : 1) * 0.12]}
                    >
                        <mesh castShadow position={[0, -0.19, 0]} scale={[0.095, 0.22, 0.095]}>
                            <capsuleGeometry args={[1, 1, 7, 12]} />
                            <meshStandardMaterial color="#9fc59a" roughness={0.58} />
                        </mesh>
                        <mesh castShadow position={[0, -0.39, 0]} scale={[0.085, 0.12, 0.085]}>
                            <sphereGeometry args={[1, 16, 12]} />
                            <meshPhysicalMaterial color={skin} roughness={0.58} clearcoat={0.08} />
                        </mesh>
                        {[0, 1, 2].map(n => (
                            <mesh key={n} position={[(n - 1) * 0.045, -0.5, 0.015]} scale={[0.022, 0.055, 0.022]}>
                                <capsuleGeometry args={[1, 0.55, 4, 8]} />
                                <meshStandardMaterial color={skin} roughness={0.62} />
                            </mesh>
                        ))}
                    </group>
                ))}

                {/* oversized expressive head */}
                <group ref={head} position={[0, 1.66, 0]}>
                    <mesh castShadow scale={[0.54, 0.58, 0.48]}>
                        <sphereGeometry args={[1, 32, 24]} />
                        <meshPhysicalMaterial color={skin} roughness={0.38} clearcoat={0.16} />
                    </mesh>
                    {[-0.42, 0.42].map((x, i) => (
                        <mesh key={i} position={[x, -0.03, 0.38]} scale={[0.13, 0.16, 0.045]}>
                            <sphereGeometry args={[1, 16, 10]} />
                            <meshPhysicalMaterial color="#fac7aa" roughness={0.42} clearcoat={0.08} />
                        </mesh>
                    ))}

                    {/* ears */}
                    {[-0.47, 0.47].map((x, i) => (
                        <mesh key={i} position={[x, -0.02, 0]} scale={[0.105, 0.13, 0.055]}>
                            <sphereGeometry args={[1, 16, 10]} />
                            <meshStandardMaterial color={skin} roughness={0.52} />
                        </mesh>
                    ))}

                    {/* tousled dark hair cap */}
                    <mesh castShadow position={[0, 0.27, -0.04]} scale={[0.54, 0.43, 0.49]}>
                        <sphereGeometry args={[1, 32, 20]} />
                        <meshStandardMaterial color={hair} roughness={0.38} />
                    </mesh>
                    {[
                        [-0.35, 0.34, 0.28, -0.7],
                        [-0.2, 0.42, 0.35, -0.36],
                        [-0.05, 0.44, 0.39, -0.05],
                        [0.12, 0.42, 0.37, 0.28],
                        [0.29, 0.36, 0.31, 0.58],
                    ].map(([x, y, z, rz], i) => (
                        <mesh
                            key={i}
                            castShadow
                            position={[x, y - 0.02, z]}
                            rotation={[0.2, 0, rz]}
                            scale={[0.13, 0.25 - i * 0.012, 0.12]}
                        >
                            <sphereGeometry args={[1, 16, 10]} />
                            <meshStandardMaterial color={i % 2 ? "#3a2932" : hair} roughness={0.38} />
                        </mesh>
                    ))}
                    {[-0.43, 0.43].map((x, i) => (
                        <HairLock
                            key={i}
                            color={hair}
                            radius={0.095}
                            points={[
                                [x, 0.25, 0.05],
                                [x * 1.04, -0.05, 0.22],
                                [x * 1.08, -0.31, 0.26],
                                [x * 1.02, -0.43, 0.2],
                            ]}
                        />
                    ))}

                    {/* bangs */}
                    {[-0.34, -0.17, 0, 0.17, 0.34].map((x, i) => (
                        <HairLock
                            key={i}
                            color={i % 2 ? "#35252d" : hair}
                            radius={0.07}
                            points={[
                                [x, 0.4, 0.31],
                                [x + (i - 2) * 0.025, 0.22, 0.43],
                                [x + (i - 2) * 0.038, 0.02 - i * 0.012, 0.44],
                                [x + (i - 2) * 0.03, -0.1, 0.38],
                            ]}
                        />
                    ))}

                    <ChibiEye refName={leftEye} position={[-0.235, 0.055, 0.43]} iris="#77543f" />
                    <ChibiEye refName={rightEye} position={[0.235, 0.055, 0.43]} iris="#77543f" />
                    {[-0.21, 0.21].map((x, i) => (
                        <mesh
                            key={i}
                            position={[x, 0.31, 0.43]}
                            rotation={[0, 0, (i ? -1 : 1) * 0.08]}
                            scale={[0.105, 0.018, 0.012]}
                        >
                            <capsuleGeometry args={[1, 0.55, 5, 8]} />
                            <meshStandardMaterial color="#4a332e" roughness={0.58} />
                        </mesh>
                    ))}
                    <mesh position={[0, -0.145, 0.465]} scale={[0.032, 0.038, 0.018]}>
                        <sphereGeometry args={[1, 12, 8]} />
                        <meshPhysicalMaterial color="#dda17f" roughness={0.42} clearcoat={0.08} />
                    </mesh>
                    <mesh position={[0, -0.26, 0.445]} scale={[0.13, 0.055, 0.012]}>
                        <torusGeometry args={[1, 0.018, 8, 24, Math.PI]} />
                        <meshStandardMaterial color="#b96a75" roughness={0.42} />
                    </mesh>
                    {[-0.34, 0.34].map((x, i) => (
                        <mesh key={i} position={[x, -0.12, 0.405]} scale={[0.095, 0.047, 0.012]}>
                            <sphereGeometry args={[1, 16, 10]} />
                            <meshStandardMaterial color="#ef9f9f" transparent opacity={0.58} />
                        </mesh>
                    ))}
                </group>

                {/* tiny magical spark */}
                <mesh position={[0.38, 1.75, 0.38]} scale={[0.045, 0.08, 0.045]} rotation={[0, 0, 0.35]}>
                    <octahedronGeometry args={[1, 0]} />
                    <meshStandardMaterial color="#ffe58a" emissive="#ffe58a" emissiveIntensity={1.8} />
                </mesh>
            </group>
        </group>
    );
}

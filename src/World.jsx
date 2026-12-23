import { Html, Sparkles } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { AnimatePresence, motion } from "framer-motion";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { sfx } from "./audio";
import { CATS } from "./config";
import Person, { Companion, M, Shadow } from "./Person";
import { FLOWERS, hill, NPCS, PLACES, QUESTS, THINGS } from "./world";
const v = new THREE.Vector3(),
    day = new THREE.Color("#78c7f4"),
    dusk = new THREE.Color("#5b4a8f");

const turn = (o, a, k) => {
    o.rotation.y += Math.atan2(Math.sin(a - o.rotation.y), Math.cos(a - o.rotation.y)) * k;
};

function Land() {
    const geo = useMemo(() => {
        const g = new THREE.PlaneGeometry(130, 130, 90, 90);
        g.rotateX(-Math.PI / 2);
        const p = g.attributes.position;
        for (let i = 0; i < p.count; i++) p.setY(i, hill(p.getX(i), p.getZ(i)));
        g.computeVertexNormals();
        return g;
    }, []);
    const blooms = useRef(),
        trunks = useRef(),
        crowns = useRef(),
        branches = useRef(),
        leafClumps = useRef();
    useLayoutEffect(() => {
        const o = new THREE.Object3D(),
            col = new THREE.Color(),
            cs = ["#ff9fc2", "#fff6d8", "#c3a6ff", "#ffd27d"];
        for (let i = 0; i < 900; i++) {
            const x = Math.sin(i * 91.7) * 55,
                z = Math.sin(i * 47.3 + 1) * 55;
            o.position.set(x, hill(x, z) + 0.15, z);
            o.updateMatrix();
            blooms.current.setMatrixAt(i, o.matrix);
            blooms.current.setColorAt(i, col.set(cs[i % 4]));
        }
        const spots = [];
        for (let i = 0; spots.length < 130; i++) {
            const a = i * 2.4,
                r = i < 80 ? 57 + (i % 3) * 2 : 14 + ((i * 7) % 40),
                x = Math.cos(a) * r,
                z = Math.sin(a) * r;
            if (i < 80 || PLACES.every(([, px, pz]) => Math.hypot(x - px, z - pz) > 10)) spots.push([x, z]);
        }
        spots.forEach(([x, z], i) => {
            const k = 0.8 + (i % 5) * 0.15,
                y = hill(x, z);
            o.position.set(x, y + k, z);
            o.scale.set(0.3, 2 * k, 0.3);
            o.updateMatrix();
            trunks.current.setMatrixAt(i, o.matrix);
            o.position.y = y + 2.6 * k;
            o.scale.setScalar(1.5 * k);
            o.updateMatrix();
            crowns.current.setMatrixAt(i, o.matrix);
            crowns.current.setColorAt(i, col.set(["#ffb8d4", "#cdb8f5", "#9fdcae", "#efbd96"][i % 4]));
            for (let j = 0; j < 2; j++) {
                const side = j ? 1 : -1,
                    tx = x + side * k * 0.72,
                    tz = z + (j - 0.5) * k * 0.35,
                    ty = y + k * 2.1;
                o.position.set(tx, ty, tz);
                o.rotation.set(0, 0, side * 0.62);
                o.scale.set(0.075 * k, 0.8 * k, 0.075 * k);
                o.updateMatrix();
                branches.current.setMatrixAt(i * 2 + j, o.matrix);
                o.rotation.set(0, i * 0.37, 0);
                o.position.set(tx + (j ? -0.25 : 0.25) * k, ty + 1.05 * k, tz);
                o.scale.setScalar(0.55 * k);
                o.updateMatrix();
                if (leafClumps.current) {
                    leafClumps.current.setMatrixAt(i * 2 + j, o.matrix);
                    leafClumps.current.setColorAt(i * 2 + j, col.set(j ? "#b6dcaa" : "#76b88a"));
                }
            }
            o.rotation.set(0, 0, 0);
        });
    }, []);
    return (
        <>
            <mesh geometry={geo}>
                <meshStandardMaterial color="#79b96f" roughness={0.78} metalness={0.01} />
            </mesh>
            <instancedMesh ref={blooms} args={[null, null, 900]} frustumCulled={false}>
                <icosahedronGeometry args={[0.13, 0]} />
                <meshLambertMaterial />
            </instancedMesh>
            <instancedMesh ref={trunks} args={[null, null, 130]} frustumCulled={false}>
                <cylinderGeometry args={[1, 1.3, 1, 6]} />
                <meshLambertMaterial color="#b88a7a" />
            </instancedMesh>
            <instancedMesh ref={crowns} args={[null, null, 130]} frustumCulled={false}>
                <dodecahedronGeometry args={[1, 1]} />
                <meshLambertMaterial />
            </instancedMesh>
            <instancedMesh ref={branches} args={[null, null, 260]} frustumCulled={false}>
                <cylinderGeometry args={[0.08, 0.12, 1, 7]} />
                <meshStandardMaterial color="#8a684d" roughness={0.9} />
            </instancedMesh>
            <instancedMesh ref={leafClumps} args={[null, null, 260]} frustumCulled={false}>
                <dodecahedronGeometry args={[1, 0]} />
                <meshStandardMaterial roughness={0.78} />
            </instancedMesh>
            {PLACES.slice(1).flatMap(([n, x, z]) =>
                Array.from({ length: 24 }, (_, i) => {
                    const t = i / 24,
                        px = x * t + Math.sin(t * Math.PI * 2) * 0.6,
                        pz = -8 + (z + 8) * t;
                    return (
                        <M
                            key={n + i}
                            g="box"
                            s={[1.15, 0.055, 1.45]}
                            c="#f1e4c5"
                            p={[px, hill(px, pz) + 0.035, pz]}
                            r={[0, t * 2.2, 0]}
                        />
                    );
                }),
            )}
            {/* cottage */}
            <group position={[-30, 0, -22]}>
                <M g="box" s={[5.0, 3.0, 4.0]} c="#ffe3ea" p={[0, 1.5, 0]} />
                <M g="cone" s={[4.2, 2.4, 4.2]} c="#b9a0e8" p={[0, 4.2, 0]} r={[0, Math.PI / 4, 0]} />
                <M g="box" s={[1.1, 1.8, 0.1]} c="#9fd8c4" p={[0, 0.9, 2.03]} />
                {[-1.6, 1.6].map(x => (
                    <M key={x} g="box" s={[0.8, 0.8, 0.1]} c="#ffe9a0" glow p={[x, 1.8, 2.03]} />
                ))}
            </group>
            <group position={[13, 0, 8]}>
                <M g="cyl" s={[4.0, 0.1, 4.0]} c="#9fd3f2" p={[13, 0.03, 8]} />
                {[
                    [12, 7],
                    [14, 9.5],
                    [15, 7],
                ].map(([x, z], i) => (
                    <group key={i} position={[x, 0.25, z]}>
                        <M c="#fff7c9" s={[0.45, 0.3, 0.6]} />
                        <M c="#fff7c9" p={[0, 0.35, 0.4]} s={0.24} />
                        <M g="cone" s={[0.1, 0.25, 0.1]} c="#ffa34d" p={[0, 0.33, 0.7]} r={[1.57, 0, 0]} />
                    </group>
                ))}
                {[
                    [11, 10],
                    [15.5, 9],
                    [12, 5.5],
                ].map(([x, z]) => (
                    <M key={x} g="cyl" s={[0.6, 0.04, 0.6]} c="#6fbf8f" p={[x, 0.11, z]} />
                ))}
            </group>
            <group position={[32, 5, -28.6]}>
                <M g="box" s={[2.4, 0.2, 0.8]} c="#d7a88a" p={[0, 0.6, 0]} />
                <M g="box" s={[2.4, 0.8, 0.15]} c="#d7a88a" p={[0, 1.2, -0.4]} />
            </group>
            <M g="box" s={[0.65, 0.08, 0.48]} c="#fff7df" glow p={[32, 5.75, -28.6]} />
            <M g="cone" s={[0.5, 0.8, 0.5]} c="#ffe27a" glow p={[6, 0.7, 45]} />
            {[
                [-44, -2],
                [-42, 10],
                [-33, 12],
            ].map(([x, z], i) => (
                <group key={i} position={[x, 0, z]}>
                    <M g="box" c={["#fff0c9", "#d9f2e6", "#e8ddff"][i]} p={[0, 1.3, 0]} s={[3.4, 2.6, 3]} />
                    <M g="cone" c={["#ff9fbe", "#8fc9e8", "#b9a0e8"][i]} p={[0, 3.5, 0]} s={[3, 1.9, 3]} />
                    <M g="box" c="#b88a7a" p={[0, 0.8, 1.52]} s={[0.9, 1.6, 0.08]} />
                </group>
            ))}
            {[
                [-22, 10, -25],
                [18, 12, -22],
                [25, 9, 12],
                [-20, 13, 20],
                [0, 14, -30],
            ].map((p, i) => (
                <group key={i} position={p}>
                    {[-1.5, 0, 1.5].map(x => (
                        <M key={x} c="#fff" glow p={[x, x ? 0 : 0.6, 0]} s={[1.8, 1.2, 1.2]} />
                    ))}
                    {i < 2 && <M g="cone" s={[2.4, 3.0, 2.4]} c="#c9a8c9" p={[0, -2, 0]} r={[Math.PI, 0, 0]} />}
                </group>
            ))}
            <Sparkles count={70} scale={[90, 5, 90]} position={[0, 2.5, 0]} size={4} color="#fff3a0" />
            <Sparkles count={90} scale={[12, 6, 12]} position={[2, 3, 38]} size={7} color="#fff" />
        </>
    );
}

function MountainBackdrop() {
    const peaks = [
        [-58, 12, -42, 18, 22],
        [-43, 9, -48, 14, 17],
        [46, 11, -48, 16, 24],
        [58, 9, -38, 18, 20],
        [-10, 7, -58, 13, 16],
        [10, 8, -55, 15, 18],
    ];
    return (
        <group>
            {peaks.map(([x, y, z, sx, sz], i) => (
                <group key={i} position={[x, y, z]}>
                    <M
                        g="cone"
                        c={i % 2 ? "#789ba0" : "#6f918d"}
                        p={[0, 0, 0]}
                        s={[sx, sz, sx * 0.82]}
                        r={[0, i * 0.6, 0]}
                    />
                    <M
                        g="cone"
                        c="#b9cbd1"
                        p={[0, sz * 0.72, 0]}
                        s={[sx * 0.46, sz * 0.32, sx * 0.38]}
                        r={[0, i * 0.4, 0]}
                    />
                    {[-0.55, 0.55].map(dx => (
                        <M
                            key={dx}
                            g="box"
                            c="#587477"
                            p={[dx * sx * 0.45, -sz * 0.18, sx * 0.28]}
                            s={[sx * 0.18, sz * 0.38, sx * 0.08]}
                            r={[0, i * 0.25, dx * 0.2]}
                        />
                    ))}
                </group>
            ))}
        </group>
    );
}

function VillageVillage() {
    const houses = [
        [-38, -5, "#fff0ca", "#bd866f"],
        [-34, 7, "#e5f0df", "#9a7ca7"],
        [-45, 5, "#f4d5bd", "#779b9a"],
        [-41, -14, "#eadfc6", "#a18172"],
    ];
    return (
        <group>
            {houses.map(([x, z, wall, roof], i) => (
                <group key={i} position={[x, 0, z]} rotation-y={i % 2 ? 0.18 : -0.12}>
                    <M g="box" c={wall} p={[0, hill(x, z) + 1.45, 0]} s={[3.2, 2.9, 2.8]} />
                    <M g="cone" c={roof} p={[0, hill(x, z) + 3.7, 0]} s={[3.6, 2.2, 3.4]} r={[0, Math.PI / 4, 0]} />
                    <M g="box" c="#8a5d55" p={[0, hill(x, z) + 1.05, 1.44]} s={[0.95, 1.8, 0.12]} />
                    {[-1.05, 1.05].map(dx => (
                        <group key={dx}>
                            <M g="box" c="#79b1b8" p={[dx, hill(x, z) + 1.7, 1.48]} s={[0.72, 0.68, 0.05]} />
                            {[-0.32, 0.32].map(lx => (
                                <M
                                    key={lx}
                                    g="box"
                                    c="#fff1bd"
                                    p={[dx + lx, hill(x, z) + 1.7, 1.52]}
                                    s={[0.035, 0.68, 0.02]}
                                />
                            ))}
                        </group>
                    ))}
                </group>
            ))}
        </group>
    );
}

function RiverAndBridge() {
    const ref = useRef();
    useFrame(({ clock }) => {
        if (ref.current) ref.current.position.y = 0.09 + Math.sin(clock.elapsedTime * 1.4) * 0.018;
    });
    const stones = [
        [-8, -31],
        [-6, -29],
        [-4, -27],
        [2, -24],
        [6, -20],
        [10, -16],
        [14, -12],
        [18, -8],
    ];
    return (
        <group>
            {
                <mesh
                    ref={ref}
                    position={[18, 0.08, -8]}
                    rotation-x={-Math.PI / 2}
                    rotation-z={-0.65}
                    scale={[1, 1, 1]}
                >
                    <planeGeometry args={[7, 58, 24, 24]} />
                    <meshPhysicalMaterial
                        color="#74c5d4"
                        transparent
                        opacity={0.78}
                        roughness={0.08}
                        metalness={0.08}
                        transmission={0.12}
                    />
                </mesh>
            }
            {stones.map(([x, z], i) => (
                <M
                    key={i}
                    g="box"
                    c="#9e9a82"
                    p={[x, hill(x, z) + 0.15, z]}
                    s={[1.1, 0.18, 1.8]}
                    r={[0, 0.2 + i * 0.08, 0.05]}
                />
            ))}
            <group position={[8, 0, -18]} rotation-y={-0.65}>
                <M g="box" c="#b78a66" p={[0, hill(8, -18) + 1.1, 0]} s={[8, 0.18, 2.1]} />
                {[-3.5, 3.5].map(x => (
                    <M key={x} g="box" c="#6f5b50" p={[x, hill(8, -18) + 0.7, 0]} s={[0.28, 1.4, 2.25]} />
                ))}
            </group>
            <mesh position={[24, 4, -31]}>
                <boxGeometry args={[2.2, 8, 2.8]} />
                <meshPhysicalMaterial color="#f1f7f4" transparent opacity={0.32} roughness={0.04} />
            </mesh>
        </group>
    );
}

function ForestDetails() {
    const ref = useRef();
    const grass = useMemo(
        () =>
            Array.from({ length: 180 }, (_, i) => {
                const x = Math.sin(i * 58.2) * 48,
                    z = Math.cos(i * 31.7) * 48;
                return [x, hill(x, z), z, i % 3];
            }).flatMap(([x, y, z, variant], i) =>
                [-0.08, 0, 0.08].map((dx, j) => ({
                    x,
                    y,
                    z,
                    i,
                    dx,
                    j,
                    color: variant ? "#72b66f" : "#91c779",
                })),
            ),
        [],
    );
    const geometry = useMemo(() => new THREE.ConeGeometry(1, 1, 16), []);
    const transforms = useMemo(() => [new THREE.Object3D(), new THREE.Object3D()], []);
    useFrame(({ clock }) => {
        if (!ref.current) return;
        const [plant, blade] = transforms;
        grass.forEach(({ x, y, z, i, dx, j }, index) => {
            plant.position.set(x, y, z);
            plant.rotation.z = Math.sin(clock.elapsedTime * 0.7 + i * 0.8) * 0.025;
            plant.updateMatrix();
            blade.position.set(dx, 0.28, 0);
            blade.rotation.set(0, dx * 3, 0.18 - dx * 2);
            blade.scale.set(0.09, 0.55 - j * 0.05, 0.09);
            blade.updateMatrix();
            blade.matrix.premultiply(plant.matrix);
            ref.current.setMatrixAt(index, blade.matrix);
        });
        ref.current.instanceMatrix.needsUpdate = true;
    });
    useLayoutEffect(() => {
        if (!ref.current) return;
        grass.forEach(({ color }, index) => ref.current.setColorAt(index, new THREE.Color(color)));
        ref.current.instanceColor.needsUpdate = true;
    }, [grass]);
    return (
        <instancedMesh
            ref={ref}
            args={[geometry, undefined, grass.length]}
            castShadow
            receiveShadow
            frustumCulled={false}
        >
            <meshStandardMaterial
                color="#fff"
                roughness={0.72}
                metalness={0.02}
                emissive="#000"
                emissiveIntensity={0.05}
            />
        </instancedMesh>
    );
}

function RockGarden() {
    const rocks = [
        [40, -38, 2.2],
        [43, -34, 1.7],
        [36, -42, 1.5],
        [-48, -30, 2.4],
        [-52, -24, 1.8],
        [18, 25, 1.6],
        [22, 29, 2.1],
    ];
    return (
        <group>
            {rocks.map(([x, z, s], i) => (
                <group key={i} position={[x, hill(x, z) + s * 0.35, z]} rotation-y={i * 0.73}>
                    <M g="sphere" c={i % 2 ? "#82928d" : "#9aa69e"} p={[0, 0, 0]} s={[s, s * 0.72, s * 0.85]} />
                    {[-0.55, 0.55].map(dx => (
                        <M
                            key={dx}
                            g="sphere"
                            c="#aeb9ac"
                            p={[dx * s * 0.35, s * 0.32, dx * 0.2]}
                            s={[s * 0.38, s * 0.28, s * 0.32]}
                        />
                    ))}
                </group>
            ))}
        </group>
    );
}

function DreamCloud({ position, scale = 0.1 }) {
    const ref = useRef();
    useFrame(({ clock }) => {
        if (ref.current) {
            ref.current.position.x = position[0] + Math.sin(clock.elapsedTime * 0.04 + position[2]) * (5 + scale * 20);
            ref.current.position.y = position[1] + Math.sin(clock.elapsedTime * 0.12 + position[0]) * 0.25;
        }
    });
    return (
        <group ref={ref} position={position}>
            {[
                [-1.4, 0, 0],
                [0, 0.35, 0.1],
                [1.35, 0, 0.2],
                [0.3, -0.1, -0.5],
            ].map((p, i) => (
                <M key={i} c="#fffdf8" glow p={p} s={[1.8, 1.1, 1.0]} />
            ))}
        </group>
    );
}

function ButterflyField() {
    const refs = useRef([]);
    useFrame(({ clock }) => {
        refs.current.forEach((r, i) => {
            if (!r) return;
            const t = clock.elapsedTime * (0.35 + i * 0.025) + i;
            r.position.set(
                -18 + Math.sin(t * 1.2 + i) * 12,
                1.4 + Math.sin(t * 2 + i) * 0.7,
                10 + Math.cos(t * 0.9 + i) * 10,
            );
            r.rotation.y = -t;
            r.rotation.z = Math.sin(t * 8 + i) * 0.35;
        });
    });
    return (
        <group>
            {Array.from({ length: 10 }, (_, i) => (
                <group key={i} ref={e => (refs.current[i] = e)}>
                    <M c={i % 2 ? "#ffc7dc" : "#b9b5ff"} p={[0, 0, 0]} s={[0.12, 0.18, 0.025]} />
                    <M c={i % 2 ? "#ffc7dc" : "#b9b5ff"} p={[0.16, 0.02, 0]} s={[0.12, 0.18, 0.025]} />
                </group>
            ))}
        </group>
    );
}

function PondDetails() {
    const ref = useRef();
    useFrame(({ clock }) => {
        if (ref.current) ref.current.scale.set(1, 1, 1 + Math.sin(clock.elapsedTime * 0.9) * 0.035);
    });
    const pads = [
        [-2, -1],
        [2, -2],
        [-1.5, 2],
        [-2.8, -1.2],
        [1.7, -2],
        [2.2, 1.4],
        [-0.8, 2.5],
    ];
    return (
        <group position={[26, 0, 16]}>
            <mesh ref={ref} position={[0, 0.12, 0]} rotation-x={-Math.PI / 2}>
                <circleGeometry args={[5.2, 48]} />
                <meshPhysicalMaterial
                    color="#74c9df"
                    transparent
                    opacity={0.72}
                    roughness={0.12}
                    metalness={0.05}
                    transmission={0.15}
                />
            </mesh>
            {pads.map(([x, z], i) => (
                <group key={i} position={[x, 0.19, z]}>
                    <M c="#71b68a" p={[0, 0, 0]} s={[0.48, 0.035, 0.48]} />
                    <M c="#ffd3e7" p={[0.12, 0.04, 0.05]} s={0.09} />
                </group>
            ))}
        </group>
    );
}

function CottageDetails() {
    return (
        <group position={[-30, 0, -22]}>
            <M g="box" c="#f7c6a7" p={[0, 2.9, -2.05]} s={[3.2, 0.12, 0.18]} />
            {[-2.8, 2.8].map(x => (
                <M key={x} g="box" c="#7d5b65" p={[x, 2.1, -2.05]} s={[0.12, 2.5, 0.12]} />
            ))}
            <M g="box" c="#7d5b65" p={[0, 3.2, -2.05]} s={[5.8, 0.16, 0.16]} />
            <M g="box" c="#8a5c55" p={[0, 1.0, -2.12]} s={[1.15, 2, 0.12]} />
            <M c="#ffe6a6" glow p={[0, 1.2, -2.22]} s={[0.28, 0.55, 0.03]} />
            <M g="cyl" c="#b78375" p={[2.7, 4.7, -0.8]} s={[0.38, 1.5, 0.38]} />
            {[-1.1, 1.1].map(x => (
                <group key={x}>
                    <M g="box" c="#8bafbd" p={[x, 1.9, -2.13]} s={[0.72, 0.72, 0.06]} />
                    {[-0.34, 0.34].map(dx => (
                        <M key={dx} g="box" c="#fff7df" p={[x + dx, 1.9, -2.18]} s={[0.04, 0.72, 0.04]} />
                    ))}
                </group>
            ))}
        </group>
    );
}

function Buddy({ player, g, line, dismiss, onSagal }) {
    const ref = useRef();
    useFrame(({ clock }, dt) => {
        const t = clock.elapsedTime,
            p = player.current.position,
            y = g.current.yaw,
            o = ref.current,
            c = g.current.companion;
        let tx = p.x + Math.cos(y) * 1.4,
            tz = p.z - Math.sin(y) * 1.4,
            ty = p.y + 1.1 + Math.sin(t * 2.5) * 0.18;
        if (c && c.until > performance.now()) {
            if (c.type === "hand-hold") {
                tx = p.x + Math.cos(y) * 0.8 - Math.sin(y) * 0.55;
                tz = p.z - Math.sin(y) * 0.8 - Math.cos(y) * 0.55;
                ty = p.y + 0.95;
            }
            if (c.type === "hug") {
                const elapsed = THREE.MathUtils.clamp((performance.now() - c.since) / 1000, 0, 4);
                g.current.hug = { progress: elapsed };
                const faceAngle = y;
                const distance =
                    elapsed < 1.2
                        ? 1.15
                        : elapsed < 2
                          ? THREE.MathUtils.lerp(1.15, 0.44, THREE.MathUtils.smoothstep(elapsed, 1.2, 2))
                          : elapsed < 3.2
                            ? 0.44
                            : THREE.MathUtils.lerp(0.44, 1.15, THREE.MathUtils.smoothstep(elapsed, 3.2, 4));
                tx = p.x + Math.sin(faceAngle) * distance;
                tz = p.z + Math.cos(faceAngle) * distance;
                const floatIn = THREE.MathUtils.smoothstep(elapsed, 0.6, 1.2);
                ty = THREE.MathUtils.lerp(p.y + 1.05 + Math.sin(t * 2.5) * 0.18, p.y + 0.78, floatIn);
                player.current.rotation.y = THREE.MathUtils.lerp(
                    player.current.rotation.y,
                    Math.atan2(tx - p.x, tz - p.z),
                    0.16,
                );
                o.rotation.y = Math.atan2(p.x - tx, p.z - tz);
                if (elapsed >= 2 && elapsed <= 3.2) {
                    const sway = Math.sin(t * 2.2) * 0.035;
                    tx += Math.sin(sway) * 0.08;
                    o.position.y += Math.sin(t * 4) * 0.012;
                    o.rotation.z = sway;
                } else {
                    o.rotation.z = THREE.MathUtils.lerp(o.rotation.z, 0, 0.12);
                }
                if (elapsed >= 4) g.current.companion = null;
            }
            if (c.type === "sit") {
                tx = p.x + 0.7;
                tz = p.z + 0.4;
                ty = p.y + 0.7;
            }
            if (c.type === "dance") {
                tx = p.x + Math.cos(t * 3) * 1.1;
                tz = p.z + Math.sin(t * 3) * 1.1;
            }
            if (c.type === "highfive") {
                tx = p.x + 0.65;
                tz = p.z + 0.25;
                ty = p.y + 1.35;
            }
            if (c.type === "flower" || c.type === "cheer") {
                tx = p.x + 0.55;
                tz = p.z + 0.25;
            }
        }
        o.position.lerp(
            v.set(tx, ty, tz),
            c && c.type === "wait" ? 0 : Math.min(1, dt * (c && c.type === "hand-hold" ? 5 : 3)),
        );
        if (!c || c.type !== "hug") turn(o, y + Math.sin(t * 0.7) * 0.5, 0.05);
        if (c && c.until <= performance.now()) g.current.companion = null;
    });
    return (
        <group
            ref={ref}
            onClick={e => {
                e.stopPropagation();
                onSagal && onSagal();
            }}
        >
            <group scale={0.75}>
                <Companion state={g} />
            </group>
            <Html position={[0, 2, 0]} center zIndexRange={[5, 0]}>
                <AnimatePresence>
                    {line && (
                        <motion.button
                            key={line}
                            className="bubble"
                            onClick={dismiss}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                        >
                            {line}
                        </motion.button>
                    )}
                </AnimatePresence>
            </Html>
        </group>
    );
}

function Cat({ c, name, player, refs, heart, onPick }) {
    const ref = useRef(),
        body = useRef(),
        tail = useRef(),
        s = useRef({ t: 0, mode: "sit", x: c.spot[0], z: c.spot[1] });
    useFrame(({ clock }, dt) => {
        const o = ref.current,
            m = s.current,
            p = player.current.position,
            d = o.position.distanceTo(p),
            t = clock.elapsedTime;
        refs.current[c.id] = o.position;
        if ((m.t -= dt) < 0) {
            const r = Math.random();
            m.t = 3 + Math.random() * 4;
            m.mode =
                r < c.follow && d < 10 ? "follow" : r < 0.6 ? "walk" : r < 0.75 ? "sit" : r < 0.9 ? "sleep" : "stretch";
            m.x = c.spot[0] + (Math.random() - 0.5) * 7;
            m.z = c.spot[1] + (Math.random() - 0.5) * 7;
        }
        const loved = performance.now() < (m.love || 0),
            near = d < 3;
        const tx = m.mode === "follow" ? p.x : m.x,
            tz = m.mode === "follow" ? p.z : m.z,
            dx = tx - o.position.x,
            dz = tz - o.position.z,
            l = Math.hypot(dx, dz);
        const moving =
            !near && !loved && (m.mode === "walk" || m.mode === "follow") && l > (m.mode === "follow" ? 2 : 0.2);
        if (moving) {
            o.position.x += (dx / l) * c.speed * dt * (m.mode === "follow" ? 2.5 : 1);
            o.position.z += (dz / l) * c.speed * dt * (m.mode === "follow" ? 2.5 : 1);
            turn(o, Math.atan2(dx, dz), 0.1);
        } else if (near) turn(o, Math.atan2(p.x - o.position.x, p.z - o.position.z), 0.08);
        o.position.y = hill(o.position.x, o.position.z) + (loved ? Math.abs(Math.sin(t * 7)) * 0.3 : 0);
        const sleep = m.mode === "sleep" && !near;
        body.current.scale.set(1, sleep ? 0.6 : 1, m.mode === "stretch" && !near ? 1.3 : 1);
        tail.current.rotation.z = Math.sin(t * (near ? 7 : 2)) * 0.5;
    });
    return (
        <group
            ref={ref}
            position={[c.spot[0], 0, c.spot[1]]}
            onClick={e => {
                if (e.delta < 8) {
                    e.stopPropagation();
                    onPick(c.id);
                }
            }}
        >
            <group ref={body}>
                <Shadow />
                <M c={c.color} p={[0, 0.4, 0]} s={[0.35, 0.3, 0.5]} />
                <M c={c.color} p={[0, 0.75, 0.4]} s={0.32} />
                {[-0.18, 0.18].map(x => (
                    <group key={x}>
                        <M g="cone" s={[0.12, 0.25, 0.12]} c={c.color} p={[x, 1.08, 0.4]} />
                        <M c="#2d2035" p={[x * 0.7, 0.8, 0.7]} s={[0.065, 0.075, 0.018]} />
                        <M c="#273229" p={[x * 0.7, 0.8, 0.719]} s={[0.018, 0.058, 0.008]} />
                        <M c="#fff" glow p={[x * 0.7 - 0.012, 0.824, 0.728]} s={0.009} />
                        <M c="#2d2035" p={[x * 0.7, 0.8, 0.7]} s={0.045} />
                        <M c="#fff" glow p={[x * 0.7 - 0.012, 0.824, 0.728]} s={0.009} />
                        <M c="#273229" p={[x * 0.7, 0.8, 0.719]} s={[0.018, 0.058, 0.008]} />
                        <M c="#9bca78" p={[x * 0.7, 0.8, 0.7]} s={[0.065, 0.075, 0.018]} />
                        <M c="#fff" glow p={[x * 0.7 - 0.012, 0.824, 0.728]} s={0.009} />
                    </group>
                ))}
                <M c="#ff8fab" p={[0, 0.7, 0.72]} s={0.04} />
                <group ref={tail} position={[0, 0.45, -0.45]}>
                    <M g="cyl" s={[0.08, 0.7, 0.08]} c={c.color} p={[0, 0.3, -0.1]} r={[-0.4, 0, 0]} />
                </group>
            </group>
            <Html position={[0, 1.6, 0]} center zIndexRange={[4, 0]}>
                <div className="tag">
                    {heart && <i>💗💕</i>}
                    {name}
                </div>
            </Html>
        </group>
    );
}

function StorybookSky() {
    return (
        <>
            <mesh scale={95}>
                <sphereGeometry args={[1, 32, 20]} />
                <shaderMaterial
                    side={THREE.BackSide}
                    uniforms={{
                        topColor: { value: new THREE.Color("#67bdf4") },
                        bottomColor: { value: new THREE.Color("#fff1d2") },
                        offset: { value: 12 },
                        exponent: { value: 0.72 },
                    }}
                    vertexShader="varying vec3 vWorldPosition; void main(){vec4 worldPosition=modelMatrix*vec4(position,1.0);vWorldPosition=worldPosition.xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}"
                    fragmentShader="uniform vec3 topColor;uniform vec3 bottomColor;uniform float offset;uniform float exponent;varying vec3 vWorldPosition;void main(){float h=normalize(vWorldPosition+vec3(0.0,offset,0.0)).y;gl_FragColor=vec4(mix(bottomColor,topColor,pow(max(h,0.0),exponent)),1.0);}"
                />
            </mesh>
            <M c="#fff3b3" glow p={[38, 34, -42]} s={[2.8, 2.8, 2.8]} />
        </>
    );
}

function ScenicVillageHub() {
    const houses = [
        [-18, -24, 0],
        [-12, -27, 0.18],
        [-24, -29, -0.12],
        [-19, -34, 0.08],
    ];
    return (
        <group>
            {houses.map(([x, z, r], i) => (
                <group key={i} position={[x, hill(x, z), z]} rotation-y={r}>
                    <mesh castShadow position={[0, 1.25, 0]}>
                        <boxGeometry args={[3.4, 2.5, 3]} />
                        <meshStandardMaterial color={i % 2 ? "#f7e6c8" : "#dbe7d2"} roughness={0.62} />
                    </mesh>
                    <mesh castShadow position={[0, 3.05, 0]} rotation-y={Math.PI / 4}>
                        <coneGeometry args={[3.2, 2.05, 4]} />
                        <meshStandardMaterial color={i % 2 ? "#a96f63" : "#789b8d"} roughness={0.58} />
                    </mesh>
                    <mesh position={[0, 0.95, 1.52]}>
                        <boxGeometry args={[0.9, 1.75, 0.09]} />
                        <meshStandardMaterial color="#75584f" />
                    </mesh>
                    <mesh position={[1.05, 1.7, 1.54]}>
                        <boxGeometry args={[0.72, 0.72, 0.07]} />
                        <meshStandardMaterial color="#70bcc5" emissive="#73cfe0" emissiveIntensity={0.12} />
                    </mesh>
                    {[-1.55, 1.55].map(dx => (
                        <mesh key={dx} position={[dx, 1.55, 1.52]} castShadow>
                            <boxGeometry args={[0.12, 2.25, 0.12]} />
                            <meshStandardMaterial color="#80685c" />
                        </mesh>
                    ))}
                </group>
            ))}
        </group>
    );
}

function LayeredPeaks() {
    return (
        <group>
            {[-70, -58, -46, 46, 58, 70].map((x, i) => (
                <group key={x} position={[x, 0, -70 - (i % 2) * 8]}>
                    <M
                        g="cone"
                        c={i % 2 ? "#6f918e" : "#789da0"}
                        p={[0, 12, 0]}
                        s={[16, 24, 13]}
                        r={[0, i * 0.23, 0]}
                    />
                    <M g="cone" c="#c9d9d4" p={[0, 23, 0]} s={[7, 9, 6]} r={[0, i * 0.17, 0]} />
                </group>
            ))}
        </group>
    );
}

function Birds() {
    const birds = useRef([]);
    useFrame(({ clock }) =>
        birds.current.forEach((b, i) => {
            if (!b) return;
            const t = clock.elapsedTime * 0.12 + i * 0.9;
            b.position.set(-25 + Math.sin(t) * 28, 14 + Math.sin(t * 2 + i) * 1.5, -25 + Math.cos(t * 0.7) * 18);
            b.rotation.y = -t;
        }),
    );
    return (
        <group>
            {Array.from({ length: 7 }, (_, i) => (
                <group key={i} ref={e => (birds.current[i] = e)}>
                    <M g="cone" c="#5d6170" p={[-0.18, 0, 0]} s={[0.16, 0.38, 0.08]} r={[0, 0, 1]} />
                    <M g="cone" c="#5d6170" p={[0.18, 0, 0]} s={[0.16, 0.38, 0.08]} r={[0, 0, -1]} />
                </group>
            ))}
        </group>
    );
}

export default function World({
    g,
    input,
    save,
    line,
    dismiss,
    heart,
    refs,
    onPick,
    onNear,
    onPlace,
    onSagal,
    cutscene,
}) {
    const quest = QUESTS[save.q],
        got = save.qp;
    const player = useRef(),
        { camera, scene } = useThree(),
        stepAt = useRef(0),
        sun = useRef();
    useFrame((_, dt) => {
        dt = Math.min(dt, 0.05);
        const s = g.current,
            i = input.current,
            o = player.current,
            k = i.keys,
            hugActive = s.companion?.type === "hug" && performance.now() - s.companion.since < 4000;
        if (hugActive) {
            i.x = 0;
            i.y = 0;
        }
        let x = hugActive ? 0 : i.x + (k.d || k.arrowright ? 1 : 0) - (k.a || k.arrowleft ? 1 : 0),
            y = hugActive ? 0 : i.y + (k.w || k.arrowup ? 1 : 0) - (k.s || k.arrowdown ? 1 : 0);
        const l = Math.hypot(x, y);
        if (l > 1) {
            x /= l;
            y /= l;
        }
        s.speed = 0;
        if (l > 0.1) {
            s.sit = false;
            s.speed = k.shift || Math.hypot(i.x, i.y) > 0.9 ? 7 : 4;
            const dx = -Math.sin(s.yaw) * y + Math.cos(s.yaw) * x,
                dz = -Math.cos(s.yaw) * y - Math.sin(s.yaw) * x;
            o.position.x = THREE.MathUtils.clamp(o.position.x + dx * s.speed * dt, -52, 52);
            o.position.z = THREE.MathUtils.clamp(o.position.z + dz * s.speed * dt, -52, 52);
            turn(o, Math.atan2(dx, dz), 0.2);
            if (performance.now() > stepAt.current) {
                stepAt.current = performance.now() + (s.speed > 5 ? 260 : 380);
                sfx.step();
            }
        }
        const p = o.position;
        p.y = hill(p.x, p.z);
        const far = camera.aspect < 1 ? 10 : 8;
        camera.position.lerp(
            v.set(p.x + Math.sin(s.yaw) * far, p.y + far * 0.55, p.z + Math.cos(s.yaw) * far),
            Math.min(1, dt * 5),
        );
        camera.lookAt(p.x, p.y + 1.4, p.z);
        const night = THREE.MathUtils.clamp((20 - Math.hypot(p.x - 2, p.z - 38)) / 9, 0, 1);
        scene.background.copy(day).lerp(dusk, night);
        scene.fog.color.copy(scene.background);
        sun.current.intensity = 1.6 - night;
        let near = null;
        const consider = candidate => {
            if (!near || candidate.d < near.d) near = candidate;
        };
        NPCS.forEach((q, n) => {
            const d = Math.hypot(p.x - q.p[0], p.z - q.p[1]);
            if (d < 3) consider({ id: "n" + n, npc: n, label: "Talk to " + q.name, d: d - 1 });
        });
        if (save.on && quest.items)
            quest.items.forEach(([a, b], n) => {
                const d = Math.hypot(p.x - a, p.z - b);
                if (d < 2.5 && !got.includes(n))
                    consider({
                        id: "i" + n,
                        item: n,
                        label: quest.kind === "duck" ? "Rescue duckling" : "Collect stardust",
                        d: d - 1,
                    });
            });
        for (const c of CATS) {
            const q = refs.current[c.id];
            if (q) {
                const d = q.distanceTo(p);
                if (d < 2.6) consider({ id: c.id, cat: true, d });
            }
        }
        for (const t of THINGS) {
            const d = Math.hypot(p.x - t.p[0], p.z - t.p[1]);
            if (d < 3) consider({ ...t, d });
        }
        FLOWERS.forEach(([fx, fz], n) => {
            const d = Math.hypot(p.x - fx, p.z - fz);
            if (d < 1.6 && !save.flowers.includes(n)) consider({ id: "f" + n, flower: n, label: "Pick the flower", d });
        });
        onNear(near);
        const place = PLACES.find(([, a, b]) => Math.hypot(p.x - a, p.z - b) < 8);
        if (place) onPlace(place[0]);
    });
    useFrame(({ clock }, dt) => {
        dt = Math.min(dt, 0.05);
        const cinematicPlayer = player.current;
        if (cutscene && cinematicPlayer) {
            const t = clock.elapsedTime;
            const p = cinematicPlayer.position;
            p.y = hill(p.x, p.z);
            let camPos = new THREE.Vector3(p.x + 12, p.y + 10, p.z + 18);
            let target = new THREE.Vector3(p.x, p.y + 1.2, p.z);
            if (cutscene === "opening") {
                const phase = (t % 12) / 12;
                if (phase < 0.28) camPos.set(p.x + 22 - phase * 20, p.y + 16 - phase * 10, p.z + 32);
                else if (phase < 0.68) camPos.set(p.x + 8 + Math.sin(t * 0.18) * 3, p.y + 7, p.z + 12);
                else camPos.set(p.x + 2.8, p.y + 3.3, p.z + 5.4);
            } else if (cutscene === "first-cat") {
                const cat = CATS[0].spot;
                const phase = (t % 12) / 12;
                if (phase < 0.35) camPos.set(cat[0] + 7, 6, cat[1] + 9);
                else if (phase < 0.75) camPos.set(cat[0] + 2.2, 2.8, cat[1] + 3.4);
                else camPos.set(cat[0], 2, cat[1] - 2.4);
                target.set(cat[0], 1.2, cat[1]);
            } else if (cutscene === "hand-hold") {
                const angle = t * 0.12;
                camPos.set(p.x + Math.cos(angle) * 7, p.y + 4.2, p.z + Math.sin(angle) * 7);
                target.set(p.x, p.y + 1.2, p.z);
            } else if (cutscene === "hug") {
                const companion = g.current.companion;
                const elapsed = companion
                    ? THREE.MathUtils.clamp((performance.now() - companion.since) / 1000, 0, 4)
                    : 4;
                const side = g.current.yaw + Math.PI / 2;
                const closeUp =
                    elapsed < 0.6
                        ? THREE.MathUtils.smoothstep(elapsed, 0, 0.6)
                        : elapsed < 3.2
                          ? 1
                          : 1 - THREE.MathUtils.smoothstep(elapsed, 3.2, 4);
                const midX = p.x + Math.sin(g.current.yaw) * 0.45;
                const midZ = p.z + Math.cos(g.current.yaw) * 0.45;
                camPos.set(
                    midX + Math.cos(side) * 3.4,
                    p.y + THREE.MathUtils.lerp(5.2, 2.8, closeUp),
                    midZ + Math.sin(side) * 3.4,
                );
                target.set(midX, p.y + THREE.MathUtils.lerp(1.1, 1.55, closeUp), midZ);
                if (elapsed >= 4) g.current.companion = null;
            } else {
                const angle = t * 0.08;
                camPos.set(p.x + Math.cos(angle) * 17, p.y + 10, p.z + Math.sin(angle) * 17);
                target.set(p.x, p.y + 1.2, p.z);
            }
            camera.position.lerp(camPos, Math.min(1, dt * 2.2));
            camera.lookAt(target);
            scene.background.copy(day).lerp(dusk, 0.12);
            scene.fog.color.copy(scene.background);
            return;
        }
    });
    const hearts = useRef();
    useFrame(({ clock }) => {
        if (hearts.current) {
            hearts.current.rotation.z += 0.02;
            hearts.current.position.y = 1 + Math.sin(clock.elapsedTime * 4) * 0.05;
        }
    });
    return (
        <>
            <color attach="background" args={["#78c7f4"]} />
            <fog attach="fog" args={["#b2dcf1", 32, 82]} />
            <hemisphereLight args={["#fff1fa", "#a7d3b5", 1.3]} />
            <directionalLight
                ref={sun}
                position={[10, 20, 8]}
                castShadow
                shadow-mapSize-width={save.quality === "cinematic" ? 2048 : 1024}
                shadow-mapSize-height={save.quality === "cinematic" ? 2048 : 1024}
                shadow-camera-far={100}
            />
            <Land />
            <MountainBackdrop />
            <LayeredPeaks />
            <ScenicVillageHub />
            <RiverAndBridge />
            <ForestDetails />
            <RockGarden />
            <CottageDetails />
            <PondDetails />
            <ButterflyField />
            <DreamCloud position={[18, 19, -18]} scale={1.2} />
            <DreamCloud position={[-28, 23, 18]} scale={1} />
            <DreamCloud position={[38, 17, 32]} scale={0.8} />
            <DreamCloud position={[-14, 24, -32]} scale={1.5} />
            {FLOWERS.map(
                ([x, z], n) =>
                    !save.flowers.includes(n) && (
                        <group key={n} position={[x, hill(x, z), z]}>
                            <M g="cyl" s={[0.035, 0.58, 0.035]} c="#4b9b70" p={[0, 0.29, 0]} />
                            {[-0.12, 0.12].map((dx, i) => (
                                <M
                                    key={i}
                                    g="sphere"
                                    c="#74ba88"
                                    p={[dx, 0.18, dx * 0.4]}
                                    s={[0.18, 0.055, 0.1]}
                                    r={[0, dx * 2, 0.2]}
                                />
                            ))}
                            {Array.from({ length: 5 }, (_, i) => (
                                <M
                                    key={i}
                                    c={n % 2 ? "#ff7fb0" : "#a983ff"}
                                    p={[Math.cos(i * 1.257) * 0.16, 0.68, Math.sin(i * 1.257) * 0.16]}
                                    s={[0.12, 0.07, 0.12]}
                                />
                            ))}
                            <M c="#ffe27a" p={[0, 0.7, 0]} s={0.09} />
                        </group>
                    ),
            )}
            <group ref={player}>
                <Shadow />
                <Person girl state={g} hair="#5a3a32" shirt="#ff8fb4" pants="#ffd6bd" />
            </group>
            {NPCS.map((q, n) => {
                const target = quest && quest.npc === n && (!save.on || got.length >= quest.n);
                return (
                    <group key={n} position={[q.p[0], hill(...q.p), q.p[1]]}>
                        <Shadow />
                        <Person wave hair={q.hair} shirt={q.shirt} pants="#5d5470" girl={n % 3 === 0} />
                        {target && (
                            <>
                                <M g="cone" c="#ffd84d" glow p={[0, 3.3, 0]} r={[Math.PI, 0, 0]} s={[0.3, 0.6, 0.3]} />
                                <mesh position-y={12}>
                                    <cylinderGeometry args={[0.25, 0.25, 16, 8, 1, true]} />
                                    <meshBasicMaterial color="#ffe27a" transparent opacity={0.35} depthWrite={false} />
                                </mesh>
                            </>
                        )}
                        <Html position={[0, 2.8, 0]} center distanceFactor={12} zIndexRange={[3, 0]}>
                            <div className="tag">{q.name}</div>
                        </Html>
                    </group>
                );
            })}
            {save.on &&
                quest?.items?.map(
                    ([x, z], n) =>
                        !got.includes(n) && (
                            <group key={n} position={[x, hill(x, z), z]}>
                                {quest.kind === "duck" ? (
                                    <>
                                        <M c="#ffe566" glow p={[0, 0.35, 0]} s={0.35} />
                                        <M c="#ffe566" glow p={[0, 0.75, 0.2]} s={0.22} />
                                        <M
                                            g="cone"
                                            c="#ff9a3d"
                                            p={[0, 0.72, 0.46]}
                                            r={[1.57, 0, 0]}
                                            s={[0.09, 0.2, 0.09]}
                                        />
                                    </>
                                ) : (
                                    <M g="cone" c="#fff3a0" glow p={[0, 0.9, 0]} s={[0.35, 0.8, 0.35]} />
                                )}
                                <Sparkles count={15} scale={[2, 5, 2]} position-y={2.5} size={6} />
                            </group>
                        ),
                )}
            <Buddy player={player} g={g} line={line} dismiss={dismiss} onSagal={onSagal} />
            {CATS.map(c => (
                <Cat
                    key={c.id}
                    c={c}
                    name={save.names[c.id] || (save.found.includes(c.id) ? c.name : "?")}
                    heart={heart === c.id}
                    player={player}
                    refs={refs}
                    onPick={onPick}
                />
            ))}
            <StorybookSky />
            <Birds />
            <group ref={hearts}>
                {[
                    [-0.7, 0.1, -0.1],
                    [0.72, 0.35, 0.1],
                    [0, 0.75, -0.05],
                ].map((p, i) => (
                    <M key={i} c={i === 1 ? "#ff9fbd" : "#ff6f98"} glow p={p} s={[0.11, 0.11, 0.11]} />
                ))}
            </group>
        </>
    );
}

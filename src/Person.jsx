import { useFrame } from "@react-three/fiber";
import { forwardRef, useRef } from "react";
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

export default function Person({ hair, shirt, pants, scarf, girl, state, wave, cinematic = false }) {
    const legs = [useRef(), useRef()],
        arms = [useRef(), useRef()],
        forearms = [useRef(), useRef()],
        cheeks = [useRef(), useRef()],
        body = useRef(),
        head = useRef(),
        leftEye = useRef(),
        rightEye = useRef();
    useFrame(({ clock }, dt) => {
        const t = clock.elapsedTime,
            s = state?.current,
            v = s?.speed || 0,
            w = v ? Math.sin(t * (v > 5 ? 13 : 8)) * (v > 5 ? 0.78 : 0.48) : 0,
            act = s && performance.now() < s.act,
            hi = wave && (t % 10 < 2 || (s && performance.now() < s.happy));
        legs.forEach(
            (l, i) =>
                (l.current.rotation.x = s?.sit
                    ? -1.48
                    : i
                      ? THREE.MathUtils.lerp(l.current.rotation.x, w, 0.15)
                      : THREE.MathUtils.lerp(l.current.rotation.x, -w, 0.15)),
        );
        arms.forEach((a, i) => {
            if (!a.current) return;
            const hug = s?.hug;
            const idle = Math.sin(t * 0.9 + i * 0.7) * 0.025;
            if (hug && hug.progress < 4) {
                const open = THREE.MathUtils.smoothstep(hug.progress, 0.6, 1.2);
                const wrap = THREE.MathUtils.smoothstep(hug.progress, 1.2, 2);
                const release = THREE.MathUtils.smoothstep(hug.progress, 3.2, 4);
                const squeeze = hug.progress >= 2 && hug.progress <= 3.2 ? Math.sin(t * 8) * 0.025 : 0;
                a.current.rotation.x = THREE.MathUtils.lerp(-0.2 * open + 0.2, -1.05 * wrap - squeeze, wrap);
                a.current.rotation.z = THREE.MathUtils.lerp(
                    (i ? 1 : -1) * 0.18,
                    (i ? 1 : -1) * (1.05 - wrap * 0.18),
                    open * (1 - release),
                );
                a.current.rotation.y = (i ? 1 : -1) * wrap * 0.18;
                if (forearms[i]?.current) {
                    forearms[i].current.rotation.x = THREE.MathUtils.lerp(-0.05, -1.45 * wrap, open);
                    forearms[i].current.rotation.z = (i ? 1 : -1) * wrap * 0.12;
                }
            } else {
                a.current.rotation.x = act ? -1.15 : i ? -w * 0.9 : w * 0.9 + idle;
                a.current.rotation.z = (i ? 1 : -1) * (0.18 + (hi && i ? 1.85 + Math.sin(t * 10) * 0.32 : 0));
                a.current.rotation.y = Math.sin(t * 0.75 + i) * 0.05;
                if (forearms[i]?.current)
                    forearms[i].current.rotation.x = THREE.MathUtils.lerp(forearms[i].current.rotation.x, 0, 0.15);
            }
        });
        body.current.position.y = Math.sin(t * 2.1) * 0.018 + (cinematic ? Math.sin(t * 1.4) * 0.012 : 0);
        body.current.scale.y = 1 + Math.sin(t * 1.8) * 0.008;
        body.current.rotation.z = Math.sin(t * 0.65) * 0.012;
        if (head.current) {
            head.current.rotation.y = Math.sin(t * 0.32) * 0.09;
            head.current.rotation.x = Math.sin(t * 0.43) * 0.025;
        }
        if (leftEye.current && rightEye.current) {
            const hug = s?.hug;
            const eyesClosed = hug && hug.progress >= 2 && hug.progress <= 3.2;
            const blink = eyesClosed ? 0.08 : (t * 0.17) % 5 > 4.82 ? 0.08 : 1;
            leftEye.current.scale.y = THREE.MathUtils.lerp(leftEye.current.scale.y, blink, 0.25);
            rightEye.current.scale.y = THREE.MathUtils.lerp(rightEye.current.scale.y, blink, 0.25);
        }
        cheeks.forEach(cheek => {
            if (!cheek.current) return;
            const hug = s?.hug;
            const blush = hug && hug.progress >= 2 && hug.progress <= 3.2;
            const target = blush ? 1.45 : 1;
            cheek.current.scale.setScalar(THREE.MathUtils.lerp(cheek.current.scale.x, target, 0.12));
        });
    });
    const skin = "#f6cdb5";
    return (
        <group ref={body}>
            {[-0.17, 0.17].map((x, i) => (
                <group key={x} ref={legs[i]} position={[x, 0.64, 0]}>
                    <M g="capsule" c={pants} p={[0, -0.2, 0]} s={[0.125, 0.24, 0.13]} />
                    <M c="#fffaf4" p={[0, -0.48, 0.12]} s={[0.17, 0.105, 0.27]} />
                    <M c={shirt} p={[0, -0.43, 0.15]} s={[0.18, 0.07, 0.24]} />
                    <M c="#fffaf4" p={[0, -0.535, 0.13]} s={[0.17, 0.035, 0.25]} />
                </group>
            ))}
            <M g="torso" c={shirt} p={[0, 1.1, 0]} s={[1.05, 1.14, 1]} />
            <M g="sphere" c="#fff7ed" p={[0, 1.44, 0.015]} s={[0.25, 0.09, 0.27]} />
            <M g="sphere" c={shirt} p={[0, 1.49, 0.02]} s={[0.17, 0.08, 0.2]} />
            {girl && <M g="skirt" c={shirt} p={[0, 0.82, 0]} />}
            {[-0.1, 0, 0.1].map((x, i) => (
                <M key={x} c={i === 1 ? "#fff1c7" : "#d79e83"} p={[x, 1.08 - i * 0.075, 0.293]} s={0.026} />
            ))}
            {[-0.35, 0.35].map((x, i) => (
                <group key={x} ref={arms[i]} position={[x, 1.34, 0]}>
                    <M g="capsule" c={shirt} p={[0, -0.12, 0]} s={[0.145, 0.18, 0.15]} />
                    <M g="capsule" c={skin} p={[0, -0.36, 0]} s={[0.09, 0.16, 0.09]} />
                    <group ref={forearms[i]} position={[0, -0.49, 0]}>
                        <M g="capsule" c={skin} p={[0, -0.13, 0]} s={[0.082, 0.15, 0.082]} />
                        <M g="sphere" c={skin} p={[0, -0.29, 0.015]} s={[0.105, 0.09, 0.105]} />
                        <M c="#e9b69f" p={[0, -0.36, 0.084]} s={[0.058, 0.018, 0.012]} />
                    </group>
                </group>
            ))}
            {scarf && (
                <>
                    <M g="sphere" c={scarf} p={[0, 1.48, 0.015]} s={[0.31, 0.085, 0.29]} />
                    <M g="capsule" c={scarf} p={[-0.12, 1.25, 0.285]} s={[0.06, 0.17, 0.04]} r={[0, 0, -0.12]} />
                    <M g="capsule" c={scarf} p={[0.06, 1.24, 0.29]} s={[0.06, 0.14, 0.04]} r={[0, 0, 0.12]} />
                </>
            )}
            <group ref={head} position={[0, 1.93, 0]} scale={[0.84, 0.87, 0.88]}>
                <M g="head" c={skin} />
                <M g="sphere" c={hair} p={[0, 0.29, 0.1]} s={[0.48, 0.4, 0.44]} />
                <M g="sphere" c={hair} p={[0, 0.02, -0.34]} s={[0.39, 0.38, 0.2]} />
                {[-0.34, -0.19, -0.04, 0.12, 0.28, 0.4].map((x, i) => (
                    <M
                        key={x}
                        g="lock"
                        c={hair}
                        p={[x, 0.23 + (i % 2) * 0.045, 0.47 - Math.abs(x) * 0.12]}
                        r={[0.25, 0, -x * 0.62]}
                        s={[0.12, 0.32 + (i % 3) * 0.035, 0.1]}
                    />
                ))}
                {[-0.41, -0.34, 0.34, 0.41].map((x, i) => (
                    <M
                        key={x}
                        g="lock"
                        c={hair}
                        p={[x, -0.2, -0.015]}
                        r={[0.12, 0, i < 2 ? 0.12 : -0.12]}
                        s={[0.14, girl ? 0.49 : 0.35, 0.145]}
                    />
                ))}
                {[-0.51, 0.51].map(x => (
                    <M key={x} g="sphere" c={skin} p={[x, -0.06, -0.005]} s={[0.11, 0.14, 0.09]} />
                ))}
                {[-0.19, 0.19].map((x, i) => (
                    <group key={x} ref={i ? rightEye : leftEye} position={[x, 0.035, 0.55]}>
                        <M g="sphere" c="#fffaf5" s={[0.105, 0.13, 0.065]} />
                        <M g="sphere" c="#906071" p={[0, -0.005, 0.047]} s={[0.071, 0.092, 0.032]} />
                        <M g="sphere" c="#302538" p={[0.003, -0.012, 0.071]} s={[0.041, 0.061, 0.018]} />
                        <M g="sphere" c="#ffffff" p={[-0.022, 0.03, 0.086]} s={0.019} />
                        <M g="sphere" c="#f4c8d6" p={[0.023, -0.041, 0.082]} s={0.009} />
                        <M
                            g="capsule"
                            c={hair}
                            p={[0, 0.155, 0.006]}
                            s={[0.07, 0.018, 0.018]}
                            r={[0, 0, i ? -0.08 : 0.08]}
                        />
                    </group>
                ))}
                {[-0.31, 0.31].map((x, i) => (
                    <M key={x} ref={cheeks[i]} g="sphere" c="#f39f9c" p={[x, -0.17, 0.5]} s={[0.085, 0.043, 0.025]} />
                ))}
                <M g="sphere" c="#d99f86" p={[0, -0.105, 0.56]} s={[0.035, 0.027, 0.022]} />
                <M g="mouth" c="#a94f62" p={[0, -0.235, 0.54]} />
                {girl && (
                    <>
                        {[-0.53, 0.53].map(x => (
                            <M key={x} g="sphere" c={hair} p={[x, -0.36, -0.08]} s={[0.18, 0.32, 0.19]} />
                        ))}
                        <M g="sphere" c="#ff7ca9" p={[0.34, 0.39, 0.23]} s={[0.12, 0.11, 0.07]} />
                        <M g="sphere" c="#ffc3d5" p={[0.34, 0.39, 0.29]} s={[0.055, 0.05, 0.02]} />
                    </>
                )}
            </group>
        </group>
    );
}

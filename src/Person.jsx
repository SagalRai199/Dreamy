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
    smile: new THREE.TorusGeometry(1, 0.18, 8, 18, Math.PI),
    ring: new THREE.TorusGeometry(1, 0.34, 8, 24),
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
    const skin = "#ffd7bf";
    return (
        <group ref={body}>
            {[-0.17, 0.17].map((x, i) => (
                <group key={x} ref={legs[i]} position={[x, 0.58, 0]}>
                    <M g="cyl" c={pants} p={[0, -0.28, 0]} s={[0.14, 0.5, 0.14]} />
                    <M c="#f7a9bf" p={[0, -0.56, 0.09]} s={[0.18, 0.09, 0.28]} />
                    <M c="#fff0ec" p={[0, -0.53, 0.25]} s={[0.12, 0.04, 0.12]} />
                </group>
            ))}
            {girl ? (
                <M g="cone" c={shirt} p={[0, 1, 0]} s={[0.56, 0.98, 0.54]} />
            ) : (
                <>
                    <M c={shirt} p={[0, 0.98, 0]} s={[0.38, 0.46, 0.31]} />
                    <M c={pants} p={[0, 0.67, 0]} s={[0.34, 0.21, 0.28]} />
                </>
            )}
            {girl && (
                <>
                    <M g="ring" c="#fff1a8" p={[0, 1.32, 0.02]} r={[1.45, 0, 0]} s={0.18} />
                    <M c="#ffd8e7" p={[0, 0.74, 0.51]} s={[0.22, 0.08, 0.03]} />
                </>
            )}
            {[-0.36, 0.36].map((x, i) => (
                <group key={x} ref={arms[i]} position={[x, 1.22, 0]}>
                    <M c={shirt} p={[0, -0.09, 0]} s={[0.15, 0.18, 0.15]} />
                    <M g="cyl" c={skin} p={[0, -0.31, 0]} s={[0.082, 0.38, 0.082]} />
                    <group ref={forearms[i]} position={[0, -0.52, 0]}>
                        <M g="cyl" c={skin} p={[0, -0.18, 0]} s={[0.075, 0.34, 0.075]} />
                        <M c={skin} p={[0, -0.36, 0]} s={[0.12, 0.11, 0.11]} />
                        {[-0.035, 0.035].map((dx, j) => (
                            <M key={j} g="cyl" c={skin} p={[dx, -0.42, 0.04]} s={[0.018, 0.09, 0.018]} />
                        ))}
                    </group>
                </group>
            ))}
            {scarf && (
                <>
                    <M g="ring" c={scarf} p={[0, 1.34, 0.02]} r={[1.45, 0, 0]} s={0.24} />
                    {[-0.15, 0.15].map(x => (
                        <M key={x} g="box" c={scarf} p={[x, 1.08, 0.3]} s={[0.13, 0.45, 0.05]} />
                    ))}
                </>
            )}
            <group ref={head} position={[0, 1.85, 0]}>
                <M c={skin} s={[0.56, 0.52, 0.5]} />
                <M c={hair} p={[0, 0.16, -0.08]} s={[0.61, 0.51, 0.54]} />
                {[-0.38, -0.24, -0.1, 0.05, 0.2, 0.34].map((x, i) => (
                    <M
                        key={x}
                        g="cone"
                        c={hair}
                        p={[x, 0.34 - (i % 3) * 0.025, 0.39]}
                        r={[2.68, 0, x * -0.75]}
                        s={[0.13, 0.37 - (i % 2) * 0.04, 0.09]}
                    />
                ))}
                {[-0.46, -0.34, 0.34, 0.46].map((x, i) => (
                    <M
                        key={x}
                        g="cone"
                        c={hair}
                        p={[x, -0.28, 0.05]}
                        r={[0.12, 0, i < 2 ? 0.14 : -0.14]}
                        s={[0.13, 0.55, 0.14]}
                    />
                ))}
                <M g="cone" c={hair} p={[0.05, 0.68, 0.02]} r={[0, 0, -0.52]} s={[0.07, 0.28, 0.08]} />
                {[-0.54, 0.54].map(x => (
                    <M key={x} c={skin} p={[x, -0.05, 0]} s={[0.1, 0.14, 0.09]} />
                ))}
                {[-0.2, 0.2].map((x, i) => (
                    <group key={x} ref={i ? rightEye : leftEye} position={[x, -0.04, 0.48]}>
                        <M c="#fffaf4" s={[0.095, 0.112, 0.038]} />
                        <M c="#8a5d78" p={[0, -0.006, 0.036]} s={[0.068, 0.082, 0.018]} />
                        <M c="#30233a" p={[0, -0.008, 0.052]} s={[0.035, 0.047, 0.012]} />
                        <M c="#ffffff" glow p={[-0.018, 0.018, 0.061]} s={0.012} />
                        <M c="#e7cfff" glow p={[0.018, -0.026, 0.058]} s={0.008} />
                        <M g="box" c={hair} p={[0, 0.095, 0.034]} s={[0.13, 0.018, 0.018]} />
                        {[-0.085, 0.085].map((lx, j) => (
                            <M
                                key={j}
                                g="box"
                                c={hair}
                                p={[lx, 0.082, 0.038]}
                                r={[0, 0, lx * 1.5]}
                                s={[0.018, 0.045, 0.012]}
                            />
                        ))}
                        <M c="#ffaaa9" ref={cheeks[i]} p={[x * 0.8, -0.14, 0.01]} s={[0.07, 0.04, 0.025]} />
                    </group>
                ))}
                <M g="smile" c="#b85068" p={[0, -0.22, 0.46]} r={[0, 0, Math.PI]} s={0.075} />
                {girl && (
                    <>
                        {[-0.58, 0.58].map(x => (
                            <M key={x} c={hair} p={[x, -0.24, -0.14]} s={[0.21, 0.36, 0.21]} />
                        ))}
                        <M c="#ff6f9f" p={[0.34, 0.48, 0.22]} s={0.11} />
                    </>
                )}
            </group>
        </group>
    );
}

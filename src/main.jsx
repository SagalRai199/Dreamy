import { Canvas } from "@react-three/fiber";
import { MessageCircle, PenLine, Settings, Volume2, VolumeX } from "lucide-react";
import { Suspense, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import * as THREE from "three";
import { Companion } from "./Person";
import World from "./World";
import { sfx } from "./audio";
import { CATS, HELLO, LINES, PHONE } from "./config";
import "./style.css";
import { CHAPTERS, FLOWERS, NPCS, PLACES, QUESTS, THINGS } from "./world";

const KEY = "lovelySweetHeart",
    SAVE_FORMAT = "lovely-sweetheart-save",
    EMPTY = {
        names: {},
        found: [],
        flowers: [],
        places: [],
        things: [],
        stars: [],
        decorations: [],
        achievements: [],
        companionUnlocks: ["wave", "follow", "wait", "talk"],
        muted: false,
        q: 0,
        on: false,
        qp: [],
        version: 2,
        cutscenes: [],
    };
const normalizeImportedSave = file => {
    if (!file || file.format !== SAVE_FORMAT || file.formatVersion !== 1) {
        throw new Error("This is not a supported Lovely Sweetheart save file.");
    }
    const value = file.save;
    const arrayFields = [
        "found",
        "flowers",
        "places",
        "things",
        "stars",
        "decorations",
        "achievements",
        "companionUnlocks",
        "qp",
        "cutscenes",
    ];
    if (
        !value ||
        typeof value !== "object" ||
        Array.isArray(value) ||
        value.version !== EMPTY.version ||
        !value.names ||
        typeof value.names !== "object" ||
        Array.isArray(value.names) ||
        !Object.values(value.names).every(name => typeof name === "string") ||
        !arrayFields.every(field => Array.isArray(value[field])) ||
        typeof value.muted !== "boolean" ||
        typeof value.on !== "boolean" ||
        !Number.isInteger(value.q) ||
        value.q < 0 ||
        value.q > QUESTS.length ||
        (value.quality !== undefined && !["low", "medium", "high", "cinematic"].includes(value.quality))
    ) {
        throw new Error("The save file is incomplete or invalid.");
    }
    return {
        ...EMPTY,
        ...value,
        names: { ...EMPTY.names, ...value.names },
        achievements: [...value.achievements],
        companionUnlocks: [...new Set([...EMPTY.companionUnlocks, ...value.companionUnlocks])],
    };
};
const load = () => {
    try {
        const raw = JSON.parse(localStorage.getItem(KEY));
        if (!raw || raw.version !== EMPTY.version) return { ...EMPTY };
        return {
            ...EMPTY,
            ...raw,
            names: { ...EMPTY.names, ...raw.names },
            achievements: [...(raw.achievements || [])],
            companionUnlocks: [...new Set([...(EMPTY.companionUnlocks || []), ...(raw.companionUnlocks || [])])],
        };
    } catch {
        return { ...EMPTY };
    }
};
const wa = t => window.open(`https://wa.me/${PHONE}?text=${encodeURIComponent(t)}`, "_blank", "noopener");

function App() {
    const [save, set] = useState(load),
        [started, setStarted] = useState(false),
        [near, setNear] = useState(null),
        [line, setLine] = useState(""),
        [panel, setPanel] = useState(null),
        [heart, setHeart] = useState(null),
        [text, setText] = useState(""),
        [cutscene, setCutscene] = useState(null),
        [saveMessage, setSaveMessage] = useState("");
    const g = useRef({ yaw: 0, speed: 0, sit: false, act: 0, happy: 0 }),
        input = useRef({ x: 0, y: 0, keys: {} }),
        refs = useRef({}),
        saveFileInput = useRef(null),
        drag = useRef(null),
        stick = useRef(null),
        last = useRef(""),
        lineTimer = useRef(),
        nearRef = useRef(),
        actRef = useRef();
    const [knob, setKnob] = useState([0, 0]);
    const downloadSave = () => {
        const content = JSON.stringify({ format: SAVE_FORMAT, formatVersion: 1, save }, null, 2);
        const url = URL.createObjectURL(new Blob([content], { type: "application/json" }));
        const link = document.createElement("a");
        link.href = url;
        link.download = "lovely-sweetheart-save.json";
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        setSaveMessage("Save file downloaded. Move it to your other device to continue.");
    };
    const importSave = async event => {
        const file = event.currentTarget.files?.[0];
        event.currentTarget.value = "";
        if (!file) return;
        if (file.size > 1_000_000) {
            setSaveMessage("That file is too large to be a game save.");
            return;
        }
        let imported;
        try {
            imported = normalizeImportedSave(JSON.parse(await file.text()));
        } catch (error) {
            setSaveMessage(error instanceof Error ? error.message : "Could not read that save file.");
            return;
        }
        if (!window.confirm("Loading this file will replace the progress saved on this device. Continue?")) return;
        set(imported);
        setSaveMessage("Save loaded. Your progress will continue saving on this device.");
    };
    useEffect(() => {
        try {
            localStorage.setItem(KEY, JSON.stringify(save));
        } catch {}
        sfx.mute(save.muted);
    }, [save]);
    const prog = (kind, id) =>
        set(s => (s.on && QUESTS[s.q]?.kind === kind && !s.qp.includes(id) ? { ...s, qp: [...s.qp, id] } : s));
    const spoke = useRef(0);
    const add = (k, v) => set(s => (s[k].includes(v) ? s : { ...s, [k]: [...s[k], v] }));
    const say = msg => {
        clearTimeout(lineTimer.current);
        setLine(msg);
        lineTimer.current = setTimeout(() => setLine(""), 5000);
    };
    const chat = pool => {
        if (Date.now() - spoke.current < 45000) return;
        spoke.current = Date.now();
        const o = LINES[pool].filter(l => l !== last.current);
        last.current = o[(Math.random() * o.length) | 0] || LINES[pool][0];
        say(last.current);
    };
    useEffect(() => {
        if (!started) return;
        const t = setInterval(() => {
            if (Math.random() < 0.5) chat(g.current.speed > 5 ? "run" : nearRef.current?.cat ? "cat" : "idle");
        }, 60000);
        return () => clearInterval(t);
    }, [started]);
    const pet = id => {
        if (!save.found.includes(id) && save.found.length === 0) setCutscene("first-cat");
        add("found", id);
        prog("cat", id);
        setHeart(id);
        setTimeout(() => setHeart(null), 2500);
        const p = refs.current[id];
        g.current.act = performance.now() + 900;
        g.current.happy = performance.now() + 1500;
        sfx.purr();
        chat("pet");
        return p;
    };
    const pick = id => {
        const p = refs.current[id];
        if (!p) return;
        pet(id);
        setText(save.names[id] || CATS.find(c => c.id === id).name);
        setPanel({ cat: id });
    };
    const act = () => {
        const n = nearRef.current;
        if (!n) return;
        g.current.act = performance.now() + 700;
        if (n.cat) return pick(n.id);
        sfx.chime();
        if (n.npc !== undefined) return setPanel({ npc: n.npc });
        if (n.item !== undefined) return prog(QUESTS[save.q].kind, n.item);
        if (n.flower !== undefined) {
            prog("flower", n.flower);
            return add("flowers", n.flower);
        }
        if (n.id === "star") add("stars", "fallen-star");
        add("things", n.id);
        prog(n.id, n.id);
        if (["bench", "pond", "door"].includes(n.id)) prog("thing", n.id);
        say(n.say);
        if (n.id === "bench" || n.id === "pond") g.current.sit = true;
    };
    actRef.current = act;
    useEffect(() => {
        const key = v => e => {
            if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
            const k = e.key.toLowerCase();
            input.current.keys[k] = v;
            if (v && k === "e") actRef.current();
        };
        const d = key(true),
            u = key(false),
            clear = () => (input.current.keys = {});
        addEventListener("keydown", d);
        addEventListener("keyup", u);
        addEventListener("blur", clear);
        return () => {
            removeEventListener("keydown", d);
            removeEventListener("keyup", u);
            removeEventListener("blur", clear);
        };
    }, []);
    const move = e => {
        if (stick.current?.id !== e.pointerId) return;
        let x = (e.clientX - stick.current.x) / 45,
            y = (e.clientY - stick.current.y) / 45;
        const l = Math.hypot(x, y);
        if (l > 1) {
            x /= l;
            y /= l;
        }
        input.current.x = x;
        input.current.y = -y;
        setKnob([x * 35, y * 35]);
    };
    const release = () => {
        stick.current = null;
        input.current.x = input.current.y = 0;
        setKnob([0, 0]);
    };
    const quest = QUESTS[save.q],
        done = save.on && save.qp.length >= quest?.n;
    const talk = n => {
        const mine = quest?.npc === n;
        return (
            <>
                <h2>{NPCS[n].name}</h2>
                <p>
                    {!quest
                        ? "You helped everyone. This world loves you."
                        : !mine
                          ? `${NPCS[quest.npc].name} is looking for you!`
                          : done
                            ? "You did it! Thank you, sweetheart."
                            : quest.ask}
                </p>
                {mine && !save.on && (
                    <button
                        className="main"
                        onClick={() => {
                            set(s => ({ ...s, on: true, qp: [], flowers: quest.kind === "flower" ? [] : s.flowers }));
                            setPanel(null);
                        }}
                    >
                        Accept mission
                    </button>
                )}
                {mine && done && (
                    <button
                        className="main"
                        onClick={() => {
                            sfx.chime();
                            set(s => ({ ...s, q: s.q + 1, on: false, qp: [] }));
                            setPanel(null);
                        }}
                    >
                        Complete mission
                    </button>
                )}
            </>
        );
    };
    const badges = [
        [save.found.length === CATS.length, "Friend of all cats"],
        [save.flowers.length === FLOWERS.length, "Full bouquet"],
        [save.places.length === PLACES.length, "World traveller"],
        [save.things.length === THINGS.length, "Secret finder"],
    ];

    useEffect(() => {
        const next = [];
        if (save.found.length >= 1 && !save.achievements.includes("First Friend")) next.push("First Friend");
        if (save.found.length >= CATS.length && !save.achievements.includes("Cat Parent")) next.push("Cat Parent");
        if (save.flowers.length >= 20 && !save.achievements.includes("Flower Collector")) next.push("Flower Collector");
        if (save.places.length >= PLACES.length && !save.achievements.includes("Little Explorer"))
            next.push("Little Explorer");
        if (save.companionUnlocks.includes("hand-hold") && !save.achievements.includes("Best Companions"))
            next.push("Best Companions");
        if (save.q >= QUESTS.length && !save.achievements.includes("World Restored")) next.push("World Restored");
        if (next.length) set(s => ({ ...s, achievements: [...new Set([...s.achievements, ...next])] }));
    }, [save.found.length, save.flowers.length, save.places.length, save.companionUnlocks, save.q]);
    useEffect(() => {
        if (!cutscene) return;
        sfx.cinematic();
        const t = setTimeout(
            () => {
                setCutscene(null);
                if (cutscene === "hug") g.current.companion = null;
            },
            cutscene === "hug" ? 4000 : 12000,
        );
        return () => clearTimeout(t);
    }, [cutscene]);
    const companionAction = type => {
        g.current.companion = {
            type,
            since: performance.now(),
            until:
                performance.now() +
                (["hug", "dance", "flower", "highfive", "hand-hold", "sit", "cheer"].includes(type) ? 5000 : 900000),
        };
        if (type === "follow") g.current.companion = null;
        if (["hug", "flower", "highfive", "cheer", "dance", "hand-hold"].includes(type)) sfx.chime();
        if (type === "hand-hold") {
            set(s => ({ ...s, companionUnlocks: [...new Set([...s.companionUnlocks, "hand-hold"])] }));
            setCutscene("hand-hold");
        }
        if (type === "hug") setCutscene("hug");
        const lines = {
            hug: "a warm little hug, just for you",
            flower: "a flower because you deserve one",
            highfive: "we are such a good team",
            dance: "okay... tiny dancing now",
            "hand-hold": "hand in hand, little explorer",
            cheer: "you got this! i believe in you",
            talk: "whewww you make this place so pretty",
            wait: "i'll stay right here",
            follow: "coming with you!",
        };
        say(lines[type] || LINES.companion[0]);
        setPanel(null);
    };
    return (
        <main>
            <Canvas
                dpr={
                    save.quality === "cinematic"
                        ? [1, 2]
                        : save.quality === "high"
                          ? [1, 1.6]
                          : save.quality === "medium"
                            ? [1, 1.25]
                            : [1, 1]
                }
                gl={{ powerPreference: "high-performance" }}
                camera={{ fov: 55, position: [0, 5, 8] }}
                fallback={<p>This browser can't show 3D. Try Chrome or Safari.</p>}
                onPointerDown={e => (drag.current = [e.pointerId, e.clientX])}
                onPointerUp={() => (drag.current = null)}
                onPointerCancel={() => (drag.current = null)}
                onPointerLeave={() => (drag.current = null)}
                onPointerMove={e => {
                    const d = drag.current;
                    if (d && d[0] === e.pointerId) {
                        g.current.yaw -= (e.clientX - d[1]) * 0.007;
                        d[1] = e.clientX;
                    }
                }}
                onCreated={({ gl }) => {
                    gl.toneMapping = THREE.ACESFilmicToneMapping;
                    gl.toneMappingExposure = 1.05;
                    gl.outputColorSpace = THREE.SRGBColorSpace;
                    gl.shadowMap.enabled = save.quality !== "low";
                    gl.shadowMap.type = THREE.PCFSoftShadowMap;
                }}
            >
                <Suspense fallback={null}>
                    <World
                        {...{ g, input, save, line, heart, refs, cutscene }}
                        dismiss={() => setLine("")}
                        onPick={pick}
                        onPlace={p => {
                            add("places", p);
                            prog("place", p);
                        }}
                        onSagal={() => setPanel("sagal")}
                        onNear={n => {
                            if (n?.id !== nearRef.current?.id) {
                                nearRef.current = n;
                                setNear(n);
                            }
                        }}
                    />
                </Suspense>
            </Canvas>
            <header>
                <h1>lovelySweetHeart</h1>
                <p>
                    🐱 {save.found.length}/{CATS.length}　🌸 {save.flowers.length}/{FLOWERS.length}　⭐{" "}
                    {save.stars.length}
                </p>
                {started && (
                    <div className="quest">
                        {!quest ? (
                            "💖 Story complete"
                        ) : (
                            <>
                                <b>
                                    Chapter {quest.chapter + 1}: {CHAPTERS[quest.chapter].name}
                                </b>
                                <br />
                                <b>
                                    {quest.title} ({save.q + 1}/{QUESTS.length})
                                </b>
                                <br />
                                {!save.on || done
                                    ? `Find ${NPCS[quest.npc].name} (gold beam)\nReward: ${quest.reward}`
                                    : `Progress ${save.qp.length}/${quest.n} · Reward: ${quest.reward}`}
                            </>
                        )}
                    </div>
                )}
            </header>
            <nav>
                <button aria-label="Cat journal" onClick={() => setPanel("journal")}>
                    🐱
                </button>
                <button aria-label="Inventory" onClick={() => setPanel("inventory")}>
                    🎒
                </button>
                <button aria-label="World map" onClick={() => setPanel("map")}>
                    🗺️
                </button>
                <button aria-label="Sound" onClick={() => set(s => ({ ...s, muted: !s.muted }))}>
                    {save.muted ? <VolumeX /> : <Volume2 />}
                </button>
                <button aria-label="Settings" onClick={() => setPanel("settings")}>
                    <Settings />
                </button>
            </nav>
            <div
                className="stick"
                onPointerDown={e => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    const r = e.currentTarget.getBoundingClientRect();
                    stick.current = { id: e.pointerId, x: r.x + r.width / 2, y: r.y + r.height / 2 };
                    move(e);
                }}
                onPointerMove={move}
                onPointerUp={release}
                onPointerCancel={release}
            >
                <span style={{ transform: `translate(${knob[0]}px,${knob[1]}px)` }} />
            </div>
            <footer>
                {near && (
                    <button className="main" onClick={act}>
                        {near.cat ? "Pet the kitty" : near.label}
                    </button>
                )}
                <button onClick={() => setPanel("sagal")}>💖 Sagal</button>
                <button onClick={() => wa(HELLO)}>
                    <MessageCircle size={18} />
                    Text Sagal
                </button>
                <button
                    onClick={() => {
                        setText("");
                        setPanel("note");
                    }}
                >
                    <PenLine size={18} />
                    Send a little note
                </button>
            </footer>
            {!started && (
                <div className="veil">
                    <section>
                        <h1>lovelySweetHeart</h1>
                        <p>A tiny world, made just for you.</p>
                        <button
                            className="main"
                            onClick={() => {
                                sfx.start();
                                setStarted(true);
                                setCutscene("opening");
                            }}
                        >
                            Come in
                        </button>
                    </section>
                </div>
            )}
            {cutscene && (
                <>
                    {cutscene === "hug" && (
                        <button
                            onClick={() => {
                                g.current.companion = null;
                                setCutscene(null);
                            }}
                            style={{
                                position: "fixed",
                                top: 18,
                                left: "50%",
                                transform: "translateX(-50%)",
                                zIndex: 30,
                            }}
                        >
                            Cancel hug
                        </button>
                    )}
                    {cutscene && cutscene !== "hug" && (
                        <div className="cutscene" role="dialog" aria-label="Cutscene">
                            <div className="cutscene-card">
                                <span>☁️ A tiny dream begins...</span>
                                <h1>
                                    {cutscene === "opening"
                                        ? "A Little Hello"
                                        : cutscene === "first-cat"
                                          ? "A First Friend"
                                          : cutscene === "ending"
                                            ? "Our Little Somewhere"
                                            : cutscene === "hand-hold"
                                              ? "Hand in Hand"
                                              : cutscene === "hug"
                                                ? "A Warm Hug"
                                                : "A Sweet Memory"}
                                </h1>
                                <p>
                                    {cutscene === "opening"
                                        ? "Clouds drift apart above Kitty Meadow. Sagal waves as you open your eyes."
                                        : cutscene === "first-cat"
                                          ? "The little cat trusts you. Sagal celebrates every tiny heartbeat."
                                          : cutscene === "hand-hold"
                                            ? "Sagal offers his hand, and the flower path feels brighter together."
                                            : cutscene === "hug"
                                              ? "Sagal floats close, opens her arms, and holds you in the sweetest little hug."
                                              : "The world glows softly around you and Sagal."}
                                </p>
                                <button
                                    onClick={() => {
                                        if (cutscene === "hug") g.current.companion = null;
                                        setCutscene(null);
                                    }}
                                >
                                    {cutscene === "hug" ? "Cancel hug" : "Skip"}
                                </button>
                            </div>
                        </div>
                    )}
                </>
            )}
            {panel && (
                <div className="veil">
                    <section>
                        {panel.cat && (
                            <>
                                <h2>{CATS.find(c => c.id === panel.cat).trait}</h2>
                                <input
                                    aria-label="Cat name"
                                    value={text}
                                    maxLength={16}
                                    onChange={e => setText(e.target.value)}
                                />
                                <button onClick={() => pet(panel.cat)}>Pet again</button>
                                <button
                                    className="main"
                                    onClick={() => {
                                        set(s => ({ ...s, names: { ...s.names, [panel.cat]: text.trim() } }));
                                        setPanel(null);
                                    }}
                                >
                                    Save name
                                </button>
                            </>
                        )}
                        {panel.npc !== undefined && talk(panel.npc)}
                        {panel === "sagal" && (
                            <>
                                <SagalAvatar />
                                <h2>💗 Sagal</h2>
                                <p>What should we do together?</p>
                                <div className="companion-grid">
                                    {[
                                        ["hand-hold", "🤝 Hold hands"],
                                        ["hug", "🫂 Hug"],
                                        ["flower", "🌸 Flower"],
                                        ["highfive", "✨ High five"],
                                        ["dance", "💃 Dance"],
                                        ["sit", "🪑 Sit together"],
                                        ["cheer", "☀️ Cheer up"],
                                        ["follow", "🚶 Follow me"],
                                        ["wait", "⏸️ Wait here"],
                                        ["talk", "💬 Talk"],
                                    ].map(([action, label]) => (
                                        <button key={action} onClick={() => companionAction(action)}>
                                            {label}
                                        </button>
                                    ))}
                                </div>
                            </>
                        )}
                        {panel === "journal" && (
                            <>
                                <h2>Cat journal</h2>
                                {CATS.map(c => {
                                    const found = save.found.includes(c.id);
                                    return (
                                        <p key={c.id}>
                                            {found ? "🐱" : "❔"} <b>{save.names[c.id] || c.name}</b>
                                            {found && ` — ${c.personality}, ${c.trait}`}{" "}
                                        </p>
                                    );
                                })}
                            </>
                        )}
                        {panel === "inventory" && (
                            <>
                                <h2>Little inventory</h2>
                                <p>
                                    🌸 Flowers: {save.flowers.length}/{FLOWERS.length}
                                </p>
                                <p>⭐ Stars: {save.stars.length}</p>
                                <p>🎀 Cottage decorations: {save.decorations.length}</p>
                                <p>
                                    🏡 Visited places: {save.places.length}/{PLACES.length}
                                </p>
                            </>
                        )}
                        {panel === "map" && (
                            <>
                                <h2>Dream map</h2>
                                <div className="map">
                                    {PLACES.map(([name, x, z]) => {
                                        const visited = save.places.includes(name);
                                        return (
                                            <span
                                                key={name}
                                                className={visited ? "visited" : ""}
                                                style={{ left: `${50 + x * 0.55}%`, top: `${50 + z * 0.45}%` }}
                                            >
                                                {visited ? "●" : "○"} {name}
                                            </span>
                                        );
                                    })}
                                </div>
                            </>
                        )}
                        {panel === "note" && (
                            <>
                                <h2>Your little note</h2>
                                <textarea rows={4} value={text} onChange={e => setText(e.target.value)} />
                                <button className="main" disabled={!text.trim()} onClick={() => wa(text)}>
                                    Open WhatsApp
                                </button>
                                <p>You press send in WhatsApp.</p>
                            </>
                        )}
                        {panel === "settings" && (
                            <>
                                <h2>Save game</h2>
                                <p>Move your progress between devices with a save file.</p>
                                <button className="main" onClick={downloadSave}>
                                    Download save file
                                </button>
                                <button onClick={() => saveFileInput.current?.click()}>Load save file</button>
                                <input
                                    ref={saveFileInput}
                                    type="file"
                                    accept=".json,application/json"
                                    hidden
                                    onChange={importSave}
                                />
                                {saveMessage && <p role="status">{saveMessage}</p>}
                                <h2>Achievements</h2>
                                {[
                                    ["First Friend", save.achievements.includes("First Friend")],
                                    ["Cat Parent", save.achievements.includes("Cat Parent")],
                                    ["Flower Collector", save.achievements.includes("Flower Collector")],
                                    ["Little Explorer", save.achievements.includes("Little Explorer")],
                                    ["Best Companions", save.achievements.includes("Best Companions")],
                                    ["World Restored", save.achievements.includes("World Restored")],
                                ].map(([n, ok]) => (
                                    <p key={n}>
                                        {ok ? "💖" : "🤋"} {n}
                                    </p>
                                ))}
                                <p>Drag to look around. WASD or arrows to walk, Shift to run, E to interact.</p>
                                <button onClick={() => setCutscene("opening")}>Replay opening</button>
                                <button onClick={() => set(EMPTY)}>Start over</button>
                                <h2>Graphics</h2>
                                <div className="quality-grid">
                                    {["low", "medium", "high", "cinematic"].map(q => (
                                        <button
                                            key={q}
                                            className={save.quality === q ? "selected" : ""}
                                            onClick={() => set(s => ({ ...s, quality: q }))}
                                        >
                                            {q[0].toUpperCase() + q.slice(1)}
                                        </button>
                                    ))}
                                </div>
                            </>
                        )}
                        <button onClick={() => setPanel(null)}>Close</button>
                    </section>
                </div>
            )}
            <SagalAvatar />
        </main>
    );
}

function SagalAvatar() {
    return (
        <div className="sagal-avatar" aria-label="Sagal 3D avatar">
            <Canvas dpr={[1, 1.5]} gl={{ alpha: true, antialias: true }} camera={{ position: [0, 1.2, 6.5], fov: 32 }}>
                <ambientLight intensity={1.8} />
                <directionalLight position={[3, 5, 4]} intensity={2.2} castShadow />
                <directionalLight position={[-4, 2, 2]} intensity={0.8} />
                <group position={[0, -0.94, 0]} rotation={[0, Math.PI + 0.08, 0]} scale={0.72}>
                    <Companion cinematic />
                </group>
            </Canvas>
        </div>
    );
}

createRoot(document.getElementById("root")).render(<App />);

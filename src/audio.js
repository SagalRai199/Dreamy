let c,
    on = true,
    timer;
function note(f, d = 0.3, v = 0.05, to = f, type = "sine") {
    if (!on || !c) return;
    const o = c.createOscillator(),
        g = c.createGain(),
        t = c.currentTime;
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(v, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + d);
}
export const sfx = {
    start() {
        const A = window.AudioContext || window.webkitAudioContext;
        if (!A || c) {
            c?.resume();
            return;
        }
        c = new A();
        let i = 0;
        timer = setInterval(() => {
            note([262, 330, 392, 494, 440, 392, 330, 294][i++ % 8], 1.8, 0.025);
            if (i % 11 == 0) note(1800, 0.15, 0.012, 2600);
        }, 900);
    },
    mute(m) {
        on = !m;
    },
    chime() {
        note(660, 0.3);
        setTimeout(() => note(990, 0.4), 110);
    },
    purr() {
        for (let i = 0; i < 14; i++) setTimeout(() => note(55, 0.09, 0.12, 50, "triangle"), i * 70);
    },
    step() {
        note(110, 0.06, 0.025, 70, "triangle");
    },
    cinematic() {
        note(196, 1.1, 0.018, 392, "triangle");
        setTimeout(() => note(294, 1.4, 0.012, 588, "sine"), 420);
        setTimeout(() => note(392, 0.9, 0.014, 784, "triangle"), 900);
    },
    wind() {
        for (let i = 0; i < 5; i++) setTimeout(() => note(900 + i * 120, 0.8, 0.008, 700 + i * 90, "sine"), i * 180);
    },
};

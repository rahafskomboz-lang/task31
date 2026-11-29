import { useState, useEffect, useRef } from "react";

export default function App() {
  const [seconds, setSeconds] = useState(10);
  const [isRunning, setIsRunning] = useState(false);
  const [rockets, setRockets] = useState([]);
  const [parts, setParts] = useState([]);

  const audio = useRef(null);

  const colors = ["#f87171", "#fbbf24", "#34d399", "#60a5fa", "#a78bfa", "#f472b6", "#ffffff"];




  function playBeep() {
    const ctx = audio.current;
    const sound = ctx.createOscillator();
    const volume = ctx.createGain();

    sound.frequency.value = 600;
    volume.gain.setValueAtTime(0.2, ctx.currentTime);
    volume.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);

    sound.connect(volume);
    volume.connect(ctx.destination);
    sound.start();
    sound.stop(ctx.currentTime + 0.15);
  }


  function playBoom() {
    const ctx = audio.current;
    const length = ctx.sampleRate * 0.6;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2);
    }

    const sound = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const volume = ctx.createGain();

    sound.buffer = buffer;
    filter.type = "lowpass";
    filter.frequency.value = 900;
    volume.gain.value = 0.8;

    sound.connect(filter);
    filter.connect(volume);
    volume.connect(ctx.destination);
    sound.start();
  }


  useEffect(() => {
    if (!isRunning) return;


    if (seconds === 0) {
      setIsRunning(false);
      makeFireworks();
      return;
    }

    const timer = setTimeout(() => {
      setSeconds(seconds - 1);
      if (seconds - 1 > 0) playBeep();
    }, 1000);

    return () => clearTimeout(timer);
  }, [isRunning, seconds]);

  function getShape(type, i, total) {
    const t = i / total;


    if (type === "circle") {
      const angle = t * Math.PI * 2;
      const distance = 70 + Math.random() * 100;
      return { x: Math.cos(angle) * distance, y: Math.sin(angle) * distance };
    }


    if (type === "ring") {
      const angle = t * Math.PI * 2;
      return { x: Math.cos(angle) * 140, y: Math.sin(angle) * 140 };
    }


    if (type === "heart") {
      const a = t * Math.PI * 2;
      const x = 16 * Math.pow(Math.sin(a), 3);
      const y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
      return { x: x * 9, y: y * 9 };
    }


    const corner = Math.floor(t * 10);
    const part = t * 10 - corner;
    const angle1 = (corner * 36 - 90) * (Math.PI / 180);
    const angle2 = ((corner + 1) * 36 - 90) * (Math.PI / 180);
    const radius1 = corner % 2 === 0 ? 150 : 65;
    const radius2 = (corner + 1) % 2 === 0 ? 150 : 65;
    const x1 = Math.cos(angle1) * radius1;
    const y1 = Math.sin(angle1) * radius1;
    const x2 = Math.cos(angle2) * radius2;
    const y2 = Math.sin(angle2) * radius2;
    return { x: x1 + (x2 - x1) * part, y: y1 + (y2 - y1) * part };
  }


  function makeFireworks() {
    const types = ["heart", "star", "circle", "ring", "heart", "star"];
    const newRockets = [];
    const newParts = [];

    types.forEach((type, n) => {
      const left = 15 + Math.random() * 70;
      const top = 15 + Math.random() * 35;
      const delay = n * 0.6;
      const color = colors[Math.floor(Math.random() * colors.length)];

      newRockets.push({ id: n, left, top, delay });


      setTimeout(playBoom, (delay + 0.7) * 1000);

      const total = 40;
      for (let i = 0; i < total; i++) {
        const spot = getShape(type, i, total);
        newParts.push({
          id: n + "-" + i,
          left,
          top,
          x: spot.x,
          y: spot.y,
          color: type === "ring" ? color : colors[(n + i) % colors.length],
          delay: delay + 0.7,
        });
      }
    });

    setRockets(newRockets);
    setParts(newParts);
  }


  function clickAnywhere() {
    if (isRunning) return;

    if (!audio.current) {
      audio.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    audio.current.resume();

    setRockets([]);
    setParts([]);
    setSeconds(10);
    setIsRunning(true);
    playBeep();
  }

  const screenStyle = {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100vw",
    height: "100vh",
    background: "#020617",
    color: "white",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    cursor: "pointer",
    userSelect: "none",
    fontFamily: "system-ui, sans-serif",
  };

  const numberStyle = {
    fontSize: "12rem",
    fontWeight: "bold",
    lineHeight: 1,
    margin: 0,
  };

  const messageStyle = {
    position: "absolute",
    bottom: "40px",
    width: "100%",
    textAlign: "center",
    fontSize: "1.3rem",
    color: "#94a3b8",
  };

  return (
    <div onClick={clickAnywhere} style={screenStyle}>

      <style>{`
        @keyframes rocket {
          0%   { transform: translateY(var(--from)); opacity: 1; }
          90%  { opacity: 1; }
          100% { transform: translateY(0); opacity: 0; }
        }
        @keyframes boom {
          0%   { transform: translate(0, 0) scale(1); opacity: 1; }
          70%  { transform: translate(var(--x), var(--y)) scale(1); opacity: 1; }
          100% { transform: translate(var(--x), calc(var(--y) + 60px)) scale(0.3); opacity: 0; }
        }
      `}</style>


      <div style={numberStyle}>{seconds}</div>


      <div style={messageStyle}>
        {isRunning
          ? ""
          : seconds === 0
            ? "🎉 خلص الوقت! اضغط للإعادة"
            : "اضغط في أي مكان للبدء"}
      </div>


      {rockets.map((r) => (
        <div
          key={r.id}
          style={{
            position: "absolute",
            left: r.left + "%",
            top: r.top + "%",
            width: "4px",
            height: "18px",
            borderRadius: "4px",
            background: "#fcd34d",
            "--from": 100 - r.top + "vh",
            opacity: 0,
            animation: "rocket 0.7s ease-out " + r.delay + "s forwards",
          }}
        />
      ))}


      {parts.map((p) => (
        <div
          key={p.id}
          style={{
            position: "absolute",
            left: p.left + "%",
            top: p.top + "%",
            width: "9px",
            height: "9px",
            borderRadius: "50%",
            background: p.color,
            boxShadow: "0 0 10px " + p.color,
            "--x": p.x + "px",
            "--y": p.y + "px",
            opacity: 0,
            animation: "boom 1.8s ease-out " + p.delay + "s forwards",
          }}
        />
      ))}
    </div>
  );
}
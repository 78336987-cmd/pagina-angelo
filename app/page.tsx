"use client";

import { useState, useEffect, useRef } from "react";

export default function Home() {
  const gridSize = 15; // Tablero 15x15
  const initialSnake = [{ x: 7, y: 7 }];
  
  // Estados del juego
  const [snake, setSnake] = useState(initialSnake);
  const [food, setFood] = useState({ x: 3, y: 3 });
  const [direction, setDirection] = useState("RIGHT");
  type Speed = "Lenta" | "Normal" | "Rápida" | "Turbo";

  const speedMap: Record<Speed, number> = {
    Lenta: 400,
    Normal: 200,
    Rápida: 100,
    Turbo: 50,
  };

  const [speed, setSpeed] = useState<Speed>("Normal");
  const [status, setStatus] = useState("Listo");
  const [record, setRecord] = useState(0);

  const intervalRef = useRef<NodeJS.Timeout | null>(null);


  // Mover la serpiente
  useEffect(() => {
    if (status !== "Jugando") return;

    intervalRef.current = setInterval(() => {
      setSnake((prev) => {
        const head = prev[0];
        let newHead = { ...head };

        if (direction === "UP") newHead.y -= 1;
        if (direction === "DOWN") newHead.y += 1;
        if (direction === "LEFT") newHead.x -= 1;
        if (direction === "RIGHT") newHead.x += 1;

        // Colisiones bordes
        if (
          newHead.x < 0 ||
          newHead.y < 0 ||
          newHead.x >= gridSize ||
          newHead.y >= gridSize ||
          prev.some((segment) => segment.x === newHead.x && segment.y === newHead.y)
        ) {
          setStatus("Terminado");
          clearInterval(intervalRef.current!);
          return prev;
        }

        let newSnake = [newHead, ...prev];

        // Comer comida
        if (newHead.x === food.x && newHead.y === food.y) {
          setRecord((r) => Math.max(r, newSnake.length - 1));
          setFood({
            x: Math.floor(Math.random() * gridSize),
            y: Math.floor(Math.random() * gridSize),
          });
        } else {
          newSnake.pop(); // eliminar cola si no come
        }

        return newSnake;
      });
    }, speedMap[speed]);

    return () => clearInterval(intervalRef.current!);
  }, [direction, status, speed]);

  // Controles del teclado
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowUp" && direction !== "DOWN") setDirection("UP");
      if (e.key === "ArrowDown" && direction !== "UP") setDirection("DOWN");
      if (e.key === "ArrowLeft" && direction !== "RIGHT") setDirection("LEFT");
      if (e.key === "ArrowRight" && direction !== "LEFT") setDirection("RIGHT");
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [direction]);

  // Reiniciar juego
  const startGame = () => {
    setSnake(initialSnake);
    setDirection("RIGHT");
    setFood({ x: 3, y: 3 });
    setStatus("Jugando");
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4">
      <h1 className="text-3xl font-bold mb-4 text-green-700">Snake Game</h1>

      <div className="mb-6 flex gap-6">
        <div>Record: {record}</div>
        <div>Velocidad: 
          <select
            value={speed}
            onChange={(e) => setSpeed(e.target.value as Speed)}
            className="ml-2 p-1 border rounded"
          >
            {["Lenta", "Normal", "Rápida", "Turbo"].map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>Estado: {status}</div>
      </div>

      {/* Tablero */}
      <div
        className="grid gap-0.5 bg-gray-300 p-1"
        style={{
          gridTemplateColumns: `repeat(${gridSize}, 20px)`,
          gridTemplateRows: `repeat(${gridSize}, 20px)`,
        }}
      >
        {Array.from({ length: gridSize * gridSize }).map((_, idx) => {
          const x = idx % gridSize;
          const y = Math.floor(idx / gridSize);

          const isSnake = snake.some((s) => s.x === x && s.y === y);
          const isFood = food.x === x && food.y === y;

          return (
            <div
              key={idx}
              className={`w-5 h-5 border border-gray-200 ${
                isSnake ? "bg-green-600" : isFood ? "bg-red-500" : "bg-white"
              }`}
            />
          );
        })}
      </div>

      <div className="mt-6 flex gap-4">
        <button
          onClick={startGame}
          className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 transition"
        >
          {status === "Jugando" ? "Reiniciar" : "Jugar"}
        </button>

        {status === "Jugando" && (
          <button
            onClick={() => setStatus("Pausado")}
            className="px-4 py-2 bg-yellow-400 text-white rounded hover:bg-yellow-500 transition"
          >
            Pausar
          </button>
        )}

        {status === "Pausado" && (
          <button
            onClick={() => setStatus("Jugando")}
            className="px-4 py-2 bg-green-400 text-white rounded hover:bg-green-500 transition"
          >
            Continuar
          </button>
        )}
      </div>
    </div>
  );
}

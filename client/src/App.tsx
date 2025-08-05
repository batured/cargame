import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useEffect } from "react";
import { KeyboardControls } from "@react-three/drei";
import GameScene from "./components/GameScene";
import GameUI from "./components/GameUI";
import MobileControls from "./components/MobileControls";
import { useCarGame } from "./lib/stores/useCarGame";
import { useAudio } from "./lib/stores/useAudio";
import "@fontsource/inter";

// Game loop component that runs inside Canvas
function GameLoop() {
  const { gamePhase, updateGame } = useCarGame();

  useFrame((state, delta) => {
    if (gamePhase === 'playing') {
      updateGame(delta);
    }
  });

  return null;
}

// Define control keys for the car game
const controls = [
  { name: "forward", keys: ["KeyW", "ArrowUp"] },
  { name: "backward", keys: ["KeyS", "ArrowDown"] },
  { name: "leftward", keys: ["KeyA", "ArrowLeft"] },
  { name: "rightward", keys: ["KeyD", "ArrowRight"] },
];

function App() {
  const { gamePhase, initializeGame, updateGame } = useCarGame();
  const { setBackgroundMusic, setHitSound, setSuccessSound } = useAudio();

  useEffect(() => {
    // Initialize audio
    const bgMusic = new Audio("/sounds/background.mp3");
    const hitSound = new Audio("/sounds/hit.mp3");
    const successSound = new Audio("/sounds/success.mp3");
    
    bgMusic.loop = true;
    bgMusic.volume = 0.3;
    
    setBackgroundMusic(bgMusic);
    setHitSound(hitSound);
    setSuccessSound(successSound);
    
    // Initialize game
    initializeGame();
  }, [initializeGame, setBackgroundMusic, setHitSound, setSuccessSound]);

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden' }}>
      <KeyboardControls map={controls}>
        <Canvas
          shadows
          camera={{
            position: [0, 3, -7],
            fov: 75,
            near: 0.1,
            far: 1000
          }}
          gl={{
            antialias: true,
            powerPreference: "default"
          }}
        >
          <color attach="background" args={["#a0d7e6"]} />
          <fog attach="fog" args={["#a0d7e6", 80, 180]} />
          
          <Suspense fallback={null}>
            <GameLoop />
            <GameScene />
          </Suspense>
        </Canvas>
        <GameUI />
        <MobileControls />
      </KeyboardControls>
    </div>
  );
}

export default App;

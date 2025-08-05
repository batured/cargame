import { useFrame } from "@react-three/fiber";
import { useEffect } from "react";
import GameScene from "./GameScene";
import GameUI from "./GameUI";
import MobileControls from "./MobileControls";
import { useCarGame } from "../lib/stores/useCarGame";
import { useAudio } from "../lib/stores/useAudio";

export default function CarRacing() {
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

  useFrame((state, delta) => {
    if (gamePhase === 'playing') {
      updateGame(delta);
    }
  });

  return (
    <>
      <GameScene />
      <GameUI />
      <MobileControls />
    </>
  );
}

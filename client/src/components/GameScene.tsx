import { useFrame } from "@react-three/fiber";
import PlayerCar from "./PlayerCar";
import EnemyCar from "./EnemyCar";
import CityEnvironment from "./CityEnvironment";
import CollectiblePoints from "./CollectiblePoints";
import { useCarGame } from "../lib/stores/useCarGame";
import * as THREE from "three";

export default function GameScene() {
  const { 
    currentLevel, 
    enemyCars, 
    collectiblePoints, 
    gamePhase,
    playerSpeed 
  } = useCarGame();

  // Bright daylight lighting for all levels
  const lighting = { 
    ambient: 0.8, 
    directional: 1.8, 
    color: 0xffffff 
  };

  useFrame((state) => {
    // Update camera position based on player movement
    if (gamePhase === 'playing') {
      const targetY = 3 + playerSpeed * 2;
      state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, targetY, 0.02);
    }
  });

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={lighting.ambient} color={lighting.color} />
      <directionalLight
        position={[50, 100, 50]}
        intensity={lighting.directional}
        color={lighting.color}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={0.5}
        shadow-camera-far={500}
        shadow-camera-left={-200}
        shadow-camera-right={200}
        shadow-camera-top={200}
        shadow-camera-bottom={-200}
      />

      {/* Game Objects */}
      <CityEnvironment />
      <PlayerCar />
      
      {enemyCars.map((enemy, index) => (
        <EnemyCar
          key={`enemy-${enemy.id}`}
          position={enemy.position}
          color={enemy.color}
          speed={enemy.speed}
          index={index}
          enemyId={enemy.id}
        />
      ))}
      
      <CollectiblePoints points={collectiblePoints} />
    </>
  );
}

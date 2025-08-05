import { useFrame } from "@react-three/fiber";
import { useCarGame } from "../lib/stores/useCarGame";
import * as THREE from "three";

export default function CollectiblePoints({ points }: { points: Array<{ position: { x: number; y: number; z: number }; visible: boolean; id: number }> }) {
  const { gamePhase, playerSpeed } = useCarGame();

  useFrame((state, delta) => {
    if (gamePhase !== 'playing') return;

    // Animate points with floating motion
    points.forEach((point, index) => {
      if (point.visible) {
        const time = state.clock.getElapsedTime();
        const floatY = Math.sin(time * 2 + index) * 0.2;
        // Points will be updated by the game store
      }
    });
  });

  return (
    <>
      {points.map((point, index) => 
        point.visible ? (
          <mesh
            key={point.id}
            position={[point.position.x, point.position.y + Math.sin(Date.now() * 0.002 + index) * 0.2, point.position.z]}
            castShadow
          >
            <sphereGeometry args={[0.3, 8, 8]} />
            <meshStandardMaterial 
              color="#ffff00" 
              emissive="#aaaa00" 
              emissiveIntensity={0.8}
            />
          </mesh>
        ) : null
      )}
    </>
  );
}

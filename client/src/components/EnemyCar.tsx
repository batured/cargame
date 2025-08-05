import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { useCarGame } from "../lib/stores/useCarGame";
import { useAudio } from "../lib/stores/useAudio";
import * as THREE from "three";

interface EnemyCarProps {
  position: { x: number; y: number; z: number };
  color: string;
  speed: number;
  index: number;
  enemyId: number;
}

export default function EnemyCar({ position, color, speed, index, enemyId }: EnemyCarProps) {
  const carRef = useRef<THREE.Group>(null);
  const { updateEnemyPosition, gamePhase, playerSpeed, playerPosition } = useCarGame();
  const { createEnemyEngineSound, updateEnemyEngineSound, removeEnemyEngineSound, isMuted } = useAudio();

  // Initialize enemy engine sound
  useEffect(() => {
    if (!isMuted) {
      createEnemyEngineSound(enemyId);
    }
    
    return () => {
      removeEnemyEngineSound(enemyId);
    };
  }, [enemyId, createEnemyEngineSound, removeEnemyEngineSound, isMuted]);

  useFrame((state, delta) => {
    if (gamePhase !== 'playing' || !carRef.current) return;

    // Move enemy car backward relative to player
    const newZ = position.z - speed;
    const newPosition = { ...position, z: newZ };

    // Reset position if car goes too far back
    if (newZ < -100) {
      newPosition.z = Math.random() * 100 + 150;
      newPosition.x = (Math.random() < 0.5 ? -1 : 1) * (2 + Math.random() * 2);
    }

    updateEnemyPosition(index, newPosition);
    carRef.current.position.set(newPosition.x, newPosition.y, newPosition.z);

    // Update 3D positional engine sound based on distance and relative speed
    if (!isMuted && playerPosition) {
      const distance = Math.sqrt(
        Math.pow(newPosition.x - playerPosition.x, 2) + 
        Math.pow(newPosition.z - playerPosition.z, 2)
      );
      
      // Calculate volume based on distance (closer = louder)
      const maxDistance = 50;
      const volume = Math.max(0, Math.min(0.4, (maxDistance - distance) / maxDistance * 0.4));
      
      // Calculate pitch based on relative speed and distance
      const relativeSpeed = speed + playerSpeed;
      const pitch = 0.8 + (relativeSpeed / 5) + (Math.random() * 0.2 - 0.1); // Add slight random variation
      
      updateEnemyEngineSound(enemyId, volume, pitch);
    }
  });

  return (
    <group ref={carRef} position={[position.x, position.y, position.z]} rotation={[0, Math.PI, 0]}>
      {/* Main Car Body - Lower Section */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.7, 0.4, 3.2]} />
        <meshStandardMaterial color={color} metalness={0.9} roughness={0.1} />
      </mesh>
      
      {/* Car Body - Upper Section */}
      <mesh position={[0, 0.3, -0.1]} castShadow>
        <boxGeometry args={[1.5, 0.3, 2.6]} />
        <meshStandardMaterial color={color} metalness={0.8} roughness={0.2} />
      </mesh>
      
      {/* Windshield/Cabin */}
      <mesh position={[0, 0.55, 0.1]} castShadow>
        <boxGeometry args={[1.4, 0.35, 1.4]} />
        <meshStandardMaterial color="#1f2937" metalness={0.1} roughness={0.9} transparent opacity={0.3} />
      </mesh>

      {/* Front Bumper */}
      <mesh position={[0, -0.15, 1.7]} castShadow>
        <boxGeometry args={[1.5, 0.2, 0.3]} />
        <meshStandardMaterial color="#374151" metalness={0.5} roughness={0.4} />
      </mesh>

      {/* Rear Bumper */}
      <mesh position={[0, -0.15, -1.7]} castShadow>
        <boxGeometry args={[1.5, 0.2, 0.3]} />
        <meshStandardMaterial color="#374151" metalness={0.5} roughness={0.4} />
      </mesh>

      {/* Wheels with Rims */}
      {[
        [-0.75, -0.35, 1.2],
        [0.75, -0.35, 1.2],
        [-0.75, -0.35, -1.2],
        [0.75, -0.35, -1.2]
      ].map((pos, index) => (
        <group key={index} position={pos as [number, number, number]}>
          {/* Tire */}
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.32, 0.32, 0.22, 12]} />
            <meshStandardMaterial color="#1a1a1a" roughness={0.9} />
          </mesh>
          {/* Rim */}
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.22, 0.22, 0.23, 8]} />
            <meshStandardMaterial color="#e5e7eb" metalness={0.9} roughness={0.1} />
          </mesh>
        </group>
      ))}

      {/* Headlights (front of enemy car) */}
      <mesh position={[-0.45, 0.05, 1.65]} castShadow>
        <sphereGeometry args={[0.1, 10, 10]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.5} />
      </mesh>
      <mesh position={[0.45, 0.05, 1.65]} castShadow>
        <sphereGeometry args={[0.1, 10, 10]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.5} />
      </mesh>

      {/* Taillights (back of enemy car) */}
      <mesh position={[-0.45, 0.05, -1.65]} castShadow>
        <sphereGeometry args={[0.08, 8, 8]} />
        <meshStandardMaterial color="#ff0000" emissive="#ff0000" emissiveIntensity={0.6} />
      </mesh>
      <mesh position={[0.45, 0.05, -1.65]} castShadow>
        <sphereGeometry args={[0.08, 8, 8]} />
        <meshStandardMaterial color="#ff0000" emissive="#ff0000" emissiveIntensity={0.6} />
      </mesh>

      {/* License Plate */}
      <mesh position={[0, -0.05, 1.75]} castShadow>
        <boxGeometry args={[0.35, 0.08, 0.02]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
    </group>
  );
}

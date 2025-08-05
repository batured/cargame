import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { useKeyboardControls } from "@react-three/drei";
import { useCarGame } from "../lib/stores/useCarGame";
import { useAudio } from "../lib/stores/useAudio";
import * as THREE from "three";

export default function PlayerCar() {
  const carRef = useRef<THREE.Group>(null);
  const { 
    playerPosition, 
    playerSpeed, 
    setPlayerPosition, 
    updatePlayerSpeed,
    gamePhase,
    checkCollisions,
    currentLevel
  } = useCarGame();

  const { 
    setPlayerEngineSound, 
    updatePlayerEngineSound,
    isMuted
  } = useAudio();

  const [, getKeys] = useKeyboardControls();

  // Initialize player engine sound
  useEffect(() => {
    // Create player engine sound with a distinctive frequency
    const engineSound = createEngineSound(100, 0.3); // Lower frequency for player car
    setPlayerEngineSound(engineSound);
    
    // Start engine sound when not muted
    if (!isMuted) {
      engineSound.play().catch(() => {});
    }

    return () => {
      engineSound.pause();
    };
  }, [setPlayerEngineSound, isMuted]);

  // Helper function to create engine sound (needs to be accessible)
  const createEngineSound = (baseFreq: number = 120, volume: number = 0.2): HTMLAudioElement => {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const masterGain = audioContext.createGain();
    
    const oscillators: OscillatorNode[] = [];
    
    // Base engine rumble
    const baseOsc = audioContext.createOscillator();
    const baseGain = audioContext.createGain();
    baseOsc.frequency.setValueAtTime(baseFreq, audioContext.currentTime);
    baseOsc.type = 'sawtooth';
    baseGain.gain.setValueAtTime(volume * 0.6, audioContext.currentTime);
    baseOsc.connect(baseGain);
    baseGain.connect(masterGain);
    oscillators.push(baseOsc);
    
    // Engine harmonics
    const harmOsc = audioContext.createOscillator();
    const harmGain = audioContext.createGain();
    harmOsc.frequency.setValueAtTime(baseFreq * 2.5, audioContext.currentTime);
    harmOsc.type = 'square';
    harmGain.gain.setValueAtTime(volume * 0.3, audioContext.currentTime);
    harmOsc.connect(harmGain);
    harmGain.connect(masterGain);
    oscillators.push(harmOsc);
    
    masterGain.connect(audioContext.destination);
    
    let isPlaying = false;
    
    return {
      play: () => {
        if (!isPlaying) {
          oscillators.forEach(osc => {
            try { osc.start(); } catch (e) {}
          });
          isPlaying = true;
        }
        return Promise.resolve();
      },
      pause: () => {
        if (isPlaying) {
          oscillators.forEach(osc => {
            try { osc.stop(); } catch (e) {}
          });
          isPlaying = false;
        }
      },
      get volume() { return masterGain.gain.value; },
      set volume(val: number) {
        masterGain.gain.setValueAtTime(Math.max(0, Math.min(1, val)), audioContext.currentTime);
      },
      get playbackRate() { return oscillators[0].frequency.value / baseFreq; },
      set playbackRate(rate: number) {
        const clampedRate = Math.max(0.5, Math.min(3.0, rate));
        oscillators[0].frequency.setValueAtTime(baseFreq * clampedRate, audioContext.currentTime);
        oscillators[1].frequency.setValueAtTime(baseFreq * 2.5 * clampedRate, audioContext.currentTime);
      },
      loop: true,
      currentTime: 0
    } as HTMLAudioElement;
  };

  // Car physics constants - Enhanced for more responsive controls
  const acceleration = 0.02;
  const deceleration = 0.008;
  const brakingFactor = 0.05;
  const steeringSpeed = 0.2;
  const maxSpeed = Math.min(2.5, 0.8 + (currentLevel * 0.3)); // Increases with levels, up to 2.5
  const roadWidth = 10;
  const kerbWidth = 0.3;

  useFrame((state, delta) => {
    if (gamePhase !== 'playing' || !carRef.current) return;

    const { forward, backward, leftward, rightward } = getKeys();
    let newSpeed = playerSpeed;
    let newPosition = { ...playerPosition };

    // Speed control
    if (forward) {
      newSpeed = Math.min(maxSpeed, newSpeed + acceleration);
    } else if (backward) {
      newSpeed = Math.max(0, newSpeed - brakingFactor);
    } else {
      newSpeed = Math.max(0, newSpeed - deceleration);
    }

    // FORWARD MOVEMENT - Car actually moves through the world
    newPosition.z += newSpeed; // Move the car forward through the environment

    // Steering control
    const carHalfWidth = 0.8; // Approximate car width
    const maxBounds = roadWidth / 2 - kerbWidth - carHalfWidth - 0.1;
    
    if (leftward) {
      newPosition.x -= steeringSpeed;
    }
    if (rightward) {
      newPosition.x += steeringSpeed;
    }

    // Constrain to road bounds
    newPosition.x = Math.max(-maxBounds, Math.min(maxBounds, newPosition.x));

    // Update position and speed
    updatePlayerSpeed(newSpeed);
    setPlayerPosition(newPosition);

    // Update car mesh position
    carRef.current.position.set(newPosition.x, newPosition.y, newPosition.z);

    // Update engine sound based on speed
    const speedKmh = newSpeed * 50; // Convert to km/h for realistic sound
    updatePlayerEngineSound(speedKmh);

    // Update camera to follow car as it moves forward through the world
    const targetCameraX = newPosition.x * 0.5;
    const targetCameraZ = newPosition.z - 8; // Camera follows behind the car
    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, targetCameraX, 0.1);
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, targetCameraZ, 0.1);
    state.camera.lookAt(newPosition.x, newPosition.y + 1, newPosition.z + 5);

    // Check collisions
    checkCollisions();
  });

  return (
    <group ref={carRef} position={[playerPosition.x, playerPosition.y, playerPosition.z]}>
      {/* Main Car Body - Lower Section */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.8, 0.4, 3.4]} />
        <meshStandardMaterial color="#dc2626" metalness={0.9} roughness={0.1} />
      </mesh>
      
      {/* Car Body - Upper Section */}
      <mesh position={[0, 0.3, -0.2]} castShadow>
        <boxGeometry args={[1.6, 0.3, 2.8]} />
        <meshStandardMaterial color="#b91c1c" metalness={0.8} roughness={0.2} />
      </mesh>
      
      {/* Windshield/Cabin */}
      <mesh position={[0, 0.55, 0.2]} castShadow>
        <boxGeometry args={[1.5, 0.35, 1.6]} />
        <meshStandardMaterial color="#1f2937" metalness={0.1} roughness={0.9} transparent opacity={0.3} />
      </mesh>

      {/* Front Bumper */}
      <mesh position={[0, -0.15, 1.8]} castShadow>
        <boxGeometry args={[1.6, 0.2, 0.3]} />
        <meshStandardMaterial color="#374151" metalness={0.5} roughness={0.4} />
      </mesh>

      {/* Rear Bumper */}
      <mesh position={[0, -0.15, -1.8]} castShadow>
        <boxGeometry args={[1.6, 0.2, 0.3]} />
        <meshStandardMaterial color="#374151" metalness={0.5} roughness={0.4} />
      </mesh>

      {/* Side Mirrors */}
      <mesh position={[-0.9, 0.4, 0.5]} castShadow>
        <boxGeometry args={[0.1, 0.1, 0.2]} />
        <meshStandardMaterial color="#1f2937" metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh position={[0.9, 0.4, 0.5]} castShadow>
        <boxGeometry args={[0.1, 0.1, 0.2]} />
        <meshStandardMaterial color="#1f2937" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Wheels with Rims */}
      {[
        [-0.8, -0.35, 1.3],
        [0.8, -0.35, 1.3],
        [-0.8, -0.35, -1.3],
        [0.8, -0.35, -1.3]
      ].map((pos, index) => (
        <group key={index} position={pos as [number, number, number]}>
          {/* Tire */}
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.35, 0.35, 0.25, 12]} />
            <meshStandardMaterial color="#1a1a1a" roughness={0.9} />
          </mesh>
          {/* Rim */}
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.25, 0.25, 0.26, 8]} />
            <meshStandardMaterial color="#e5e7eb" metalness={0.9} roughness={0.1} />
          </mesh>
          {/* Center Cap */}
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.1, 0.27, 6]} />
            <meshStandardMaterial color="#dc2626" metalness={0.8} roughness={0.2} />
          </mesh>
        </group>
      ))}

      {/* Headlights */}
      <mesh position={[-0.5, 0.05, 1.75]} castShadow>
        <sphereGeometry args={[0.12, 12, 12]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.7} />
      </mesh>
      <mesh position={[0.5, 0.05, 1.75]} castShadow>
        <sphereGeometry args={[0.12, 12, 12]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.7} />
      </mesh>

      {/* Taillights */}
      <mesh position={[-0.5, 0.05, -1.75]} castShadow>
        <sphereGeometry args={[0.08, 8, 8]} />
        <meshStandardMaterial color="#ff0000" emissive="#ff0000" emissiveIntensity={0.6} />
      </mesh>
      <mesh position={[0.5, 0.05, -1.75]} castShadow>
        <sphereGeometry args={[0.08, 8, 8]} />
        <meshStandardMaterial color="#ff0000" emissive="#ff0000" emissiveIntensity={0.6} />
      </mesh>

      {/* License Plate */}
      <mesh position={[0, -0.05, 1.85]} castShadow>
        <boxGeometry args={[0.4, 0.1, 0.02]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>

      {/* Antenna */}
      <mesh position={[-0.3, 0.9, -0.5]} castShadow>
        <cylinderGeometry args={[0.01, 0.01, 0.3]} />
        <meshStandardMaterial color="#1f2937" />
      </mesh>
    </group>
  );
}

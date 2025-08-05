import { useRef, useMemo, useState } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import { useCarGame } from "../lib/stores/useCarGame";
import { TextureLoader } from "three";
import * as THREE from "three";

export default function CityEnvironment() {
  const roadRef = useRef<THREE.Mesh>(null);
  const { playerSpeed, gamePhase, currentLevel, playerPosition } = useCarGame();
  const [environmentSections, setEnvironmentSections] = useState<any[]>([]);
  
  // Load textures
  const asphaltTexture = useLoader(TextureLoader, "/textures/asphalt.png");
  const grassTexture = useLoader(TextureLoader, "/textures/grass.png");

  // Setup texture repeat
  asphaltTexture.wrapS = asphaltTexture.wrapT = THREE.RepeatWrapping;
  asphaltTexture.repeat.set(2, 20);
  grassTexture.wrapS = grassTexture.wrapT = THREE.RepeatWrapping;
  grassTexture.repeat.set(10, 10);

  const roadWidth = 10;
  const sectionLength = 500; // Each city section is 500 units long
  const kerbHeight = 0.2;
  const kerbWidth = 0.3;

  // Generate infinite city sections based on player position
  const generateCitySection = (startZ: number) => {
    const buildingData = [];
    const roadLineData = [];
    const streetLightData = [];
    const buildingSpacing = 15;
    const numBuildings = Math.floor(sectionLength / buildingSpacing);
    
    // Generate buildings for this section
    for (let i = 0; i < numBuildings; i++) {
      const height = Math.random() * 40 + 15; // Taller buildings
      const width = Math.random() * 10 + 6; // Wider buildings
      const depth = Math.random() * 10 + 6;
      const z = startZ + i * buildingSpacing;
      const xOffset = roadWidth / 2 + kerbWidth + 2 + Math.random() * 8 + width / 2;
      const color = new THREE.Color().setHSL(Math.random(), 0.6, 0.6);
      
      buildingData.push({
        left: { position: [-xOffset, height / 2, z], size: [width, height, depth], color },
        right: { position: [xOffset, height / 2, z], size: [width, height, depth], color }
      });
    }
    
    // Generate road lines for this section
    const lineLength = 4;
    const lineGap = 4;
    const numLines = Math.floor(sectionLength / (lineLength + lineGap));
    
    for (let i = 0; i < numLines; i++) {
      const z = startZ + i * (lineLength + lineGap);
      roadLineData.push({ position: [0, 0.005, z], size: [0.3, 0.01, lineLength] });
    }
    
    // Generate street lights for this section
    const lightSpacing = 25;
    const numLights = Math.floor(sectionLength / lightSpacing);
    
    for (let i = 0; i < numLights; i++) {
      const z = startZ + i * lightSpacing;
      streetLightData.push({ z });
    }
    
    return {
      startZ,
      endZ: startZ + sectionLength,
      buildings: buildingData,
      roadLines: roadLineData,
      streetLights: streetLightData,
      id: `section-${startZ}`
    };
  };

  // Manage infinite city sections
  const activeSections = useMemo(() => {
    const sections = [];
    const playerZ = playerPosition?.z || 0;
    const renderDistance = 2000; // How far ahead and behind we render
    
    // Calculate which sections we need
    const startSection = Math.floor((playerZ - renderDistance) / sectionLength) * sectionLength;
    const endSection = Math.floor((playerZ + renderDistance) / sectionLength) * sectionLength;
    
    for (let z = startSection; z <= endSection; z += sectionLength) {
      sections.push(generateCitySection(z));
    }
    
    return sections;
  }, [Math.floor((playerPosition?.z || 0) / 200)]); // Update sections every 200 units

  // Animate road lines moving
  useFrame((state, delta) => {
    if (gamePhase === 'playing' && roadRef.current) {
      // Move road texture
      asphaltTexture.offset.y -= playerSpeed * 0.1;
    }
  });

  // Get level colors
  const levelColors = [
    { sky: "#a0d7e6", fog: "#a0d7e6", ground: "#55aa55" },
    { sky: "#87ceeb", fog: "#87ceeb", ground: "#6b8e23" },
    { sky: "#4682b4", fog: "#4682b4", ground: "#556b2f" },
    { sky: "#1a1a2e", fog: "#1a1a2e", ground: "#0f3460" },
  ];
  const currentColors = levelColors[Math.min(currentLevel, levelColors.length - 1)];

  return (
    <>
      {/* Render infinite city sections */}
      {activeSections.map((section) => (
        <group key={section.id}>
          {/* Ground for this section */}
          <mesh position={[0, -0.05, section.startZ + sectionLength/2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[sectionLength * 2, sectionLength]} />
            <meshStandardMaterial 
              map={grassTexture} 
              color="#55aa55"
            />
          </mesh>

          {/* Road for this section */}
          <mesh position={[0, 0, section.startZ + sectionLength/2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[roadWidth, sectionLength]} />
            <meshStandardMaterial 
              map={asphaltTexture}
              color="#555555"
            />
          </mesh>

          {/* Road Lines for this section */}
          {section.roadLines.map((line: any, index: number) => (
            <mesh 
              key={`${section.id}-line-${index}`} 
              position={line.position as [number, number, number]} 
              rotation={[-Math.PI / 2, 0, 0]} 
              receiveShadow
            >
              <planeGeometry args={[line.size[0], line.size[2]]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
          ))}

          {/* Kerbs for this section */}
          <mesh position={[-(roadWidth / 2) - (kerbWidth / 2), kerbHeight / 2, section.startZ + sectionLength/2]} castShadow>
            <boxGeometry args={[kerbWidth, kerbHeight, sectionLength]} />
            <meshStandardMaterial color="#ff0000" />
          </mesh>
          <mesh position={[(roadWidth / 2) + (kerbWidth / 2), kerbHeight / 2, section.startZ + sectionLength/2]} castShadow>
            <boxGeometry args={[kerbWidth, kerbHeight, sectionLength]} />
            <meshStandardMaterial color="#ff0000" />
          </mesh>

          {/* Buildings for this section */}
          {section.buildings.map((building: any, index: number) => (
            <group key={`${section.id}-building-${index}`}>
              {/* Left building */}
              <mesh position={building.left.position as [number, number, number]} castShadow>
                <boxGeometry args={building.left.size as [number, number, number]} />
                <meshStandardMaterial 
                  color={building.left.color} 
                  roughness={0.8} 
                  metalness={0.1} 
                />
              </mesh>
              {/* Right building */}
              <mesh position={building.right.position as [number, number, number]} castShadow>
                <boxGeometry args={building.right.size as [number, number, number]} />
                <meshStandardMaterial 
                  color={building.right.color} 
                  roughness={0.8} 
                  metalness={0.1} 
                />
              </mesh>
            </group>
          ))}

          {/* Street Lights for this section */}
          {section.streetLights.map((light: any, index: number) => (
            <group key={`${section.id}-light-${index}`}>
              {/* Left side */}
              <mesh position={[-roadWidth / 2 - 2, 4, light.z]} castShadow>
                <cylinderGeometry args={[0.1, 0.1, 8]} />
                <meshStandardMaterial color="#666666" />
              </mesh>
              <mesh position={[-roadWidth / 2 - 2, 8.2, light.z]}>
                <sphereGeometry args={[0.3]} />
                <meshStandardMaterial 
                  color="#ffff99" 
                  emissive="#ffff99" 
                  emissiveIntensity={0.5} 
                />
              </mesh>
              
              {/* Right side */}
              <mesh position={[roadWidth / 2 + 2, 4, light.z]} castShadow>
                <cylinderGeometry args={[0.1, 0.1, 8]} />
                <meshStandardMaterial color="#666666" />
              </mesh>
              <mesh position={[roadWidth / 2 + 2, 8.2, light.z]}>
                <sphereGeometry args={[0.3]} />
                <meshStandardMaterial 
                  color="#ffff99" 
                  emissive="#ffff99" 
                  emissiveIntensity={0.5} 
                />
              </mesh>
            </group>
          ))}
        </group>
      ))}
    </>
  );
}

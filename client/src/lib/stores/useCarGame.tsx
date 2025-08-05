import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import { checkAABBCollision } from "../gameUtils";
import { useAudio } from "./useAudio";

export type GamePhase = "ready" | "playing" | "ended";

interface Level {
  scoreThreshold: number;
  maxSpeed: number;
  enemyCount: number;
  levelName: string;
  skyColor: string;
  fogColor: string;
  groundColor: string;
}

interface Position {
  x: number;
  y: number;
  z: number;
}

interface EnemyCar {
  position: Position;
  speed: number;
  color: string;
  id: number;
}

interface CollectiblePoint {
  position: Position;
  visible: boolean;
  id: number;
}

interface CarGameState {
  // Game state
  gamePhase: GamePhase;
  score: number;
  currentLevel: number;
  showLevelUp: boolean;
  
  // Player state
  playerPosition: Position;
  playerSpeed: number;
  
  // Game objects
  enemyCars: EnemyCar[];
  collectiblePoints: CollectiblePoint[];
  
  // Level configuration
  levels: Level[];
  
  // Actions
  initializeGame: () => void;
  startGame: () => void;
  restartGame: () => void;
  endGame: () => void;
  updateGame: (delta: number) => void;
  setPlayerPosition: (position: Position) => void;
  updatePlayerSpeed: (speed: number) => void;
  updateEnemyPosition: (index: number, position: Position) => void;
  collectPoint: (pointId: number) => void;
  checkCollisions: () => void;
  advanceLevel: () => void;
}

const levels: Level[] = [
  { scoreThreshold: 0, maxSpeed: 1.0, enemyCount: 4, levelName: "City Outskirts", skyColor: "#87ceeb", fogColor: "#b8dff0", groundColor: "#55aa55" },
  { scoreThreshold: 50, maxSpeed: 1.4, enemyCount: 6, levelName: "Downtown", skyColor: "#a0d7e6", fogColor: "#c0e7f2", groundColor: "#6b8e23" },
  { scoreThreshold: 120, maxSpeed: 1.8, enemyCount: 8, levelName: "Industrial Zone", skyColor: "#87ceeb", fogColor: "#b8dff0", groundColor: "#7a7a7a" },
  { scoreThreshold: 220, maxSpeed: 2.2, enemyCount: 10, levelName: "Metropolis", skyColor: "#a0d7e6", fogColor: "#c0e7f2", groundColor: "#556b2f" },
  { scoreThreshold: 350, maxSpeed: 2.6, enemyCount: 12, levelName: "Highway Express", skyColor: "#87ceeb", fogColor: "#b8dff0", groundColor: "#666666" },
  { scoreThreshold: 500, maxSpeed: 3.0, enemyCount: 14, levelName: "Speed Zone", skyColor: "#a0d7e6", fogColor: "#c0e7f2", groundColor: "#5a5a5a" },
  { scoreThreshold: 700, maxSpeed: 3.5, enemyCount: 16, levelName: "Racing Circuit", skyColor: "#87ceeb", fogColor: "#b8dff0", groundColor: "#606060" },
  { scoreThreshold: 950, maxSpeed: 4.0, enemyCount: 18, levelName: "Ultimate Drive", skyColor: "#a0d7e6", fogColor: "#c0e7f2", groundColor: "#555555" },
  { scoreThreshold: 1250, maxSpeed: 4.5, enemyCount: 20, levelName: "Death Race", skyColor: "#ff6b6b", fogColor: "#ff8e8e", groundColor: "#444444" },
  { scoreThreshold: 1600, maxSpeed: 5.0, enemyCount: 22, levelName: "Insane Mode", skyColor: "#ff4757", fogColor: "#ff6b81", groundColor: "#333333" },
];

const enemyColors = ["#0000ff", "#00ff00", "#ff00ff", "#00ffff", "#ffa500", "#800080", "#008080"];

const generateEnemyCars = (count: number, levelIndex: number = 0, playerZ: number = 0): EnemyCar[] => {
  const baseSpeed = levels[Math.min(levelIndex, levels.length - 1)].maxSpeed;
  return Array.from({ length: count }, (_, i) => ({
    position: {
      x: (Math.random() < 0.5 ? -1 : 1) * (1.5 + Math.random() * 1.5), // Closer to road center - more challenging
      y: 0.3,
      z: playerZ + Math.random() * 300 + 30 // Spawn closer to player - more challenging
    },
    speed: baseSpeed * (0.8 + Math.random() * 0.7), // Faster and more variable enemy speeds
    color: enemyColors[i % enemyColors.length],
    id: Date.now() + i // Unique IDs for endless generation
  }));
};

const generateCollectiblePoints = (count: number, playerZ: number = 0): CollectiblePoint[] => {
  return Array.from({ length: count }, (_, i) => ({
    position: {
      x: (Math.random() * 2 - 1) * 4,
      y: 0.3,
      z: playerZ + Math.random() * 600 + 50 // Spawn ahead of player in world space
    },
    visible: true,
    id: i
  }));
};

export const useCarGame = create<CarGameState>()(
  subscribeWithSelector((set, get) => ({
    // Initial state
    gamePhase: "ready",
    score: 0,
    currentLevel: 0,
    showLevelUp: false,
    
    playerPosition: { x: 0, y: 0.3, z: 0 },
    playerSpeed: 0,
    
    enemyCars: [],
    collectiblePoints: [],
    levels,
    
    initializeGame: () => {
      const startingPlayerZ = 0;
      set({
        gamePhase: "ready",
        score: 0,
        currentLevel: 0,
        showLevelUp: false,
        playerPosition: { x: 0, y: 0.3, z: startingPlayerZ },
        playerSpeed: 0,
        enemyCars: generateEnemyCars(levels[0].enemyCount, 0, startingPlayerZ),
        collectiblePoints: generateCollectiblePoints(15, startingPlayerZ)
      });
      
      // Auto-start the game
      setTimeout(() => {
        set({ gamePhase: "playing" });
      }, 1000);
    },
    
    startGame: () => set({ gamePhase: "playing" }),
    
    restartGame: () => {
      get().initializeGame();
    },
    
    endGame: () => set({ gamePhase: "ended" }),
    
    updateGame: (delta: number) => {
      const state = get();
      if (state.gamePhase !== "playing") return;
      
      // Add continuous score for driving (endless runner style)
      const speedBonus = Math.floor(state.playerSpeed * 100); // More speed = more points
      const newScore = state.score + (speedBonus > 0 ? 1 : 0); // 1 point per frame when moving
      
      // Check for level progression (endless levels)
      let newLevel = state.currentLevel;
      let shouldAdvance = false;
      
      // Find the highest level threshold that the score has passed
      for (let i = levels.length - 1; i >= 0; i--) {
        if (newScore >= levels[i].scoreThreshold && i > state.currentLevel) {
          newLevel = i;
          shouldAdvance = true;
          break;
        }
      }
      
      // Beyond defined levels, create infinite progression with increasing difficulty
      if (newScore >= levels[levels.length - 1].scoreThreshold) {
        const extraLevels = Math.floor((newScore - levels[levels.length - 1].scoreThreshold) / 200); // Faster progression!
        if (extraLevels > newLevel - (levels.length - 1)) {
          newLevel = levels.length - 1 + extraLevels;
          shouldAdvance = true;
        }
      }
      
      // Update enemy cars - they stay stationary in world space while player moves through
      const playerZ = state.playerPosition.z;
      const updatedEnemies = state.enemyCars.map(enemy => {
        // Enemy cars have their own movement but slower than player
        let newZ = enemy.position.z + enemy.speed * 0.3; // Slow enemy forward movement
        let newX = enemy.position.x;
        
        // Reset enemy if it gets too far behind the player
        if (newZ < playerZ - 200) {
          newZ = playerZ + Math.random() * 300 + 100; // Spawn ahead of player
          newX = (Math.random() < 0.5 ? -1 : 1) * (2 + Math.random() * 2);
          // Update enemy speed based on current level
          const currentLevelSpeed = newLevel < levels.length ? 
            levels[newLevel].maxSpeed : 
            levels[levels.length - 1].maxSpeed + (newLevel - levels.length + 1) * 0.2;
          return {
            ...enemy,
            position: { ...enemy.position, z: newZ, x: newX },
            speed: currentLevelSpeed * (0.7 + Math.random() * 0.6)
          };
        }
        
        return {
          ...enemy,
          position: { ...enemy.position, z: newZ, x: newX }
        };
      });
      
      // Update collectible points - they stay in world space
      const updatedPoints = state.collectiblePoints.map(point => {
        if (!point.visible) return point;
        
        // Reset point if it gets too far behind the player
        if (point.position.z < playerZ - 150) {
          return {
            ...point,
            position: { 
              x: (Math.random() * 2 - 1) * 4, 
              y: 0.3, 
              z: playerZ + Math.random() * 500 + 50 // Spawn ahead of player
            },
            visible: true
          };
        }
        
        return point;
      });
      
      set({
        score: newScore,
        currentLevel: newLevel,
        showLevelUp: shouldAdvance,
        enemyCars: updatedEnemies,
        collectiblePoints: updatedPoints
      });
      
      // Handle level advancement
      if (shouldAdvance) {
        // Add more enemies for higher levels
        const enemyCount = newLevel < levels.length ? 
          levels[newLevel].enemyCount : 
          Math.min(30, levels[levels.length - 1].enemyCount + Math.floor((newLevel - levels.length + 1) * 1.5)); // More enemies for endless levels
          
        // Generate additional enemies if needed - more aggressive spawning
        if (state.enemyCars.length < enemyCount) {
          const additionalEnemies = generateEnemyCars(enemyCount - state.enemyCars.length, newLevel, playerZ);
          set({
            enemyCars: [...updatedEnemies, ...additionalEnemies]
          });
        }
        
        // For higher levels, occasionally spawn extra challenge enemies
        if (newLevel > 5 && Math.random() < 0.3) {
          const bonusEnemies = generateEnemyCars(2, newLevel, playerZ + 100);
          set({
            enemyCars: [...get().enemyCars, ...bonusEnemies]
          });
        }
        
        // Hide level up notification after 2 seconds
        setTimeout(() => {
          set({ showLevelUp: false });
        }, 2000);
      }
    },
    
    setPlayerPosition: (position: Position) => set({ playerPosition: position }),
    
    updatePlayerSpeed: (speed: number) => set({ playerSpeed: speed }),
    
    updateEnemyPosition: (index: number, position: Position) => {
      const state = get();
      const updatedEnemies = [...state.enemyCars];
      if (updatedEnemies[index]) {
        updatedEnemies[index] = { ...updatedEnemies[index], position };
        set({ enemyCars: updatedEnemies });
      }
    },
    
    collectPoint: (pointId: number) => {
      const state = get();
      const updatedPoints = state.collectiblePoints.map(point =>
        point.id === pointId ? { ...point, visible: false } : point
      );
      
      const newScore = state.score + 10;
      
      // Check for level advancement
      const nextLevel = levels[state.currentLevel + 1];
      let shouldAdvance = false;
      let newLevel = state.currentLevel;
      
      if (nextLevel && newScore >= nextLevel.scoreThreshold) {
        shouldAdvance = true;
        newLevel = state.currentLevel + 1;
      }
      
      set({
        collectiblePoints: updatedPoints,
        score: newScore,
        currentLevel: newLevel,
        showLevelUp: shouldAdvance
      });
      
      if (shouldAdvance) {
        // Generate new enemies for the new level
        const newEnemyCount = newLevel < levels.length ? levels[newLevel].enemyCount : Math.min(15, levels[levels.length - 1].enemyCount + 2);
        const { playerPosition } = get();
        set({
          enemyCars: generateEnemyCars(newEnemyCount, newLevel, playerPosition.z)
        });
        
        // Hide level up notification after 2 seconds
        setTimeout(() => {
          set({ showLevelUp: false });
        }, 2000);
      }
      
      // Play success sound
      const { playSuccess } = useAudio.getState();
      playSuccess();
    },
    
    checkCollisions: () => {
      const state = get();
      const playerBox = {
        min: {
          x: state.playerPosition.x - 0.8,
          y: state.playerPosition.y - 0.3,
          z: state.playerPosition.z - 1.6
        },
        max: {
          x: state.playerPosition.x + 0.8,
          y: state.playerPosition.y + 0.3,
          z: state.playerPosition.z + 1.6
        }
      };
      
      // Check collision with collectible points
      state.collectiblePoints.forEach(point => {
        if (point.visible) {
          const pointBox = {
            min: {
              x: point.position.x - 0.3,
              y: point.position.y - 0.3,
              z: point.position.z - 0.3
            },
            max: {
              x: point.position.x + 0.3,
              y: point.position.y + 0.3,
              z: point.position.z + 0.3
            }
          };
          
          if (checkAABBCollision(playerBox, pointBox)) {
            get().collectPoint(point.id);
          }
        }
      });
      
      // Check collision with enemy cars
      state.enemyCars.forEach(enemy => {
        const enemyBox = {
          min: {
            x: enemy.position.x - 0.8,
            y: enemy.position.y - 0.3,
            z: enemy.position.z - 1.6
          },
          max: {
            x: enemy.position.x + 0.8,
            y: enemy.position.y + 0.3,
            z: enemy.position.z + 1.6
          }
        };
        
        if (checkAABBCollision(playerBox, enemyBox)) {
          get().endGame();
          
          // Play hit sound
          const { playHit } = useAudio.getState();
          playHit();
        }
      });
    },
    
    advanceLevel: () => {
      const state = get();
      if (state.currentLevel >= levels.length - 1) return;
      
      const newLevel = state.currentLevel + 1;
      set({
        currentLevel: newLevel,
        showLevelUp: true,
        enemyCars: generateEnemyCars(levels[newLevel].enemyCount)
      });
      
      setTimeout(() => {
        set({ showLevelUp: false });
      }, 2000);
    }
  }))
);

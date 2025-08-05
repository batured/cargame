import { useCarGame } from "../lib/stores/useCarGame";
import { useAudio } from "../lib/stores/useAudio";

export default function GameUI() {
  const { 
    score, 
    currentLevel, 
    gamePhase, 
    restartGame, 
    showLevelUp,
    levels,
    playerSpeed 
  } = useCarGame();
  
  const { toggleMute, isMuted } = useAudio();

  const getCurrentLevelName = () => {
    if (currentLevel < levels.length) {
      return levels[currentLevel].levelName;
    } else {
      // For endless levels beyond defined ones
      const extraLevel = currentLevel - levels.length + 1;
      return `Hyperspace Level ${extraLevel}`;
    }
  };
  
  const currentLevelName = getCurrentLevelName();

  return (
    <>
      {/* Game HUD */}
      <div style={{
        position: 'absolute',
        top: '10px',
        left: '10px',
        color: 'white',
        textShadow: '2px 2px 4px black',
        zIndex: 50,
        fontSize: '1.5em',
        fontFamily: 'Inter, sans-serif'
      }}>
        <div style={{ marginBottom: '5px' }}>Score: {score}</div>
        <div style={{ fontWeight: 'bold' }}>Level: {currentLevel + 1}</div>
        <div style={{ fontSize: '0.9em', marginBottom: '5px' }}>Speed: {Math.round(playerSpeed * 100)} km/h</div>
        <div style={{ fontSize: '0.8em' }}>{currentLevelName}</div>
      </div>

      {/* Sound Toggle */}
      <button
        onClick={toggleMute}
        style={{
          position: 'absolute',
          top: '10px',
          right: '10px',
          padding: '10px',
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          color: 'white',
          border: '2px solid white',
          borderRadius: '5px',
          cursor: 'pointer',
          zIndex: 50
        }}
      >
        {isMuted ? '🔇' : '🔊'}
      </button>

      {/* Level Up Notification */}
      {showLevelUp && (
        <div style={{
          position: 'absolute',
          top: '20%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          color: '#ffd700',
          fontFamily: 'Courier New, Courier, monospace',
          fontSize: '3.5em',
          fontWeight: 'bold',
          textShadow: '2px 2px 5px black, 0 0 10px #ff8c00',
          zIndex: 102,
          pointerEvents: 'none',
          animation: 'levelUpPulse 2s ease-in-out'
        }}>
          LEVEL UP!
        </div>
      )}

      {/* Game Over Screen */}
      {gamePhase === 'ended' && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          zIndex: 101,
          textAlign: 'center'
        }}>
          <div style={{
            color: '#ff1111',
            fontFamily: 'Courier New, Courier, monospace',
            fontSize: '4.5em',
            fontWeight: 'bold',
            textShadow: '3px 3px 6px black, 0 0 10px red, 0 0 20px red',
            marginBottom: '30px',
            pointerEvents: 'none',
            animation: 'glitch 1s infinite steps(2, jump-none)'
          }}>
            GAME OVER!
          </div>
          
          <button
            onClick={restartGame}
            style={{
              padding: '12px 25px',
              fontFamily: 'Courier New, Courier, monospace',
              fontSize: '1.8em',
              fontWeight: 'bold',
              color: '#00ff00',
              backgroundColor: '#222',
              border: '3px solid #00ff00',
              cursor: 'pointer',
              textTransform: 'uppercase',
              boxShadow: '0 0 10px #00ff00, inset 0 0 5px #00ff00',
              transition: 'all 0.2s ease'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.backgroundColor = '#00ff00';
              e.currentTarget.style.color = '#111';
              e.currentTarget.style.boxShadow = '0 0 15px #00ff00, inset 0 0 10px #ffffff';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundColor = '#222';
              e.currentTarget.style.color = '#00ff00';
              e.currentTarget.style.boxShadow = '0 0 10px #00ff00, inset 0 0 5px #00ff00';
            }}
          >
            Try Again
          </button>
        </div>
      )}

      <style>{`
        @keyframes levelUpPulse {
          0% { opacity: 0; transform: translate(-50%, -50%) scale(0.8); }
          50% { opacity: 1; transform: translate(-50%, -50%) scale(1.1); }
          100% { opacity: 0; transform: translate(-50%, -50%) scale(1); }
        }
        
        @keyframes glitch {
          0% { text-shadow: 3px 3px 6px black, 0 0 10px red, 0 0 20px red; opacity: 1; }
          10% { text-shadow: -3px -3px 6px blue, 0 0 10px blue, 0 0 20px blue; opacity: 0.8; transform: translate(-50%, -50%) translate(-3px, 2px) skewX(-5deg); }
          20% { text-shadow: 3px 3px 6px green, 0 0 10px green, 0 0 20px green; opacity: 1; transform: translate(-50%, -50%) translate(2px, -3px) skewX(5deg); }
          30% { text-shadow: 3px 3px 6px black, 0 0 10px red, 0 0 20px red; opacity: 0.9; transform: translate(-50%, -50%) translate(0, 0) skewX(0); }
          100% { text-shadow: 3px 3px 6px black, 0 0 10px red, 0 0 20px red; opacity: 1; }
        }
      `}</style>
    </>
  );
}

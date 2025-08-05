import { useEffect, useState } from "react";
import { useKeyboardControls } from "@react-three/drei";
import { useCarGame } from "../lib/stores/useCarGame";

export default function MobileControls() {
  const [isMobile, setIsMobile] = useState(false);
  const { gamePhase } = useCarGame();
  const [, getKeys] = useKeyboardControls();
  
  // Function to simulate key presses for mobile controls
  const setControlState = (control: string, pressed: boolean) => {
    // Since we can't directly set keys in the current setup, we'll use a different approach
    const event = new CustomEvent(pressed ? 'keydown' : 'keyup', {
      detail: { code: control }
    });
    document.dispatchEvent(event);
  };

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(/Mobi|Android/i.test(navigator.userAgent) || window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  if (!isMobile || gamePhase !== 'playing') return null;

  const controlButtonStyle = {
    position: 'absolute' as const,
    width: '70px',
    height: '70px',
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    border: '2px solid rgba(0, 0, 0, 0.5)',
    borderRadius: '50%',
    zIndex: 60,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    fontSize: '2em',
    color: 'rgba(0, 0, 0, 0.7)',
    cursor: 'pointer',
    userSelect: 'none' as const,
    WebkitUserSelect: 'none' as const,
    WebkitTapHighlightColor: 'transparent',
    touchAction: 'none'
  };

  const handleTouchStart = (control: string) => {
    setControlState(control, true);
  };

  const handleTouchEnd = (control: string) => {
    setControlState(control, false);
  };

  return (
    <>
      {/* Steering Controls */}
      <div
        style={{ ...controlButtonStyle, left: '20px', bottom: '120px' }}
        onTouchStart={(e) => { e.preventDefault(); handleTouchStart('leftward'); }}
        onTouchEnd={(e) => { e.preventDefault(); handleTouchEnd('leftward'); }}
        onTouchCancel={(e) => { e.preventDefault(); handleTouchEnd('leftward'); }}
      >
        ◀
      </div>
      
      <div
        style={{ ...controlButtonStyle, right: '20px', bottom: '120px' }}
        onTouchStart={(e) => { e.preventDefault(); handleTouchStart('rightward'); }}
        onTouchEnd={(e) => { e.preventDefault(); handleTouchEnd('rightward'); }}
        onTouchCancel={(e) => { e.preventDefault(); handleTouchEnd('rightward'); }}
      >
        ▶
      </div>

      {/* Acceleration/Brake Controls */}
      <div
        style={{ 
          ...controlButtonStyle, 
          right: '20px', 
          bottom: '20px', 
          width: '85px', 
          height: '85px', 
          fontSize: '2.5em', 
          backgroundColor: 'rgba(0, 255, 0, 0.3)' 
        }}
        onTouchStart={(e) => { e.preventDefault(); handleTouchStart('forward'); }}
        onTouchEnd={(e) => { e.preventDefault(); handleTouchEnd('forward'); }}
        onTouchCancel={(e) => { e.preventDefault(); handleTouchEnd('forward'); }}
      >
        ▲
      </div>
      
      <div
        style={{ 
          ...controlButtonStyle, 
          left: '20px', 
          bottom: '20px', 
          backgroundColor: 'rgba(255, 0, 0, 0.3)' 
        }}
        onTouchStart={(e) => { e.preventDefault(); handleTouchStart('backward'); }}
        onTouchEnd={(e) => { e.preventDefault(); handleTouchEnd('backward'); }}
        onTouchCancel={(e) => { e.preventDefault(); handleTouchEnd('backward'); }}
      >
        ▼
      </div>
    </>
  );
}

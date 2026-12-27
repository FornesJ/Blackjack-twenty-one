import React, { useState, ChangeEvent } from "react";
import StartMenu from "./components/StartMenu";
import './App.css';
import Game from "./page/game";

/**
 * Main App component
 * 
 * @returns StartMenu or Game component
 */
function App() {
  const [menu, setMenu] = useState(true);
  const [players, setPlayers] = useState<number>(2);
  
  /**
   * Set number of players in the game (min 2, max 8)
   * 
   * @param value: number of players
   */
  const handlePlayers = (value: number) => {
      if (!isNaN(value)) {
          if (value >= 2 && value <= 8) {
              setPlayers(value);
          }
      }
  }

  /**
   * Turn off start menu
   */
  const handleStart = () => {
    setMenu(false);
  }

  return (
    <div className="App">
      {menu ? <StartMenu handleStart={handleStart} handlePlayers={handlePlayers} /> : 
      <Game numPlayers={players} />}
    </div>
  );
}

export default App;

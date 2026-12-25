import { Players, PlayerStatus } from "../services/Player";
import styles from "./styles/components.module.css";

type gameMunuProps = {
    players: Players[];
    winner: number;
    newGame(): void;
}

export const GameMenu = ({players, winner, newGame}: gameMunuProps) => {

    const startMenu = () => {
        window.location.reload();
    }

    return (
        <div className={`${styles.menubackground} ${styles.flexcolumn} ${styles.menufont} ${styles.positionfull}`}>
            {winner > -1 ? 
                (<h1>{players[winner].isDealer ? "Dealer Won!" : "Player " + (winner + 1) + " Won!"}</h1>) : 
            <h1>No winners</h1>}
            <button onClick={newGame}>New Game</button>
            <button onClick={startMenu}>To Start Menu</button>
        </div>
    );
}
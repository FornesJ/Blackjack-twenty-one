import { Card, NumberCard, SpecialCard, AceCard } from "../services/Card";
import { Players, Dealer, PlayerStatus } from "../services/Player";
import { useEffect, useState } from "react";
import Board from "../components/Board";
import styles from "./styles/page.module.css";
import { Hand } from "../services/Hand";
import { GameMenu } from "../components/GameMenu";

type GameProps = {
    numPlayers: number;
}

export enum GameStatus {
    wait,
    start,
    active,
    stop
}

const suits: string[] = ['C', 'D', 'H', 'S'];
const special: string[] = ['J', 'Q', 'K'];

/**
 * Main Game page contains all game functions
 * 
 * @param numPlayers: number of players in game
 * @returns 
 */
export default function Game({numPlayers}: GameProps) {
    const [players, setPlayers] = useState<Players[]>([]);
    const [deck, setDeck] = useState<Card[]>([]);
    const [status, setStatus] = useState<GameStatus>(GameStatus.wait);
    const [winnerId, setWinnerId] = useState(-1);

    const fillDeck = (): Card[] => {
        const cards: Card[] = []; // initialize deck
        
        // fill deck with special cards
        suits.forEach(suit => {
            special.forEach(type => {
                let card = new SpecialCard(suit, type);
                cards.push(card);
            });
        });

        // fill deck with ace cards
        suits.forEach(suit => {
            let card = new AceCard(suit);
            cards.push(card);
        });

        // fill deck with number cards
        for (let i = 2; i <= 10; i++) {
            suits.forEach(suit => {
                let card = new NumberCard(suit, String(i), i);
                cards.push(card);
            });
        }

        return cards;
    }

    const shuffleDeck = (cards: Card[]): Card[] => {
        // loop through cards and shuffle possitions
        for (let i = cards.length - 1; i >= 0; i--) {
            let j = Math.floor(Math.random() * i + 1);

            let temp = cards[i];
            cards[i] = cards[j];
            cards[j] = temp;
        }

        return cards;
    }

    const newDeck = (): void => {
        let cards: Card[] = fillDeck();
        cards = shuffleDeck(cards);
        setDeck(cards);
    }

    const pickCard = (): Card | undefined => {
        let cards = deck;
        let card = cards.pop();
        setDeck(cards);
        return card;
    }




    const newPlayers = (): void => {
        const playersList: Players[] = []
        while (numPlayers > 1) {
            playersList.push(new Players());
            numPlayers --;
        }
        playersList.push(new Dealer());
        numPlayers--;
        setPlayers(playersList);
    }

    const updatePlayerCard = (playerIndex: number, card: Card): void => {
        setPlayers(prevPlayers => {
            const updated: Players[] = [...prevPlayers];
            const player: Players = updated[playerIndex]; // clone the player

            if (player.getCurrentHand().getSplit()) {
                player.getCurrentHand().setSplit();
            }

            // check if player can split
            player.hand().map((c: Card) => {
                if (card.type === c.type) {
                    const currHand: Hand = player.getCurrentHand();
                    if (!currHand.getSplit()) currHand.setSplit();
                }
            })

            // if card is an ace
            if (card.type === 'A' && player.getTotalValue() > 10) (card as AceCard).reduceValue();
            player.addCard(card); // immutably update cards
            player.setTotValue(player.getTotalValue() + card.value);

            // check if player has an ace that has not been reduced
            if (player.getTotalValue() > 21) {
                // update player total value
                player.hand().forEach(card => {
                    if (
                        card.type === 'A' && 
                        !(card as AceCard).reduced
                    ) {
                        (card as AceCard).reduceValue();
                        player.setTotValue(player.getTotalValue() - 10);
                    }
                });
            }


            updated[playerIndex] = player;
            return updated;
        });
    };

    const updatePlayerStatus = (playerIndex: number, status: PlayerStatus): void => {
        setPlayers(prevPlayers => {
            const updated: Players[] = [...prevPlayers];
            const player: Players = updated[playerIndex]; // clone the player
            player.setStatus(status);
            updated[playerIndex] = player;
            return updated;
        })
    }

    const splitPlayerHand = (playerIndex: number): void =>{
        setPlayers(prevPlayers => {
            const updated: Players[] = [...prevPlayers];
            const player: Players = updated[playerIndex]; // clone the player

            const splitCard = player.removeLastCard();

            if (splitCard?.type === 'A') {
                if ((splitCard as AceCard).reduced) {
                    (splitCard as AceCard).reduced = false;
                    (splitCard as AceCard).value = 11;
                }
            }

            if (splitCard) {
                player.getCurrentHand().setSplit();
                player.addHand()
                player.changeHand(player.currHand + 1);
                player.addCard(splitCard); // immutably update cards
                player.setTotValue(player.getTotalValue() + splitCard.value);
                updated[playerIndex] = player
            }

            return updated;
        })
    }

    const changePlayerHand = (handIndex: number, playerIndex: number): void => {
        if (handIndex < players[playerIndex].hands.length && handIndex > -1) {
            setPlayers(prevPlayers => {
                const updated: Players[] = [...prevPlayers];
                const player: Players = updated[playerIndex]; // clone the player
                player.changeHand(handIndex);
                updated[playerIndex] = player;
                return updated;
            })
        }
    }

    const revealDealerCard = () : void => {
        setPlayers(prevPlayers => {
            const updated: Players[] = [...prevPlayers];
            const player: Players = updated[players.length - 1]; // clone the player
            (player as Dealer).releaveHands();
            updated[players.length - 1] = player;
            return updated;
        })
    }




    /**
     * Start game, add players and fill deck
     */
    const startGame = (): void => {
        if (deck.length === 0) newDeck();
        if (players.length === 0) newPlayers();
        setStatus(GameStatus.start);
    }

    /**
     * Reset game
     */
    const newGame = (): void => {
        setPlayers([])
        setDeck([])
        setWinnerId(-1)
        setStatus(GameStatus.wait)
    }

    /**
     * Set game status
     * 
     * @param status game status to be set
     */
    const handleGameStatus = (status: GameStatus) => {
        setStatus(status);
    }

    /**
     * Get winner by the player holding the highest value
     * (That has not busted)
     */
    const getWinner = (): void => {
        let newWinner: Players;
        let points = 0;

        for (let i = 0; i < players.length; i++) {
            if (
                players[i].getTotalValue() >= points && 
                players[i].getStatus() !== PlayerStatus.busted
            ) {
                newWinner = players[i];
                points = newWinner.getTotalValue();
                setWinnerId(i);
            }
        }
    }




    useEffect(() => {
        if (deck.length > 0) {
            console.log("updated deck, number of cards:", deck.length);
        }

        if (players.length > 0) {
            console.log("updated player");
            
            const dealerIndex = players.length - 1
            let dealersTurn = true;

            players.forEach((player, index) => {
                // check if player has busted
                if (
                    player.getStatus() === PlayerStatus.activ && 
                    player.getTotalValue() > 21
                ) {
                    updatePlayerStatus(index, PlayerStatus.busted)
                } 
                
                // check if its the dealers turn
                if (
                    player.getStatus() === PlayerStatus.activ && 
                    index < dealerIndex
                ) {
                    dealersTurn = false;
                }
                
                // check if dealer is done
                if (
                    dealersTurn && 
                    players[dealerIndex].getStatus() !== PlayerStatus.activ
                ) {
                    handleGameStatus(GameStatus.stop);
                }
            })
            
            // check if its dealers turn and dealer has not yet revealed card
            if (
                dealersTurn && !(players[dealerIndex] as Dealer).revealed
            ) {
                revealDealerCard();
                getWinner();
            }
        }
    }, [deck, players]);

    return (
        <div className={styles.game}>
            <Board players={players} 
                cards={deck} 
                pickCard={pickCard} 
                updatePlayerCard={updatePlayerCard} 
                startGame={startGame} 
                updatePlayerStatus={updatePlayerStatus}
                gameStatus={status}
                handleStatus={handleGameStatus}
                splitPlayerHand={splitPlayerHand}
                changePlayerHand={changePlayerHand}
            />
            {status === GameStatus.stop ? 
            <GameMenu 
                players={players} 
                winner={winnerId} 
                newGame={newGame}
            /> : undefined}
        </div>
    );
}
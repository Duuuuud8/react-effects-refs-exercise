import { useState, useEffect, useRef } from 'react'
import axios from "axios";
import './App.css'


function App() {
  const [deckId, setDeckId] = useState(null);
  const [drawnCards, setDrawnCards] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [deckEmpty, setDeckEmpty] = useState(false);
  const [isShuffling, setIsShuffling] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);

  const intervalRef = useRef(null);


  useEffect(() => {
    async function getNewDeck() {
      const response = await axios.get("https://deckofcardsapi.com/api/deck/new/shuffle/");

        console.log("Full Response:", response.data);

      setDeckId(response.data.deck_id);
    }

    getNewDeck();
  }, []);


  async function drawCard() {
    if(!deckId) return;

    try{
      const response = await axios.get(`https://deckofcardsapi.com/api/deck/${deckId}/draw/?count=1`);
      
        console.log("Card Picked:", response.data);
    
      if (
        response.data.success === false ||
        (response.data.remaining === 0 && 
         response.data.cards.length === 0)
        ) {
        setErrorMessage ("Error: no cards remaining!");
        setDeckEmpty(true);
        setIsDrawing(false);
        return;
      }

      const newCard = response.data.cards[0];
    
      if(!newCard) {
        setErrorMessage("Error: no cards remaining!");
        setDeckEmpty(true);
        setIsDrawing(false);
        return;
      }

      setDrawnCards((oldHand) => [...oldHand, newCard]);
      setErrorMessage("");
    } catch(error) {
      setErrorMessage("Error: no cards remaining!");
      setDeckEmpty(true);
      setIsDrawing(false);
    }
  }
  console.log("drawn cards state:", drawnCards);

  async function shuffleDeck() {
    if(!deckId) return;

    try{
      setIsShuffling(true);
      setIsDrawing(false);
      clearInterval(intervalRef.current);

      const response = await axios.get(`https://deckofcardsapi.com/api/deck/${deckId}/shuffle/`);
      console.log("Shuffled Deck:", response.data);

      setDrawnCards([]);
      setErrorMessage("");
      setDeckEmpty(false);
    } catch(error) {
      console.log("Shuffle Error:", error);
    } finally {
      setIsShuffling(false);
    }
  }


  function toggleDrawing() {
    setIsDrawing((oldValue) => !oldValue);
  }

  useEffect(() => {
    if(isDrawing) {
      intervalRef.current = setInterval(() => {
        drawCard();
      }, 1000);
    }

    return() => {
      clearInterval(intervalRef.current);
    };
  }, [isDrawing]);


  return (
    <div>
      <h1>♠️♥️Card Game♦️♣️</h1>

      <p>Deck ID: {deckId}</p>

      <button className="draw-card-button" 
              onClick={toggleDrawing}
              disabled={!deckId || deckEmpty || isShuffling}>

              {isDrawing ? "Stop Drawing" : "Start Drawing"}
      </button>

      <button className="shuffle-button"
              onClick={shuffleDeck}
              disabled={!deckId || isShuffling}>
                {isShuffling ? "Shuffling..." : "Shuffle Deck"}
      </button>

      {errorMessage && <p>{errorMessage}</p>}

        <div>
          {drawnCards.map((card) =>
            <img  
              key={card.code}
              src={card.image}
              alt={card.value}
             />
          )}
        </div>

    </div>
  );
}

export default App

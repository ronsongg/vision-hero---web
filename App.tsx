import React, { useState } from "react";
import { Screen, Game, INITIAL_GAMES } from "./types";
import HomeScreen from "./components/HomeScreen";
import LoadingScreen from "./components/LoadingScreen";
import GameScreen from "./components/GameScreen";
import DashboardScreen from "./components/DashboardScreen";

function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>(Screen.HOME);
  const [games, setGames] = useState<Game[]>(INITIAL_GAMES);
  const [activeGameId, setActiveGameId] = useState<string>(INITIAL_GAMES[0].id);

  const activeGame = games.find((g) => g.id === activeGameId) || games[0];

  const handleAddGame = (newGame: Game) => {
    setGames([...games, newGame]);
  };

  const handleUpdateGame = (updatedGame: Game) => {
    setGames(games.map((g) => (g.id === updatedGame.id ? updatedGame : g)));
  };

  const handleDeleteGame = (gameId: string) => {
    if (games.length <= 1) {
      alert("至少需要保留一个训练项目");
      return;
    }
    const newGames = games.filter((g) => g.id !== gameId);
    setGames(newGames);
    // If the active game was deleted, reset to the first available game
    if (activeGameId === gameId) {
      setActiveGameId(newGames[0].id);
    }
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case Screen.HOME:
        return (
          <HomeScreen
            games={games}
            onStart={(gameId) => {
              setActiveGameId(gameId);
              setCurrentScreen(Screen.LOADING);
            }}
            onDashboard={() => setCurrentScreen(Screen.DASHBOARD)}
          />
        );
      case Screen.LOADING:
        return (
          <LoadingScreen
            onComplete={() => setCurrentScreen(Screen.GAME)}
          />
        );
      case Screen.GAME:
        return (
          <GameScreen
            game={activeGame}
            onPause={() => {
              alert("游戏暂停");
            }}
            onExit={() => {
              if (window.confirm("确定要退出游戏吗？")) {
                setCurrentScreen(Screen.HOME);
              }
            }}
            onFinish={() => setCurrentScreen(Screen.DASHBOARD)}
          />
        );
      case Screen.DASHBOARD:
        return (
          <DashboardScreen
            games={games}
            onAddGame={handleAddGame}
            onUpdateGame={handleUpdateGame}
            onDeleteGame={handleDeleteGame}
            onBack={() => setCurrentScreen(Screen.HOME)}
          />
        );
      default:
        return <div>Error: Unknown Screen</div>;
    }
  };

  return <>{renderScreen()}</>;
}

export default App;
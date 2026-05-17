import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { themes } from "@/data/themes";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Eye, EyeOff, UserX, Users, Sparkles, RotateCcw } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Jogo do Impostor — Pass and Play" },
      {
        name: "description",
        content:
          "Jogo do Impostor para jogar com amigos passando o celular. Descubra quem é o impostor!",
      },
    ],
  }),
  component: Index,
});

type GameState = "setup" | "reveal" | "playing" | "results";

function Index() {
  const [gameState, setGameState] = useState<GameState>("setup");
  const [playersCount, setPlayersCount] = useState(4);
  const [impostersCount, setImpostersCount] = useState(1);
  const themeNames = Object.keys(themes);
  const [selectedTheme, setSelectedTheme] = useState(themeNames[0]);

  const [roles, setRoles] = useState<string[]>([]);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [isRoleRevealed, setIsRoleRevealed] = useState(false);
  const [secretWord, setSecretWord] = useState("");
  const [secretHint, setSecretHint] = useState("");
  const [starterIndex, setStarterIndex] = useState(0);

  const secureRandomInt = (max: number) => {
    if (typeof crypto !== "undefined" && crypto.getRandomValues) {
      const range = 2 ** 32;
      const limit = range - (range % max);
      const buf = new Uint32Array(1);
      let x: number;
      do {
        crypto.getRandomValues(buf);
        x = buf[0];
      } while (x >= limit);
      return x % max;
    }
    return Math.floor(Math.random() * max);
  };

  const startGame = () => {
    if (impostersCount >= playersCount) {
      alert("O número de impostores deve ser menor que o número de jogadores!");
      return;
    }
    const words = themes[selectedTheme];
    const picked = words[secureRandomInt(words.length)];
    setSecretWord(picked.word);
    setSecretHint(picked.hint);

    const newRoles: string[] = Array(playersCount).fill(picked.word);
    for (let i = 0; i < impostersCount; i++) newRoles[i] = "IMPOSTOR";
    // Fisher-Yates shuffle com RNG criptográfico
    for (let i = newRoles.length - 1; i > 0; i--) {
      const j = secureRandomInt(i + 1);
      [newRoles[i], newRoles[j]] = [newRoles[j], newRoles[i]];
    }

    setStarterIndex(secureRandomInt(playersCount));
    setRoles(newRoles);
    setCurrentPlayerIndex(0);
    setIsRoleRevealed(false);
    setGameState("reveal");
  };

  const handleNextPlayer = () => {
    setIsRoleRevealed(false);
    if (currentPlayerIndex + 1 < playersCount) {
      setCurrentPlayerIndex(currentPlayerIndex + 1);
    } else {
      setGameState("playing");
    }
  };

  const resetGame = () => {
    setGameState("setup");
    setSecretWord("");
    setRoles([]);
    setCurrentPlayerIndex(0);
    setIsRoleRevealed(false);
  };

  const currentRole = roles[currentPlayerIndex];
  const isImposter = currentRole === "IMPOSTOR";

  return (
    <div
      className="min-h-screen flex justify-center px-4 py-8"
      style={{ background: "var(--gradient-bg)" }}
    >
      <div className="w-full max-w-xl flex flex-col items-center">
        <header className="mb-8 text-center">
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight">
            <span className="text-primary">🕵️ Jogo do</span>{" "}
            <span className="text-foreground">Impostor</span>
          </h1>
          <p className="text-muted-foreground mt-2 text-sm">
            Pass and play — descubra quem é o impostor
          </p>
        </header>

        <main className="w-full">
          {gameState === "setup" && (
            <Card
              className="p-6 sm:p-8 space-y-6 border-border"
              style={{ boxShadow: "var(--shadow-card)" }}
            >
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Sparkles className="text-primary" /> Configuração
              </h2>

              <div className="space-y-2">
                <Label>Tema da rodada</Label>
                <Select value={selectedTheme} onValueChange={setSelectedTheme}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {themeNames.map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <Label className="flex items-center gap-2">
                  <Users size={16} /> Jogadores: <span className="text-primary font-bold">{playersCount}</span>
                </Label>
                <Slider
                  min={3}
                  max={15}
                  step={1}
                  value={[playersCount]}
                  onValueChange={(v) => setPlayersCount(v[0])}
                />
              </div>

              <div className="space-y-3">
                <Label className="flex items-center gap-2">
                  <UserX size={16} /> Impostores:{" "}
                  <span className="text-accent font-bold">{impostersCount}</span>
                </Label>
                <Slider
                  min={1}
                  max={Math.max(1, Math.floor(playersCount / 2))}
                  step={1}
                  value={[impostersCount]}
                  onValueChange={(v) => setImpostersCount(v[0])}
                />
              </div>

              <Button
                onClick={startGame}
                size="lg"
                className="w-full text-lg font-bold h-14"
                style={{ boxShadow: "var(--shadow-glow)" }}
              >
                Iniciar Jogo
              </Button>
            </Card>
          )}

          {gameState === "reveal" && (
            <Card
              className="p-6 sm:p-8 space-y-6 text-center border-border"
              style={{ boxShadow: "var(--shadow-card)" }}
            >
              <div className="text-sm text-muted-foreground">
                Jogador {currentPlayerIndex + 1} de {playersCount}
              </div>
              <h2 className="text-3xl font-bold">
                Vez do Jogador {currentPlayerIndex + 1}
              </h2>

              {!isRoleRevealed ? (
                <div className="space-y-6 py-4">
                  <EyeOff className="mx-auto text-muted-foreground" size={64} />
                  <p className="text-muted-foreground">
                    Passe o dispositivo para o{" "}
                    <strong className="text-foreground">
                      Jogador {currentPlayerIndex + 1}
                    </strong>
                    .<br />
                    Garanta que ninguém está vendo a tela.
                  </p>
                  <Button
                    onClick={() => setIsRoleRevealed(true)}
                    size="lg"
                    className="w-full h-14 text-lg"
                  >
                    <Eye className="mr-2" /> Revelar minha palavra
                  </Button>
                </div>
              ) : (
                <div className="space-y-6 py-4">
                  <p className="text-muted-foreground uppercase tracking-widest text-sm">
                    Seu papel é
                  </p>
                  <div
                    className="rounded-xl p-8 font-black text-4xl sm:text-5xl"
                    style={{
                      backgroundColor: isImposter
                        ? "color-mix(in oklab, var(--imposter) 20%, transparent)"
                        : "color-mix(in oklab, var(--crew) 20%, transparent)",
                      color: isImposter ? "var(--imposter)" : "var(--crew)",
                      border: `2px solid ${isImposter ? "var(--imposter)" : "var(--crew)"}`,
                    }}
                  >
                    {isImposter ? "IMPOSTOR 😳" : currentRole}
                  </div>
                  {isImposter && (
                    <p className="text-sm text-muted-foreground">
                      Sua dica:{" "}
                      <strong className="text-foreground">{secretHint}</strong>
                      <br />
                      Use a dica para blefar e descobrir a palavra!
                    </p>
                  )}
                  <Button
                    onClick={handleNextPlayer}
                    size="lg"
                    variant="secondary"
                    className="w-full h-14 text-lg"
                  >
                    {currentPlayerIndex + 1 === playersCount
                      ? "Começar a Discussão →"
                      : "Esconder e passar o celular"}
                  </Button>
                </div>
              )}
            </Card>
          )}

          {gameState === "playing" && (
            <Card
              className="p-6 sm:p-8 space-y-6 text-center border-border"
              style={{ boxShadow: "var(--shadow-card)" }}
            >
              <h2 className="text-3xl font-bold">⏱️ O Jogo Começou!</h2>
              <div className="text-lg">
                Tema da rodada:{" "}
                <strong className="text-primary">{selectedTheme}</strong>
              </div>
              <div
                className="rounded-xl p-5 font-bold text-xl"
                style={{
                  backgroundColor:
                    "color-mix(in oklab, var(--primary) 15%, transparent)",
                  color: "var(--primary)",
                  border: "2px solid var(--primary)",
                }}
              >
                🎤 Começa: Jogador {starterIndex + 1}
              </div>
              <div className="text-left space-y-3 bg-muted/40 p-5 rounded-lg">
                <p>
                  💬 Façam perguntas uns aos outros relacionadas à palavra secreta.
                </p>
                <p>
                  🔍 <strong>Inocentes:</strong> descubram quem é o impostor.
                </p>
                <p>
                  🎭 <strong>Impostor:</strong> blefe e tente adivinhar a palavra
                  sem ser pego!
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Button
                  onClick={() => setGameState("results")}
                  variant="destructive"
                  size="lg"
                  className="h-14"
                >
                  Encerrar / Revelar
                </Button>
                <Button
                  onClick={resetGame}
                  variant="secondary"
                  size="lg"
                  className="h-14"
                >
                  <RotateCcw className="mr-2" size={18} /> Nova Partida
                </Button>
              </div>
            </Card>
          )}

          {gameState === "results" && (
            <Card
              className="p-6 sm:p-8 space-y-6 text-center border-border"
              style={{ boxShadow: "var(--shadow-card)" }}
            >
              <h2 className="text-3xl font-bold">🎭 Fim de Jogo!</h2>

              <div className="space-y-2">
                <p className="text-muted-foreground uppercase tracking-widest text-xs">
                  A palavra secreta era
                </p>
                <div
                  className="rounded-xl p-6 font-black text-3xl sm:text-4xl"
                  style={{
                    backgroundColor:
                      "color-mix(in oklab, var(--crew) 20%, transparent)",
                    color: "var(--crew)",
                    border: "2px solid var(--crew)",
                  }}
                >
                  {secretWord}
                </div>
                <p className="text-xs text-muted-foreground">
                  Tema: <strong className="text-foreground">{selectedTheme}</strong>
                </p>
              </div>

              <div className="space-y-3">
                <p className="text-muted-foreground uppercase tracking-widest text-xs">
                  {roles.filter((r) => r === "IMPOSTOR").length === 1
                    ? "O impostor era"
                    : "Os impostores eram"}
                </p>
                <div className="space-y-2">
                  {roles.map((role, idx) =>
                    role === "IMPOSTOR" ? (
                      <div
                        key={idx}
                        className="rounded-lg p-4 font-bold text-xl flex items-center justify-center gap-2"
                        style={{
                          backgroundColor:
                            "color-mix(in oklab, var(--imposter) 20%, transparent)",
                          color: "var(--imposter)",
                          border: "2px solid var(--imposter)",
                        }}
                      >
                        <UserX size={20} /> Jogador {idx + 1}
                      </div>
                    ) : null,
                  )}
                </div>
              </div>

              <Button
                onClick={resetGame}
                size="lg"
                className="w-full h-14 text-lg"
                style={{ boxShadow: "var(--shadow-glow)" }}
              >
                <RotateCcw className="mr-2" size={18} /> Nova Partida
              </Button>
            </Card>
          )}
        </main>

        <footer className="mt-8 text-xs text-muted-foreground text-center">
          Jogue com 3 a 15 amigos · Estilo Spyfall
        </footer>
      </div>
    </div>
  );
}

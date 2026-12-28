import { Redirect, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { AppState, Image, Pressable, Text, View } from 'react-native';
import { BigButton, PictureCard, ScreenContainer } from '../../src/components/ui';
import { playSound } from '../../src/components/ui/feedback';
import { TRACKS } from '../../src/config/tracks';
import { evaluate } from '../../src/engine/evaluator';
import { ChildHeader } from '../../src/features/child';
import { GameBoard } from '../../src/features/games/GameBoard';
import {
  GAME_LEVELS,
  GAMES,
  gameDeck,
  recordWin,
  wins,
  type Game,
} from '../../src/features/games/games';
import { services } from '../../src/services';
import { useChildStore } from '../../src/store/childStore';
import { useSettingsStore } from '../../src/store/settingsStore';
import { useTheme } from '../../src/theme';
import type { Child, ChildSettings } from '../../src/types';

function Round({
  game,
  level,
  child,
  settings,
  back,
}: {
  game: Game;
  level: number;
  child: Child;
  settings: ChildSettings;
  back: () => void;
}) {
  const { colors, font, spacing } = useTheme();
  const deck = gameDeck(game.id, level, child.track);
  const [score, setScore] = useState(0);
  const [misses, setMisses] = useState(0);
  const [found, setFound] = useState(false);
  const [assist, setAssist] = useState(settings.parentAssistMode);
  const [listening, setListening] = useState(false);
  const [message, setMessage] = useState(game.goal as string);
  const epoch = useRef(0);
  const busy = useRef(false);
  // Asking for the microphone briefly pauses the app on Android (even when it is already
  // allowed). That pause must not count as "the child left", or listening never starts.
  const askingMic = useRef(false);
  const awarded = useRef(-1);
  const word = deck[score];
  const searching = game.id === 'treasure' && !found;
  const stop = useCallback(() => {
    epoch.current++;
    busy.current = false;
    services.stt.stop();
    services.tts.stop();
    setListening(false);
  }, []);
  useFocusEffect(
    useCallback(() => {
      const subscription = AppState.addEventListener('change', (s) => {
        if (s !== 'active' && !askingMic.current) stop();
      });
      return () => {
        subscription.remove();
        stop();
      };
    }, [stop]),
  );
  function answer(correct: boolean) {
    if (!word || awarded.current === score) return;
    if (!correct) {
      setMisses((n) => n + 1);
      setMessage(
        game.id === 'swing'
          ? 'The monkey caught the rope. Try that word again!'
          : 'Listen to the word and try again.',
      );
      return;
    }
    awarded.current = score;
    playSound(score + 1 === deck.length ? 'cheer' : 'success');
    if (score + 1 === deck.length) recordWin(child.id, game.id, level);
    setScore(score + 1);
    setFound(false);
    setMessage(
      game.id === 'treasure'
        ? 'Treasure collected! Find the next picture.'
        : game.id === 'train'
          ? 'Wagon loaded! Say the next word.'
          : 'Nice swing! Say the next word.',
    );
  }
  async function listen() {
    if (busy.current || !word || searching) return;
    busy.current = true;
    const token = ++epoch.current;
    setListening(true);
    services.tts.stop();
    try {
      const available = await services.stt.isAvailable();
      if (token !== epoch.current) return;
      let allowed = false;
      if (available.onDevice || (settings.allowOnlineSpeech && available.online)) {
        askingMic.current = true;
        try {
          allowed = await services.stt.requestPermission();
        } finally {
          askingMic.current = false;
        }
      }
      if (!allowed) {
        if (token === epoch.current) {
          setAssist(true);
          setMessage('A grown-up can listen and choose the result.');
        }
        return;
      }
      if (token !== epoch.current) return;
      const heard = await services.stt.listen({ targetWord: word.word, timeoutMs: 6500 });
      if (token === epoch.current)
        answer(evaluate(word.word, heard.transcripts, TRACKS[child.track]).result === 'correct');
    } catch {
      if (token === epoch.current) {
        setAssist(true);
        setMessage('A grown-up can listen and choose the result.');
      }
    } finally {
      if (token === epoch.current) {
        busy.current = false;
        setListening(false);
      }
    }
  }
  function hear() {
    if (word && settings.soundOn && !busy.current) {
      services.tts.stop();
      void services.tts.speak(word.word, { rate: settings.ttsRate });
    }
  }
  const body = { fontFamily: font.body, fontSize: font.size.md, color: colors.text };
  return (
    <View style={{ gap: spacing(3) }}>
      <GameBoard game={game} deck={deck} score={score} misses={misses} />
      {!word ? (
        <>
          <Text accessibilityRole="header" style={body}>
            🏆 {game.win}
          </Text>
          <Text style={body}>
            {score} words completed.{' '}
            {level < 4 ? 'The next level is open.' : 'All four levels complete!'}
          </Text>
          <BigButton label="Choose a level" accessibilityLabel="Choose a level" onPress={back} />
        </>
      ) : (
        <>
          <Text style={body}>
            Level {level} · Word {score + 1} of {deck.length}
          </Text>
          {searching ? (
            <>
              <Text accessibilityRole="header" style={body}>
                Find the {word.word}
              </Text>
              <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
                {(score % 2
                  ? [word, deck[(score + 1) % deck.length]]
                  : [deck[(score + 1) % deck.length], word]
                ).map((option) => (
                  <Pressable
                    key={option.id}
                    accessibilityRole="button"
                    accessibilityLabel={option.word}
                    onPress={() => {
                      if (option.id === word.id) {
                        setFound(true);
                        setMessage('You found it! Now say its name.');
                      } else setMessage('Look again. Find the ' + word.word + '.');
                    }}
                  >
                    <Image source={option.image} style={{ width: 95, height: 95 }} />
                  </Pressable>
                ))}
              </View>
            </>
          ) : (
            <View style={{ alignItems: 'center' }}>
              <PictureCard
                card={word}
                state={listening ? 'listening' : 'idle'}
                size="sm"
                onPress={hear}
              />
            </View>
          )}
          <Text accessibilityLiveRegion="polite" style={body}>
            {message}
          </Text>
          {settings.soundOn && (
            <BigButton
              label="Hear word"
              accessibilityLabel="Hear word"
              variant="soft"
              size="md"
              disabled={listening}
              onPress={hear}
            />
          )}
          {!searching &&
            (assist ? (
              <>
                <Text style={body}>Grown-up listens</Text>
                <BigButton
                  label="Said it"
                  accessibilityLabel="Grown-up confirms word"
                  onPress={() => answer(true)}
                />
                <BigButton
                  label="Try again"
                  accessibilityLabel="Try the word again"
                  variant="soft"
                  size="md"
                  onPress={() => answer(false)}
                />
              </>
            ) : (
              <BigButton
                label={listening ? 'Listening…' : 'Say the word'}
                accessibilityLabel="Say the word"
                disabled={listening}
                onPress={() => void listen()}
              />
            ))}
          <BigButton
            label="Leave round"
            accessibilityLabel="Leave round"
            variant="soft"
            size="md"
            onPress={back}
          />
        </>
      )}
    </View>
  );
}

function Arcade({ child, settings }: { child: Child; settings: ChildSettings }) {
  const { colors, font, spacing } = useTheme();
  const [game, setGame] = useState<Game | null>(null);
  const [level, setLevel] = useState<number | null>(null);
  const text = { color: colors.text, fontFamily: font.body, fontSize: font.size.md };
  return (
    <ScreenContainer scroll>
      <View style={{ gap: spacing(3) }}>
        <ChildHeader title={game?.name ?? 'Word games'} />
        {game && level ? (
          <Round
            key={game.id + level}
            game={game}
            level={level}
            child={child}
            settings={settings}
            back={() => setLevel(null)}
          />
        ) : game ? (
          <>
            <Text style={text}>{game.goal}</Text>
            {GAME_LEVELS.map((n) => {
              const cleared = wins(child.id, game.id);
              return (
                <BigButton
                  key={n}
                  label={
                    'Level ' + n + (n <= cleared ? ' · Won' : n > cleared + 1 ? ' · Locked' : '')
                  }
                  accessibilityLabel={'Level ' + n}
                  disabled={n > cleared + 1}
                  variant={n === cleared + 1 ? 'primary' : 'soft'}
                  onPress={() => setLevel(n)}
                />
              );
            })}
            <BigButton
              label="All games"
              accessibilityLabel="All games"
              variant="soft"
              size="md"
              onPress={() => setGame(null)}
            />
          </>
        ) : (
          GAMES.map((g) => (
            <View key={g.id} style={{ gap: spacing(1) }}>
              <BigButton
                label={g.name}
                icon={<Text style={{ fontSize: font.size.xl }}>{g.icon}</Text>}
                accessibilityLabel={g.name}
                onPress={() => setGame(g)}
              />
              <Text style={text}>{g.goal}</Text>
            </View>
          ))
        )}
      </View>
    </ScreenContainer>
  );
}
export default function Games() {
  const child = useChildStore((s) => s.activeChild);
  const settings = useSettingsStore((s) => s.settings);
  const loaded = useChildStore((s) => s.loaded);
  if (!loaded)
    return (
      <ScreenContainer>
        <View />
      </ScreenContainer>
    );
  if (!child) return <Redirect href="/(child)/home" />;
  if (!settings || child.id !== settings.childId)
    return (
      <ScreenContainer>
        <View />
      </ScreenContainer>
    );
  return <Arcade key={child.id} child={child} settings={settings} />;
}

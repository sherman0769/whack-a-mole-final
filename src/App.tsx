import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import { Bomb, Clock, Gamepad2, Pause, Play, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import moleNormalUrl from './assets/characters/mole-normal.svg';
import hitCryUrl from './assets/characters/shimin-mole/hit-cry.png';
import hitDizzyUrl from './assets/characters/shimin-mole/hit-dizzy.png';
import hitSquashUrl from './assets/characters/shimin-mole/hit-squash.png';
import hitStarsUrl from './assets/characters/shimin-mole/hit-stars.png';
import tauntCuteUrl from './assets/characters/shimin-mole/taunt-cute.png';
import tauntEyeRollUrl from './assets/characters/shimin-mole/taunt-eye-roll.png';
import tauntLaughUrl from './assets/characters/shimin-mole/taunt-laugh.png';
import tauntSmirkUrl from './assets/characters/shimin-mole/taunt-smirk.png';
import bombUrl from './assets/icons/bomb.svg';
import hammerUrl from './assets/icons/hammer.svg';
import logoUrl from './assets/icons/logo.svg';
import { difficultyConfigs, scoreRules } from './game/config';
import type { CharacterExpression, Difficulty, HitExpression, HoleState, MoleKind, TauntExpression } from './game/types';
import { readHighScore, writeHighScore } from './game/storage';

type GameStatus = 'ready' | 'playing' | 'paused' | 'finished';
type FeedbackTone = 'good' | 'gold' | 'time' | 'bad';

interface HitFeedback {
  holeId: number;
  label: string;
  tone: FeedbackTone;
  nonce: number;
}

const emptyHole = (id: number): HoleState => ({ id, active: false, kind: 'mole', bornAt: 0, ttl: 0, hit: false });
const randomOf = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)];

const tauntExpressions: TauntExpression[] = ['taunt-smirk', 'taunt-laugh', 'taunt-eye-roll', 'taunt-cute'];
const hitExpressions: HitExpression[] = ['hit-stars', 'hit-squash', 'hit-cry', 'hit-dizzy'];

const characterAssets: Record<CharacterExpression, string> = {
  'taunt-smirk': tauntSmirkUrl,
  'taunt-laugh': tauntLaughUrl,
  'taunt-eye-roll': tauntEyeRollUrl,
  'taunt-cute': tauntCuteUrl,
  'hit-stars': hitStarsUrl,
  'hit-squash': hitSquashUrl,
  'hit-cry': hitCryUrl,
  'hit-dizzy': hitDizzyUrl,
};

const targetLabels: Record<MoleKind, string> = {
  mole: '普通地鼠',
  gold: '金色地鼠',
  clock: '時間地鼠',
  bomb: '炸彈',
};

function chooseKind(difficulty: Difficulty): MoleKind {
  const config = difficultyConfigs[difficulty];
  const roll = Math.random();
  if (roll < config.bombChance) return 'bomb';
  if (roll < config.bombChance + config.goldChance) return 'gold';
  if (roll < config.bombChance + config.goldChance + config.clockChance) return 'clock';
  return 'mole';
}

function createBoard(difficulty: Difficulty): HoleState[] {
  return Array.from({ length: difficultyConfigs[difficulty].holes }, (_, index) => emptyHole(index));
}

function getTargetImage(hole: HoleState): string {
  if (hole.kind === 'bomb') return bombUrl;
  return hole.expression ? characterAssets[hole.expression] : moleNormalUrl;
}

function App() {
  const [difficulty, setDifficulty] = useState<Difficulty>('normal');
  const config = difficultyConfigs[difficulty];
  const [holes, setHoles] = useState<HoleState[]>(() => createBoard('normal'));
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(config.duration);
  const [status, setStatus] = useState<GameStatus>('ready');
  const [message, setMessage] = useState('準備好你的反應力，看到地鼠就敲下去！');
  const [highScore, setHighScore] = useState(() => readHighScore());
  const [feedback, setFeedback] = useState<HitFeedback | null>(null);
  const spawnTimer = useRef<number | null>(null);
  const secondTimer = useRef<number | null>(null);
  const expireTimer = useRef<number | null>(null);
  const timeLeftRef = useRef(timeLeft);
  const feedbackSerial = useRef(0);

  useEffect(() => {
    timeLeftRef.current = timeLeft;
  }, [timeLeft]);

  const clearTimers = useCallback(() => {
    if (spawnTimer.current) window.clearInterval(spawnTimer.current);
    if (secondTimer.current) window.clearInterval(secondTimer.current);
    if (expireTimer.current) window.clearInterval(expireTimer.current);
    spawnTimer.current = null;
    secondTimer.current = null;
    expireTimer.current = null;
  }, []);

  const resetBoard = useCallback((nextDifficulty = difficulty) => {
    clearTimers();
    const nextConfig = difficultyConfigs[nextDifficulty];
    setHoles(createBoard(nextDifficulty));
    setScore(0);
    setCombo(0);
    setTimeLeft(nextConfig.duration);
    setStatus('ready');
    setFeedback(null);
    setMessage('準備好你的反應力，看到地鼠就敲下去！');
  }, [clearTimers, difficulty]);

  const expireOldTargets = useCallback(() => {
    const now = performance.now();
    setHoles(current => current.map(hole => (
      hole.active && now - hole.bornAt > hole.ttl ? emptyHole(hole.id) : hole
    )));
  }, []);

  const spawn = useCallback(() => {
    setHoles(current => {
      const activeCount = current.filter(hole => hole.active && !hole.hit).length;
      if (activeCount >= config.maxActive) return current;

      const candidates = current.filter(hole => !hole.active);
      if (!candidates.length) return current;

      const target = randomOf(candidates);
      const progressiveBoost = Math.max(0.62, timeLeftRef.current / config.duration);
      const ttl = Math.round(config.visibleMs * progressiveBoost);
      const kind = chooseKind(difficulty);
      const expression = kind === 'bomb' ? undefined : randomOf(tauntExpressions);
      return current.map(hole => (
        hole.id === target.id ? { ...hole, active: true, kind, expression, bornAt: performance.now(), ttl, hit: false } : hole
      ));
    });
  }, [config.duration, config.maxActive, config.visibleMs, difficulty]);

  useEffect(() => {
    if (status !== 'playing') return;

    spawn();
    spawnTimer.current = window.setInterval(spawn, config.spawnEvery);
    expireTimer.current = window.setInterval(expireOldTargets, 120);
    secondTimer.current = window.setInterval(() => {
      setTimeLeft(value => Math.max(0, value - 1));
    }, 1000);

    return clearTimers;
  }, [clearTimers, config.spawnEvery, expireOldTargets, spawn, status]);

  useEffect(() => {
    if (timeLeft > 0 || status !== 'playing') return;

    clearTimers();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStatus('finished');
    writeHighScore(score);
    setHighScore(readHighScore());
    setHoles(current => current.map(hole => emptyHole(hole.id)));
    setFeedback(null);
    setMessage(score > highScore ? '新紀錄！這一局手感太猛了。' : '時間到！再來一局挑戰更高分。');
  }, [clearTimers, highScore, score, status, timeLeft]);

  const start = () => {
    if (status === 'finished') resetBoard();
    setStatus('playing');
    setMessage(status === 'paused' ? '繼續挑戰！節奏會越來越快。' : '遊戲開始！避開炸彈，金色地鼠分數更高。');
  };

  const pause = () => {
    setStatus('paused');
    clearTimers();
    setMessage('已暫停，調整呼吸後繼續敲。');
  };

  const changeDifficulty = (nextDifficulty: Difficulty) => {
    setDifficulty(nextDifficulty);
    resetBoard(nextDifficulty);
  };

  const hitHole = (hole: HoleState, event: MouseEvent<HTMLButtonElement>) => {
    if (status !== 'playing' || !hole.active || hole.hit) return;

    const reaction = Math.max(0, event.timeStamp - hole.bornAt);
    const speedBonus = Math.max(0, Math.round((hole.ttl - reaction) / 80));
    feedbackSerial.current += 1;
    const nonce = feedbackSerial.current;
    const hitExpression = randomOf(hitExpressions);

    if (hole.kind === 'bomb') {
      setScore(value => Math.max(0, value - scoreRules.bombPenalty));
      setCombo(0);
      setFeedback({ holeId: hole.id, label: `-${scoreRules.bombPenalty}`, tone: 'bad', nonce });
      setMessage('碰到炸彈！分數扣除，連擊中斷。');
      setHoles(current => current.map(currentHole => (
        currentHole.id === hole.id ? emptyHole(currentHole.id) : currentHole
      )));
    } else {
      const base = scoreRules[hole.kind];
      const nextCombo = combo + 1;
      const bonus = nextCombo % scoreRules.comboEvery === 0 ? scoreRules.comboBonus : 0;
      const gained = Math.round((base + speedBonus + bonus) * config.scoreMultiplier);
      const tone: FeedbackTone = hole.kind === 'gold' ? 'gold' : hole.kind === 'clock' ? 'time' : 'good';

      setScore(value => value + gained);
      setCombo(nextCombo);
      setFeedback({ holeId: hole.id, label: `+${gained}`, tone, nonce });

      if (hole.kind === 'clock') setTimeLeft(value => value + scoreRules.clockBonusSeconds);
      setMessage(hole.kind === 'gold' ? `金色地鼠！+${gained}` : hole.kind === 'clock' ? `時間地鼠！+${scoreRules.clockBonusSeconds} 秒` : `命中！+${gained}`);
      setHoles(current => current.map(currentHole => (
        currentHole.id === hole.id
          ? { ...currentHole, hit: true, expression: hitExpression, bornAt: performance.now(), ttl: 340 }
          : currentHole
      )));
    }
  };

  const accuracyLabel = useMemo(() => {
    if (score >= 900) return '傳奇鐵槌';
    if (score >= 600) return '反應高手';
    if (score >= 300) return '穩定玩家';
    return '暖身挑戰';
  }, [score]);

  const bestScore = Math.max(score, highScore);

  return (
    <main className="app-shell">
      <section className="hero-card" aria-labelledby="game-title">
        <div className="hero-copy">
          <p className="eyebrow"><Gamepad2 size={18} /> Li's Meet Game Lab</p>
          <h1 id="game-title">地鼠大作戰</h1>
          <p className="subtitle">限時、連擊、金色地鼠、炸彈陷阱與時間獎勵，做成可以直接部署的親子街機遊戲。</p>
        </div>
        <div className="hero-badge" aria-hidden="true">
          <img src={logoUrl} alt="" />
        </div>
        <div className="score-panel" aria-label={`最高分 ${highScore}`}>
          <span>最高分</span>
          <strong>{highScore}</strong>
        </div>
      </section>

      <section className="control-grid" aria-label="遊戲狀態" aria-live="polite">
        <div className="stat"><Clock /><span>時間</span><strong>{timeLeft}s</strong></div>
        <div className="stat"><Trophy /><span>分數</span><strong>{score}</strong></div>
        <div className="stat"><Sparkles /><span>連擊</span><strong>{combo}</strong></div>
        <div className="stat"><Bomb /><span>評級</span><strong>{accuracyLabel}</strong></div>
      </section>

      <section className="toolbar" aria-label="遊戲控制">
        <div>
          <div className="difficulty-tabs" aria-label="難度選擇">
            {(Object.keys(difficultyConfigs) as Difficulty[]).map(key => (
              <button
                key={key}
                className={difficulty === key ? 'active' : ''}
                onClick={() => changeDifficulty(key)}
                disabled={status === 'playing'}
                type="button"
              >
                {difficultyConfigs[key].label}
              </button>
            ))}
          </div>
          <p className="difficulty-note">{config.description}</p>
        </div>
        <div className="actions">
          {status === 'playing'
            ? <button onClick={pause} type="button"><Pause size={18} /> 暫停</button>
            : <button onClick={start} type="button"><Play size={18} /> {status === 'paused' ? '繼續' : '開始'}</button>}
          <button className="secondary" onClick={() => resetBoard()} type="button"><RotateCcw size={18} /> 重來</button>
        </div>
      </section>

      <section className="game-card" aria-label="打地鼠遊戲區">
        <div className="message-bar" aria-live="polite">
          <img src={hammerUrl} alt="" aria-hidden="true" />
          <span>{message}</span>
        </div>
        <div className={`board holes-${config.holes}`}>
          {holes.map(hole => (
            <button
              key={hole.id}
              className={`hole ${hole.active ? 'active' : ''} ${hole.hit ? 'hit' : ''} ${hole.kind}`}
              onClick={event => hitHole(hole, event)}
              aria-label={hole.active ? `洞口 ${hole.id + 1}，${targetLabels[hole.kind]}` : `洞口 ${hole.id + 1}`}
              type="button"
            >
              <span className="soil"></span>
              {hole.active && <img className="target-image" src={getTargetImage(hole)} alt="" draggable="false" onError={event => { event.currentTarget.src = moleNormalUrl; }} />}
              {feedback?.holeId === hole.id && (
                <span key={feedback.nonce} className={`hit-feedback ${feedback.tone}`}>{feedback.label}</span>
              )}
            </button>
          ))}
        </div>

        {status === 'finished' && (
          <div className="result-panel" role="dialog" aria-label="遊戲結算">
            <span className="result-kicker">挑戰結束</span>
            <strong>{score}</strong>
            <p>{score >= bestScore ? '目前最佳成績，下一局挑戰更快反應。' : `距離最高分還差 ${bestScore - score} 分。`}</p>
            <button onClick={start} type="button"><Play size={18} /> 再玩一次</button>
          </div>
        )}
      </section>

      <section className="rules-card">
        <h2>遊戲規則</h2>
        <p>敲中普通地鼠得分，金色地鼠高分，時鐘地鼠加秒；炸彈會扣分並中斷連擊。越接近結束，地鼠停留時間越短，高難度會同時出現更多目標。</p>
      </section>
    </main>
  );
}

export default App;

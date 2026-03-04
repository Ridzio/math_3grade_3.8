import React, { useState, useEffect } from 'react';
import { Check, X, AlertCircle, RotateCcw, Trophy } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Problem {
  id: number;
  expression: string;
  answer: number;
}

const PROBLEMS: Problem[] = [
  { id: 1, expression: '(50 – 40) ⦁ 3', answer: 30 },
  { id: 2, expression: '(46 + 14) : 10', answer: 6 },
  { id: 3, expression: '3 ⦁ 2 ⦁ 4', answer: 24 },
  { id: 4, expression: '2 ⦁ 4 ⦁ 10', answer: 80 },
  { id: 5, expression: '12 : 3 ⦁ 2', answer: 8 },
  { id: 6, expression: '(27 – 13) : 2', answer: 7 },
  { id: 7, expression: '30 : (56 – 46)', answer: 3 },
  { id: 8, expression: '50 : (34 – 24)', answer: 5 },
  { id: 9, expression: '6 : 2 ⦁ 5 – 15', answer: 0 },
];

interface ProblemState {
  userInput: string;
  attempts: number;
  isCorrect: boolean | null;
  isLocked: boolean;
}

export default function App() {
  const [states, setStates] = useState<Record<number, ProblemState>>(() => {
    const initial: Record<number, ProblemState> = {};
    PROBLEMS.forEach((p) => {
      initial[p.id] = {
        userInput: '',
        attempts: 0,
        isCorrect: null,
        isLocked: false,
      };
    });
    return initial;
  });

  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);

  const handleInputChange = (id: number, value: string) => {
    if (states[id].isLocked) return;
    setStates((prev) => ({
      ...prev,
      [id]: { ...prev[id], userInput: value },
    }));
  };

  const handleSubmit = (id: number) => {
    const problem = PROBLEMS.find((p) => p.id === id);
    if (!problem) return;

    const currentState = states[id];
    if (currentState.isLocked || currentState.userInput.trim() === '') return;

    const userValue = parseInt(currentState.userInput);
    const isCorrect = userValue === problem.answer;
    const nextAttempts = currentState.attempts + 1;

    let nextState: ProblemState = {
      ...currentState,
      attempts: nextAttempts,
      isCorrect,
      isLocked: isCorrect || nextAttempts >= 2,
    };

    setStates((prev) => ({
      ...prev,
      [id]: nextState,
    }));

    if (isCorrect) {
      setScore((s) => s + 1);
    }
  };

  const handleReset = () => {
    const initial: Record<number, ProblemState> = {};
    PROBLEMS.forEach((p) => {
      initial[p.id] = {
        userInput: '',
        attempts: 0,
        isCorrect: null,
        isLocked: false,
      };
    });
    setStates(initial);
    setScore(0);
    setCompleted(false);
  };

  useEffect(() => {
    const allLocked = Object.values(states).every((s: ProblemState) => s.isLocked);
    if (allLocked) setCompleted(true);
  }, [states]);

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-[#1A1A1A] font-sans p-4 md:p-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <header className="mb-8 text-center">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl md:text-4xl font-bold tracking-tight mb-2"
          >
            Математический Тренажер
          </motion.h1>
          <p className="text-muted-foreground text-sm uppercase tracking-widest font-semibold opacity-60">
            Вычисли значения выражений
          </p>
        </header>

        {/* Stats Card */}
        <motion.div 
          layout
          className="bg-white rounded-3xl p-6 shadow-sm border border-black/5 mb-6 flex items-center justify-between"
        >
          <div className="flex flex-col">
            <span className="text-xs text-muted-foreground uppercase tracking-wider font-bold opacity-50">Ваш счет</span>
            <span className="text-3xl font-light">{score} / {PROBLEMS.length}</span>
          </div>
          <button 
            onClick={handleReset}
            className="p-3 rounded-full hover:bg-black/5 transition-colors group"
            title="Начать заново"
          >
            <RotateCcw className="w-5 h-5 group-hover:rotate-[-45deg] transition-transform" />
          </button>
        </motion.div>

        {/* Problems List */}
        <div className="space-y-3">
          {PROBLEMS.map((problem, index) => {
            const state = states[problem.id];
            return (
              <motion.div
                key={problem.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`
                  bg-white rounded-2xl p-4 md:p-5 flex items-center justify-between shadow-sm border transition-all
                  ${state.isCorrect === true ? 'border-emerald-100 bg-emerald-50/30' : ''}
                  ${state.isCorrect === false && state.isLocked ? 'border-rose-100 bg-rose-50/30' : ''}
                  ${!state.isLocked && state.attempts === 1 ? 'border-amber-100 bg-amber-50/30' : 'border-black/5'}
                `}
              >
                <div className="flex items-center gap-4 flex-1">
                  <span className="text-xs font-mono text-muted-foreground opacity-40 w-4">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="text-lg md:text-xl font-medium tracking-tight">
                    {problem.expression} =
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <div className="relative">
                    <input
                      type="number"
                      value={state.userInput}
                      onChange={(e) => handleInputChange(problem.id, e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSubmit(problem.id)}
                      disabled={state.isLocked}
                      placeholder="?"
                      className={`
                        w-20 md:w-24 text-center py-2 rounded-xl border-2 outline-none transition-all text-lg font-mono
                        ${state.isLocked ? 'bg-transparent border-transparent' : 'bg-white border-black/10 focus:border-black'}
                        ${state.isCorrect === true ? 'text-emerald-600 font-bold' : ''}
                        ${state.isCorrect === false && state.isLocked ? 'text-rose-600 font-bold' : ''}
                      `}
                    />
                    
                    <AnimatePresence>
                      {state.isLocked && (
                        <motion.div
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          className="absolute -right-2 -top-2"
                        >
                          {state.isCorrect ? (
                            <div className="bg-emerald-500 text-white p-1 rounded-full shadow-lg">
                              <Check className="w-3 h-3" />
                            </div>
                          ) : (
                            <div className="bg-rose-500 text-white p-1 rounded-full shadow-lg">
                              <X className="w-3 h-3" />
                            </div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {!state.isLocked && (
                    <button
                      onClick={() => handleSubmit(problem.id)}
                      className="bg-black text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-black/80 transition-colors"
                    >
                      {state.attempts === 0 ? 'Проверить' : 'Еще раз'}
                    </button>
                  )}

                  {state.isLocked && state.isCorrect === false && (
                    <div className="flex flex-col items-end">
                      <span className="text-[10px] uppercase tracking-wider font-bold text-rose-400 leading-none mb-1">Ответ</span>
                      <span className="text-lg font-mono font-bold text-rose-600 leading-none">{problem.answer}</span>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Completion Message */}
        <AnimatePresence>
          {completed && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-12 p-8 bg-black text-white rounded-3xl text-center shadow-2xl"
            >
              <Trophy className="w-12 h-12 mx-auto mb-4 text-amber-400" />
              <h2 className="text-2xl font-bold mb-2">Отличная работа!</h2>
              <p className="text-white/60 mb-6">
                Вы завершили все задания. Ваш итоговый результат: {score} из {PROBLEMS.length}.
              </p>
              <button
                onClick={handleReset}
                className="bg-white text-black px-8 py-3 rounded-2xl font-bold hover:bg-white/90 transition-colors"
              >
                Попробовать снова
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer Info */}
        <footer className="mt-12 text-center text-xs text-muted-foreground opacity-40 uppercase tracking-[0.2em]">
          Математический тренажер • 2026
        </footer>
      </div>
    </div>
  );
}


import React, { useState, useEffect, useCallback } from 'react';
import { ProblemType, ProblemData } from './types';
import { generateProblem, areEquivalent } from './services/mathEngine';
import { getAIHint, getDetailedExplanation } from './services/geminiService';
import MathDisplay from './components/MathDisplay';

const App: React.FC = () => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [problem, setProblem] = useState<ProblemData | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error' | 'neutral', message: string } | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [aiHint, setAiHint] = useState<string | null>(null);
  const [isLoadingHint, setIsLoadingHint] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [detailedAiExplanation, setDetailedAiExplanation] = useState<string | null>(null);

  const totalQuestions = 5;

  const initProblem = useCallback((index: number) => {
    const types = [
      ProblemType.SQUARE_DIFFERENCE,
      ProblemType.PERFECT_SQUARE,
      ProblemType.SIMPLE_QUADRATIC,
      ProblemType.GENERAL_QUADRATIC,
      ProblemType.GENERAL_QUADRATIC
    ];
    const newProblem = generateProblem(types[index % types.length], index);
    setProblem(newProblem);
    setUserInput('');
    setFeedback(null);
    setIsAnswered(false);
    setAiHint(null);
    setDetailedAiExplanation(null);
  }, []);

  useEffect(() => {
    initProblem(0);
  }, [initProblem]);

  const handleSubmit = () => {
    if (!problem || isAnswered || !userInput.trim()) return;

    const correct = areEquivalent(userInput, problem.answer);
    setIsAnswered(true);

    if (correct) {
      setScore(s => s + 1);
      // Check if user's string is exactly the same or just equivalent
      const isExactlySame = userInput.replace(/\s/g, '') === problem.answer.replace(/\s/g, '');
      setFeedback({ 
        type: 'success', 
        message: isExactlySame ? '🎉 太棒了！答案完全正確。' : '✨ 很好！這是正確的等價形式。' 
      });
    } else {
      setFeedback({ type: 'error', message: `❌ 再接再厲！正確答案參考：${problem.answer}` });
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 < totalQuestions) {
      const nextIdx = currentIdx + 1;
      setCurrentIdx(nextIdx);
      initProblem(nextIdx);
    } else {
      setIsFinished(true);
    }
  };

  const fetchHint = async () => {
    if (!problem || aiHint) return;
    setIsLoadingHint(true);
    const hint = await getAIHint(problem.problem);
    setAiHint(hint);
    setIsLoadingHint(false);
  };

  const fetchDetailedExplanation = async () => {
    if (!problem || detailedAiExplanation) return;
    const explanation = await getDetailedExplanation(problem.problem, problem.answer);
    setDetailedAiExplanation(explanation);
  };

  const resetGame = () => {
    setCurrentIdx(0);
    setScore(0);
    setIsFinished(false);
    initProblem(0);
  };

  if (isFinished) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="bg-white rounded-3xl shadow-2xl p-8 text-center animate-in fade-in duration-500">
          <h1 className="text-4xl font-extrabold text-slate-800 mb-6">練習結束！</h1>
          <div className="text-6xl font-bold text-indigo-600 mb-4">{score} / {totalQuestions}</div>
          <p className="text-slate-600 mb-8">
            {score === totalQuestions ? '🏆 完美！你已經是因式分解大師了！' : '💪 持續練習，你會變得更強！'}
          </p>
          <button
            onClick={resetGame}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-10 rounded-full transition-all transform hover:scale-105 active:scale-95 shadow-lg"
          >
            重新開始
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 md:py-12">
      <div className="flex justify-between items-center mb-6 text-white">
        <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
          📚 <span className="hidden sm:inline">MathMaster: 因式分解</span>
        </h1>
        <div className="bg-white/20 backdrop-blur-md px-4 py-2 rounded-full font-bold">
          得分: {score} | 進度: {currentIdx + 1}/{totalQuestions}
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-2xl overflow-hidden transition-all duration-300">
        {/* Progress bar */}
        <div className="h-2 bg-slate-100 w-full">
          <div 
            className="h-full bg-indigo-500 transition-all duration-500 ease-out" 
            style={{ width: `${((currentIdx + 1) / totalQuestions) * 100}%` }}
          />
        </div>

        <div className="p-6 md:p-10">
          {/* Question Section */}
          <div className="text-center mb-10">
            <span className="inline-block px-4 py-1 rounded-full bg-indigo-100 text-indigo-700 text-sm font-bold uppercase tracking-wider mb-4">
              {problem?.type.replace(/_/g, ' ')}
            </span>
            <div className="text-slate-500 mb-2 font-medium">將下列多項式因式分解：</div>
            <MathDisplay content={problem?.problem || ''} size="xl" className="mt-2 text-indigo-900" />
          </div>

          {/* Input Section */}
          <div className="flex flex-col items-center gap-6 mb-8">
            <input
              type="text"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              disabled={isAnswered}
              placeholder="(ax + b)(cx + d)"
              className={`w-full max-w-lg text-center p-4 text-xl rounded-2xl border-4 outline-none transition-all math-font ${
                isAnswered 
                  ? 'bg-slate-50 border-slate-200 cursor-not-allowed' 
                  : 'border-slate-100 focus:border-indigo-400 bg-white shadow-inner'
              }`}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
            />
            
            <div className="flex flex-wrap justify-center gap-4">
              {!isAnswered ? (
                <>
                  <button
                    onClick={handleSubmit}
                    disabled={!userInput.trim()}
                    className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold py-3 px-8 rounded-2xl transition-all shadow-md active:translate-y-1"
                  >
                    提交答案
                  </button>
                  <button
                    onClick={fetchHint}
                    disabled={isLoadingHint || aiHint !== null}
                    className="bg-amber-100 hover:bg-amber-200 text-amber-700 font-bold py-3 px-8 rounded-2xl transition-all border border-amber-200 flex items-center gap-2"
                  >
                    {isLoadingHint ? '🤔 思考中...' : '💡 AI 提示'}
                  </button>
                </>
              ) : (
                <button
                  onClick={handleNext}
                  className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-12 rounded-2xl transition-all shadow-md active:translate-y-1 animate-bounce"
                >
                  下一題
                </button>
              )}
            </div>
          </div>

          {/* AI Hint Section */}
          {aiHint && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-8 animate-in slide-in-from-top-4 duration-300">
              <div className="flex items-start gap-3">
                <span className="text-xl">💡</span>
                <div>
                  <div className="font-bold text-amber-800 text-sm mb-1">AI 提示：</div>
                  <div className="text-amber-900">{aiHint}</div>
                </div>
              </div>
            </div>
          )}

          {/* Feedback & Explanations */}
          {feedback && (
            <div className={`rounded-2xl p-6 animate-in zoom-in-95 duration-300 ${
              feedback.type === 'success' ? 'bg-green-50 text-green-800 border-2 border-green-200' : 'bg-red-50 text-red-800 border-2 border-red-200'
            }`}>
              <div className="text-xl font-bold mb-4">{feedback.message}</div>
              
              <div className="space-y-3 mt-4">
                <div className="font-bold border-b border-current pb-2 mb-2">解題思路：</div>
                {problem?.explanation.map((step, idx) => (
                  <div key={idx} className="flex gap-3 items-start">
                    <span className="bg-current/10 w-6 h-6 rounded-full flex items-center justify-center text-xs shrink-0 font-bold">
                      {idx + 1}
                    </span>
                    <span>{step}</span>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-4 border-t border-current/20">
                <button 
                  onClick={fetchDetailedExplanation}
                  className="text-sm font-bold underline hover:no-underline flex items-center gap-1"
                >
                  🤖 讓 AI 導師詳細解釋這個題目
                </button>
                {detailedAiExplanation && (
                  <div className="mt-4 bg-white/50 p-4 rounded-xl text-sm whitespace-pre-wrap leading-relaxed shadow-sm">
                    {detailedAiExplanation}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <footer className="mt-12 text-center text-white/60 text-sm">
        <p>© 2025 MathMaster Interactive | Powered by Gemini AI</p>
      </footer>
    </div>
  );
};

export default App;

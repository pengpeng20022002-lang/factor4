
import { ProblemType, ProblemData } from '../types';

// 尋找兩個數的最大公因數
function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) {
    a %= b;
    [a, b] = [b, a];
  }
  return a;
}

// 尋找一組數的最大公因數
function gcdArray(arr: number[]): number {
  if (arr.length === 0) return 1;
  const filtered = arr.filter(n => n !== 0);
  if (filtered.length === 0) return 1;
  return filtered.reduce((acc, val) => gcd(acc, val), filtered[0]);
}

/**
 * 智慧格式化單個因式 (ax + b)
 */
function formatFactor(a: number, b: number, varName: string = 'x', wrap: boolean = true): string {
  if (a === 0 && b === 0) return '0';
  if (a === 0) return `${b}`;
  
  let term = '';
  if (a === 1) term = varName;
  else if (a === -1) term = `-${varName}`;
  else term = `${a}${varName}`;
  
  if (b === 0) return term;
  
  const op = b > 0 ? ' + ' : ' - ';
  const result = `${term}${op}${Math.abs(b)}`;
  return wrap ? `(${result})` : result;
}

/**
 * 將多個因式組合成最終答案，處理重複項與最簡形式
 */
function formatFinalAnswer(k: number, factors: {a: number, b: number, v: string}[]): string {
  const counts = new Map<string, number>();
  
  // 將因式轉為標準字串以進行統計
  factors.forEach(f => {
    // 只有當 b !== 0 時才需要括號
    const s = formatFactor(f.a, f.b, f.v, f.b !== 0);
    counts.set(s, (counts.get(s) || 0) + 1);
  });

  let result = '';
  
  // 處理係數 K
  if (k !== 1 || counts.size === 0) {
    if (k === -1 && counts.size > 0) result = '-';
    else result = k.toString();
  }

  // 排序：單項式（如 x）在前，多項式（如 x+1）在後
  const sortedKeys = Array.from(counts.keys()).sort((a, b) => {
    const aIsComplex = a.includes('+') || a.includes('-') || a.includes('(');
    const bIsComplex = b.includes('+') || b.includes('-') || b.includes('(');
    if (aIsComplex === bIsComplex) return a.length - b.length;
    return aIsComplex ? 1 : -1;
  });

  for (const s of sortedKeys) {
    const power = counts.get(s)!;
    if (power === 1) {
      result += s;
    } else {
      // 處理冪次，例如 x² 或 (x+1)²
      const base = s.includes(' ') || s.includes('(') ? s : s;
      result += `${base}²`;
    }
  }

  return result || '0';
}

export function simplifyExpression(expr: string): string {
  return expr
    .replace(/\+\s*\+/g, '+')
    .replace(/-\s*-/g, '+')
    .replace(/\+\s*-/g, '-')
    .replace(/-\s*\+/g, '-')
    .replace(/\+\s*(-?\d+)/g, (_, num) => (parseInt(num) >= 0 ? `+${num}` : num))
    .replace(/^\+/, '')
    .replace(/\+\s*(-[a-z])/g, '-$1')
    .replace(/([*/])\s*\+/g, '$1')
    .replace(/([*/])\s*-/g, '$1-')
    .trim();
}

export function areEquivalent(user: string, correct: string): boolean {
  const clean = (s: string) => s
    .toLowerCase()
    .replace(/\s/g, '')
    .replace(/\^2/g, '**2')
    .replace(/²/g, '**2')
    // 處理隱含乘法：數字接字母或括號，括號接括號
    .replace(/(\d)([a-z(])/g, '$1*$2')
    .replace(/([a-z)])(\d)/g, '$1*$2')
    .replace(/([a-z)])([(a-z])/g, '$1*$2')
    .replace(/\*+/g, '*');

  const userClean = clean(user);
  const correctClean = clean(correct);

  const testPairs = [
    { x: 3.14, y: 2.71 },
    { x: -1.23, y: 4.56 },
    { x: 0.5, y: -0.8 }
  ];

  try {
    for (const { x, y } of testPairs) {
      const evalExpr = (expr: string, vx: number, vy: number) => {
        const formula = expr.replace(/x/g, `(${vx})`).replace(/y/g, `(${vy})`);
        return new Function(`return ${formula}`)();
      };
      const userVal = evalExpr(userClean, x, y);
      const correctVal = evalExpr(correctClean, x, y);
      if (isNaN(userVal) || isNaN(correctVal)) return false;
      if (Math.abs(userVal - correctVal) > 0.000001) return false;
    }
    return true;
  } catch (e) {
    return false;
  }
}

function getRandomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function generateProblem(type: ProblemType, index: number): ProblemData {
  const id = `q-${index}-${Date.now()}`;
  
  switch (type) {
    case ProblemType.SQUARE_DIFFERENCE: {
      const B = getRandomInt(1, 10);
      const D = getRandomInt(1, 10);
      const common = gcd(B, D);
      const A = B * B;
      const C = D * D;
      const K = common * common;
      
      const answer = formatFinalAnswer(K, [
        {a: B/common, b: -(D/common), v: 'x'},
        {a: B/common, b: (D/common), v: 'x'}
      ]);

      return {
        id,
        type,
        problem: `${A}x² - ${C}`,
        answer,
        explanation: [
          `步驟 1：檢查並提取最大公因數 ${K}。`,
          `步驟 2：對括號內套用平方差公式 A² - B² = (A-B)(A+B)。`
        ],
        details: { A, C, B, D }
      };
    }
    case ProblemType.PERFECT_SQUARE: {
      const B = getRandomInt(1, 12);
      const D = getRandomInt(0, 5);
      const sign = Math.random() > 0.5 ? 1 : -1;
      const common = gcd(B, D);
      
      const A = B * B;
      const C = D * D;
      const mid = 2 * B * D * sign;
      const K = common * common;
      
      const answer = formatFinalAnswer(K, [
        {a: B/common, b: sign * (D/common), v: 'x'},
        {a: B/common, b: sign * (D/common), v: 'x'}
      ]);
      
      let probParts = [`${A}x²`];
      if (mid !== 0) probParts.push(`${mid > 0 ? '+' : ''}${mid}x`);
      if (C !== 0) probParts.push(`+${C}`);
      
      return {
        id,
        type,
        problem: simplifyExpression(probParts.join(' ')),
        answer,
        explanation: [
          `步驟 1：提取最大公因數 ${K}。`,
          `步驟 2：辨識完全平方形式。`,
          `結果為最簡形式：${answer}`
        ],
        details: { A, C, B, D, sign, common }
      };
    }
    case ProblemType.SIMPLE_QUADRATIC: {
      const p = getRandomInt(-10, 10);
      const q = getRandomInt(-10, 10);
      const sum = p + q;
      const prod = p * q;
      
      const answer = formatFinalAnswer(1, [
        {a: 1, b: p, v: 'x'},
        {a: 1, b: q, v: 'x'}
      ]);
      
      return {
        id,
        type,
        problem: simplifyExpression(`x² + ${sum}x + ${prod}`),
        answer,
        explanation: [
          `尋找兩個數，使積為 ${prod}，和為 ${sum}。`,
          `這兩個數是 ${p} 與 ${q}。`
        ],
        details: { p, q }
      };
    }
    case ProblemType.GENERAL_QUADRATIC: {
      const a = getRandomInt(1, 6);
      const b = getRandomInt(-8, 8);
      const c = getRandomInt(1, 6);
      const d = getRandomInt(-8, 8);
      
      const ac = a * c;
      const mid = a * d + b * c;
      const bd = b * d;
      
      const g1 = gcd(a, b);
      const g2 = gcd(c, d);
      const K = g1 * g2;
      
      const answer = formatFinalAnswer(K, [
        {a: a/g1, b: b/g1, v: 'x'},
        {a: c/g2, b: d/g2, v: 'x'}
      ]);

      return {
        id,
        type,
        problem: simplifyExpression(`${ac}x² + ${mid}x + ${bd}`),
        answer,
        explanation: [
          `步驟 1：提取最大公因數。`,
          `步驟 2：使用十字交乘法分解。`,
          `最終答案應寫成最簡形式。`
        ],
        details: { a, b, c, d }
      };
    }
  }
}

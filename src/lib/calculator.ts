/** A small, non-eval scientific expression parser for the exam calculator. */
export function calculateExpression(input: string): number {
  const tokens = input.match(/\d+(?:\.\d+)?|\.\d+|[A-Za-z]+|[+\-*/^()%,]/g) ?? [];
  if (tokens.join('').replaceAll(' ', '') !== input.replaceAll(' ', '')) throw new Error('Use numbers, operators, parentheses, and scientific functions.');
  let index = 0;
  const peek = () => tokens[index];
  const take = () => tokens[index++];
  const parseExpression = (): number => {
    let value = parseTerm();
    while (peek() === '+' || peek() === '-') {
      const operator = take();
      const right = parseTerm();
      value = operator === '+' ? value + right : value - right;
    }
    return value;
  };
  const parseTerm = (): number => {
    let value = parsePower();
    while (peek() === '*' || peek() === '/' || peek() === '%') {
      const operator = take();
      const right = parsePower();
      if ((operator === '/' || operator === '%') && right === 0) throw new Error('Division by zero is undefined.');
      value = operator === '*' ? value * right : operator === '/' ? value / right : value % right;
    }
    return value;
  };
  const parsePower = (): number => {
    const value = parseUnary();
    if (peek() === '^') {
      take();
      return value ** parsePower();
    }
    return value;
  };
  const parseUnary = (): number => {
    if (peek() === '-') { take(); return -parseUnary(); }
    if (peek() === '+') { take(); return parseUnary(); }
    return parsePrimary();
  };
  const parsePrimary = (): number => {
    const token = take();
    if (token === undefined) throw new Error('Incomplete expression.');
    if (token === '(') {
      const value = parseExpression();
      if (take() !== ')') throw new Error('Missing closing parenthesis.');
      return value;
    }
    if (/^(?:\d|\.\d)/.test(token)) return Number(token);
    if (/^[A-Za-z]+$/.test(token)) {
      const name = token.toLowerCase();
      if (name === 'pi') { if (peek() === '(') take(); return Math.PI; }
      if (peek() !== '(') throw new Error(`Unknown function ${token}.`);
      take();
      const value = parseExpression();
      if (take() !== ')') throw new Error(`Missing closing parenthesis after ${token}.`);
      const functions: Record<string, (value: number) => number> = {
        sqrt: Math.sqrt, sin: Math.sin, cos: Math.cos, tan: Math.tan,
        log: Math.log10, ln: Math.log, abs: Math.abs, exp: Math.exp,
      };
      if (!functions[name]) throw new Error(`Unknown function ${token}.`);
      const result = functions[name](value);
      if (!Number.isFinite(result)) throw new Error('The function result is not finite.');
      return result;
    }
    throw new Error(`Unexpected token ${token}.`);
  };
  const result = parseExpression();
  if (index !== tokens.length || !Number.isFinite(result)) throw new Error('The expression is incomplete or invalid.');
  return result;
}

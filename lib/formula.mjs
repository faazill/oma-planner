// Arithmetic only. "base" is the original model score on a 0–100 scale.
export function scoreFormula(source,base){
 if(typeof source!=='string'||source.length>160)throw Error('Formula too long.');
 const tokens=source.match(/base|\d+(?:\.\d+)?|[()+*/-]|[^\s]/g)||[];
 let i=0;
 function atom(){
  const t=tokens[i++];
  if(t==='-')return -atom();
  if(t==='('){const n=sum();if(tokens[i++]!==')')throw Error('Missing closing parenthesis.');return n}
  if(t==='base')return base;
  if(!/^\d+(?:\.\d+)?$/.test(t))throw Error('Expected a number or base.');
  return Number(t);
 }
 function product(){let n=atom();while(['*','/'].includes(tokens[i])){const op=tokens[i++],b=atom();n=op==='*'?n*b:n/b}return n}
 function sum(){let n=product();while(['+','-'].includes(tokens[i])){const op=tokens[i++],b=product();n=op==='+'?n+b:n-b}return n}
 const n=sum();if(i!==tokens.length||!Number.isFinite(n)||n<0||n>100)throw Error('Result must be between 0 and 100.');return n;
}

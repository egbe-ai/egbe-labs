'use strict';
// All dollar inputs are exact integer cents. No fee or ad amount is inferred.
function ceiling({risk,net,target}) {
  const amount = /^(?:\d{1,9}(?:[.,]\d{1,2})?|[.,]\d{1,2})$/;
  const valid = (v,pattern) => typeof v==='string' && !/\s/.test(v) && pattern.test(v);
  const cents = v => {
    const [whole,fraction=''] = v.replace(/^-/,'').split(/[.,]/);
    return (v.startsWith('-')?-1n:1n)*(BigInt(whole||'0')*100n+BigInt(fraction.padEnd(2,'0')));
  };
  const errors = {};
  if (risk!=='' && !valid(risk,amount)) errors.risk='Use a nonnegative amount up to 999999999.99, without symbols or grouping.';
  if (net!=='' && !(typeof net==='string' && valid(net.replace(/^-/,''),amount))) errors.net='Use up to nine digits and two decimals. Leave unknown amounts blank.';
  if (target!=='' && (!valid(target,/^\d{1,6}$/) || BigInt(target)<1n)) errors.target='Enter 1 to 999999 whole first sales.';
  if (Object.keys(errors).length) return {state:'invalid',errors};
  if ([risk,net,target].includes('')) return {state:'missing'};
  const loss=cents(risk), unit=cents(net), count=BigInt(target);
  const covered=unit>0n?unit*count:0n;
  const cap=loss<covered?loss:covered;
  const binding=loss===covered?'both':loss<covered?'risk':'sales';
  return {state:'ready',loss,unit,count,covered,cap,binding};
}
if (typeof module!=='undefined') module.exports=ceiling;

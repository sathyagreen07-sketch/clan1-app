function landscape(){
 let s='<svg class="land" viewBox="0 0 1440 800" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="mist" x2="0" y2="1"><stop stop-color="#e3e9d9"/><stop offset="1" stop-color="#f6f4e7"/></linearGradient><g id="pine"><path d="M0 0L-8 26 -4 24 -14 42 -7 39 -18 58 -10 55 -23 76 -13 73 -26 91 -2 87 -2 100 2 100 2 87 24 91 12 74 22 77 10 55 17 58 7 38 13 42 4 24 8 26Z"/></g></defs><circle cx="1198" cy="330" r="84" fill="#f6e6bb" opacity=".68"/><path fill="url(#mist)" d="M0 355L110 405 155 396 370 502 560 471 740 527 1030 457 1100 421 1150 434 1330 328 1380 358 1440 322V800H0Z"/><path fill="none" stroke="#72866b" stroke-width="2" stroke-linecap="round" d="M1052 265q10-2 15 6 6-10 17-10M1112 230q6 0 10 5 5-8 14-7M1021 230q5-1 10 4 5-7 11-7"/>'
 let seed=123,rand=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let j=0;j<5;j++){
 let path='',trees=''
 for(let x=-10;x<=1460;x+=10){
 let edge=Math.abs(x-720)/720,y=642+j*54-edge*edge*(203-j*13)+Math.sin(x/132+j*2)*25
 path+=x===-10?'M'+x+' '+y:'L'+x+' '+y
 let h=(.12+rand()*.65)*(j*.35+.6)*(.25+edge**4*1.27)
 trees+='<use href="#pine" transform="translate('+x+','+(y-h*85)+') scale('+h+')"/>'
 }
 s+='<g fill="'+['#d9e3d1','#c3d5c1','#a3bfab','#7ba28d','#4d7c69'][j]+'"><path d="'+path+'V940H-10Z"/>'+trees+'</g>'
 }
 return s+'</svg>'
}
export const hills=landscape()
export function portrait(p){

 let i=p.face,skin=['#e1a779','#f4c39c','#c48459','#f4b98c','#b87554','#e8a771','#f0ba89','#c48a62'][i%8],hair=i<2?'#e6e0d6':['#38281f','#352422','#503630','#27201f'][i%4],bg=['#ead7b1','#d4dfc5','#edd0b7','#c2dcd5','#e3cadd','#cdddec','#f7dd9e','#ced7b9'][i%8],shirt=['#54716d','#b95d3e','#9d5360','#246051','#9562a3','#297697','#d78040','#336669'][i%8],long=[1,2,4,6,9,11,13,15].includes(i)
 return '<svg class="face" viewBox="0 0 80 80" aria-hidden="true"><rect width="80" height="80" fill="'+bg+'"/><g fill="'+hair+'">'+(long?'<rect x="16" y="10" width="48" height="58" rx="22"/>':'')+(i===1||i===6?'<circle cx="41" cy="12" r="11"/>':'')+'</g><path fill="'+shirt+'" d="M7 83Q9 59 40 59T73 83"/><path fill="'+skin+'" d="M32 50h16v12q-8 12-16 0z"/><g fill="'+skin+'"><circle cx="21" cy="38" r="5"/><circle cx="59" cy="38" r="5"/><rect x="21" y="13" width="38" height="45" rx="18"/></g><path fill="'+hair+'" d="'+(long?'M19 38Q10 9 40 8T61 40Q53 33 47 19Q41 29 19 33':'M20 37Q10 13 26 14Q32 3 58 9L55 14Q67 17 60 36L54 24Q35 30 25 23Z')+'"/><g fill="#37251d"><circle cx="32" cy="38" r="1.8"/><circle cx="48" cy="38" r="1.8"/></g><g stroke="#503126" stroke-width="1.5" fill="none" stroke-linecap="round"><path d="M35 47q5 5 10 0M28 33q4-2 7-1M45 32q4-1 7 1"/>'+(i===0||i===3||i===9?'<circle cx="31" cy="38" r="6"/><circle cx="49" cy="38" r="6"/><path d="M37 37h6"/>':'')+'</g>'+(i===0?'<path fill="'+hair+'" d="M30 47q4-6 10-3 7-3 10 3Z"/>':'')+'</svg>'
}

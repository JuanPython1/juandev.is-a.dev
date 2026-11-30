const f={name:"autumn",category:"companies",note:"the leaf with a slash for its vein, glinting now and then",cols:29,rows:28,fps:30,options:{shine:5},palette:["#000000","#595959","#b3b3b3","#e8ebef","#f0f2f5","#f8f9fa"]},E=String.raw`





                      ._ppp
                  __p88888b
             ._pp888888888b
         __p88888888888888b
       q888888888888888888b
      \8888888888888888888b
     _88888888888\88888888b
    _8888888888P\888888888b
   .8888888888"_8888888888b
   p88888888P'q88888888888b
  d88888888" q888888888888b
   "88888P  p8888888888888"
    '888" .p8888888888P"'
      "  _p88888888P"
        _8888888P"
       _8888P"'
      )88P"
     )P"





`,L=String.raw`





                      ._ppp
                  __p88888b
             ._pp888888888b
         __p88888888888888b
       q888888888888888888b
      \8888888888888888888b
     _88888888888\88888888b
    _8888888888P\888888888b
   .8888888888"_8888888888b
   p88888888P'q88888888888b
  d88888888" q888888888888b
   "88888P  p8888888888888"
    '888" .p8888888888P"'
      "  _p88888888P"
        _8888888P"
       _8888P"'
      )88P"
     )P"





`,N=String.raw`





                      00000
                  000000000
             00000000000000
         000000000000000000
       00000000000000000000
      000000000000000000000
     0000000000000000000000
    00000000000000000000000
   000000000000000000000000
   000000000000000000000000
  0000000000 00000000000000
   0000000  000000000000000
    00000 000000000000000
      0  000000000000
        0000000000
       00000000
      00000
     000





`,T=.5,x=2,b=5,P=.9,k="8dbqpPYOo0",h=i=>i.slice(1,-1).split(`
`).map(p=>p.padEnd(f.cols));function v({shine:i=f.options.shine}={}){const{cols:p,rows:y}=f,u=h(E),m=h(L),A=h(N),d=f.palette.length/6,g=i>0?Math.max(i,x+.5):0;let a=1/0,_=-1/0;for(const l of[u,m])l.forEach((r,o)=>{for(let t=0;t<p;t++)r[t]!==" "&&(a=Math.min(a,t+P*o),_=Math.max(_,t+P*o))});const M=_-a+2*b;return(l,{paper:r=!1,color:o}={})=>{const t=o?m:u,q=l-T,O=g&&q>=0?a-b+M*(q%g)/x:-1/0,w=[];for(let s=0;s<y;s++){let S="";for(let e=0;e<p;e++){let c=t[s][e];if(c!==" "){const I=Math.abs(e+P*s-O);let n=I<b?1-I/b:0;n=n*n*(3-2*n),n>.55&&k.includes(c)&&(c="/"),o&&(o[s*p+e]=(r?0:3*d)+(n>.6?2:n>.25?1:0)*d+parseInt(A[s][e],36))}S+=c}w.push(S)}return w.join(`
`)}}export{v as default,f as meta};

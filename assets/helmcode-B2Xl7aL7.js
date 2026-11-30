const u={name:"helmcode",category:"companies",note:"the helmcode hexagon in its violet, glinting now and then",cols:53,rows:30,fps:30,options:{shine:5},palette:["#4934e1","#897beb","#c8c2f6","#8071ea","#aca3f1","#d9d4f9"]},S=String.raw`

                      _qq888pp_
                  _qq88888888888pp_
               _q8888888888888888888p_
           _qq8888888888888888888888888pp_
        _q888888888888888888888888888888888p_
    _qq8888888888888888PPP'PP88888888888888888pp_
   q8888888888888888PP'       ^PP8888888888888888p
  q8888888888888PP'              'PP88888888888888p
  8888888888PP^                      ^PP88888888888
  888888888p_                           'PP88888888
  888888888888p_                           q8888888
  888888888888888pp_                       q8888888
  8888888888888888888pp_                   q8888888
  8888888888888888888888pp_                q8888888
  888888888888888888888888b                q8888888
  888888888888888888888888b                q8888888
  888888888888888888888888b                q8888888
  888888888888888888888888b                q8888888
  888888888888888888888888b              _qq8888888
  888888888888888888888888b           _qq8888888888
  P88888888888888888888888b       _qq8888888888888P
   P8888888888888888888888b    _qq888888888888888P
    'PP8888888888888888888b_qq8888888888888888PP'
        ^P888888888888888888888888888888888P^
           'PP8888888888888888888888888PP'
               PP8888888888888888888PP
                  ^PP88888888888PP'
                      PPP888PPP

`,w=.5,x=2,i=5,_=.9,I="8dbqpPY";function M({shine:l=u.options.shine}={}){const{cols:s,rows:g}=u,f=S.slice(1,-1).split(`
`).map(n=>n.padEnd(s)),h=l>0?Math.max(l,x+.5):0;let p=1/0,a=-1/0;f.forEach((n,q)=>{for(let t=0;t<s;t++)n[t]!==" "&&(p=Math.min(p,t+_*q),a=Math.max(a,t+_*q))});const y=a-p+2*i;return(n,{paper:q=!1,color:t}={})=>{const r=n-w,A=h&&r>=0?p-i+y*(r%h)/x:-1/0,b=[];for(let e=0;e<g;e++){let d="";for(let o=0;o<s;o++){let c=f[e][o];if(c!==" "){const m=Math.abs(o+_*e-A);let P=m<i?1-m/i:0;P=P*P*(3-2*P),P>.55&&I.includes(c)&&(c="/"),t&&(t[e*s+o]=(q?0:3)+(P>.6?2:P>.25?1:0))}d+=c}b.push(d)}return b.join(`
`)}}export{M as default,u as meta};

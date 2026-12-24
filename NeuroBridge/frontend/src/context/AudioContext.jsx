import {createContext,useContext,useEffect,useRef,useState} from 'react'
import {useAuth} from './AuthContext'
const C=createContext(null)
export const sounds=[['rain','Soft rain'],['water','Flowing water'],['ocean','Ocean waves'],['birds','Birdsong-inspired'],['ambient','Ambient tone'],['white','White noise'],['brown','Brown noise']]
function bufferFor(ctx,key){
 const length=ctx.sampleRate*12,b=ctx.createBuffer(1,length,ctx.sampleRate),data=b.getChannelData(0);let brown=0,smooth=0
 for(let i=0;i<length;i++){const t=i/ctx.sampleRate,n=Math.random()*2-1;brown=(brown+.025*n)/1.025;smooth=.9*smooth+.1*n
 let sample=0
 switch(key){
 case 'white':sample=n*.35;break
 case 'brown':sample=brown*2.5;break
 case 'rain':sample=(smooth*.7+n*.1)*(.85+.15*Math.sin(t*2));break
 case 'water':sample=smooth*(.65+.35*Math.sin(t*4)*Math.cos(t*6));break
 case 'ocean':sample=smooth*(.45+.3*Math.sin(t*Math.PI/3));break
 case 'ambient':sample=.06*Math.sin(t*2*Math.PI*130)+.04*Math.sin(t*2*Math.PI*195)+.025*Math.sin(t*2*Math.PI*260);break
 case 'birds':{const p=t%2.4;sample=smooth*.15+(p<.32?Math.sin(p*2*Math.PI*(1250+400*p))*Math.sin(Math.PI*p/.32)*.08:0);break}
 }
 data[i]=sample*Math.min(1,i/1000,(length-i)/1000)
 }return b
}
export function AudioProvider({children}){
 const {user}=useAuth(),ref=useRef(null),vol=useRef(.25),[volume,setVolume]=useState(25),[playing,setPlaying]=useState(''),[error,setError]=useState('')
 function stop(){const a=ref.current;ref.current=null;if(a){if(a.audio){a.audio.pause();a.audio.src='';URL.revokeObjectURL(a.url)}else{try{a.source?.stop();a.ctx.close().catch(()=>{})}catch{}}}setPlaying('')}
 useEffect(()=>{return ()=>stop()},[])
 useEffect(()=>{if(!user)stop()},[user?._id])
 function changeVolume(v){vol.current=v/100;setVolume(v);const a=ref.current;if(a?.audio)a.audio.volume=vol.current;if(a?.gain)a.gain.gain.value=vol.current}
 async function play(key){
 stop();setError('')
 try{const Constructor=window.AudioContext||window.webkitAudioContext;if(!Constructor)throw Error('Audio is not supported in this browser.');const ctx=new Constructor(),source=ctx.createBufferSource(),gain=ctx.createGain(),a={ctx,source,gain};ref.current=a;source.buffer=bufferFor(ctx,key);source.loop=true;gain.gain.value=vol.current;source.connect(gain).connect(ctx.destination);await ctx.resume();if(ref.current!==a)return;source.start();setPlaying(sounds.find(s=>s[0]===key)?.[1]||key)}catch(e){stop();setError(e.message)}
 }
 async function playFile(file){if(!file)return;stop();setError('');try{const url=URL.createObjectURL(file),audio=new Audio(url);ref.current={audio,url};audio.volume=vol.current;audio.onended=()=>stop();await audio.play();setPlaying(file.name)}catch(e){stop();setError('Could not play this file. Try an MP3 or WAV. '+e.message)}}
 return <C.Provider value={{volume,playing,error,play,playFile,stop,changeVolume}}>{children}</C.Provider>
}
export const useAudio=()=>useContext(C)

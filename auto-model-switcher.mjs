import fs from "fs";
import path from "path";
import { execSync } from "child_process";
import net from "net";
const __dirname=path.dirname(new URL(import.meta.url).pathname.replace(/^\//,""));
const CFG=(()=>{try{const cf=path.join(__dirname,"config.json"),ef=path.join(__dirname,"config.example.json");const f=fs.existsSync(cf)?cf:(fs.existsSync(ef)?ef:null);if(f)return JSON.parse(fs.readFileSync(f,"utf8"))}catch{}return{}})();
const activeModel=CFG.activeModel8B||"qwen3-vl-8b-instruct";
const awayModel=CFG.awayModel30B||"qwen3-vl-30b-a3b-instruct";
const idleSec=(Number(CFG.awayIdleMinutes)||5)*60;
const gpuLayers=String(CFG.gpuLayers||"max");
let curMode="";
function portBusy(p){return new Promise(r=>{const s=net.connect(p,"127.0.0.1",()=>{s.destroy();r(true)});s.on("error",()=>r(false))})}
function getIdleSec(){try{const ps=`Add-Type -TypeDefinition "using System;using System.Runtime.InteropServices;public class U{[StructLayout(LayoutKind.Sequential)]public struct L{public uint cbSize;public uint dwTime;}[DllImport("user32.dll")]public static extern bool GetLastInputInfo(ref L l);public static uint Idle(){L l=new L();l.cbSize=(uint)Marshal.SizeOf(l);GetLastInputInfo(ref l);return((uint)Environment.TickCount-l.dwTime)/1000;}}";[U]::Idle()`;return Number(execSync(`powershell -NoProfile -Command "${ps}"`,{encoding:"utf8"}).trim())||0}catch{return 0}}
async function tick(){if(await portBusy(8188))return;const idle=getIdleSec();const target=idle>=idleSec?"30B":"8B";if(target===curMode)return;const m=target==="30B"?awayModel:activeModel;console.log(`[${new Date().toLocaleTimeString()}] 状态切换为[${target === "30B" ? "人走满血30B" : "人在轻量8B"}] -> 加载模型: ${m}`);try{execSync("lms unload --all",{stdio:"ignore"});execSync(`lms load "${m}" --gpu ${gpuLayers} -y`,{stdio:"inherit"});curMode=target}catch(e){console.error("[模型切换异常] 请确认 LM Studio CLI (lms) 已加入环境变量:",e.message)}}
console.log(`=== 8B / 30B 智能切换启动器已就绪 (闲置阈值: ${idleSec/60} 分钟) ===`);setInterval(tick,5000);tick();
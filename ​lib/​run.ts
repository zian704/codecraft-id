import { transform } from "sucrase";
import type { Lang } from "./lessons";
const j = (v: unknown) => JSON.stringify(v).replace(/</g, "\\u003c");
export function buildDoc(lang: Lang, code: string, tests: [unknown, string][] = []) {
  if (lang === "ts") { try { code = transform(code, { transforms: ["typescript"] }).code; } catch (e) { code = `throw new SyntaxError(${j(String(e))})`; } }
  const checks = tests.map(([, expr]) => `__r.push(await (async()=>{try{return !!(${expr})}catch{return false}})());`).join("");
  let body = `const __r=[];${checks}return __r;`;
  if (lang === "js" || lang === "ts") body = code + "\n;" + body;
  if (lang === "sql") body = `const db=new alasql.Database();db.exec("CREATE TABLE siswa (nama STRING, nilai INT)");db.exec("INSERT INTO siswa VALUES ('Ana',90),('Budi',60),('Cici',80)");const rows=db.exec(${j(code)});console.log(rows);` + body;
  const head = `<script>const send=m=>parent.postMessage(m,"*");const fail=e=>send({error:e?.name||"Other",detail:String(e?.message||e)});console.log=(...a)=>send({log:a.map(x=>typeof x==="object"?JSON.stringify(x):String(x)).join(" ")});onerror=(m,s,l,c,e)=>fail(e||m);</script>`;
  const lib = lang === "sql" ? `<script src="https://cdn.jsdelivr.net/npm/alasql@4.6.0/dist/alasql.min.js"></script>` : "";
  const page = lang === "html" ? `<body style="background:#fff;color:#000">${code}</body>` : "";
  return `${head}${lib}${page}<script>(async()=>{try{const F=Object.getPrototypeOf(async()=>{}).constructor;send({results:await new F(${j(body)})()})}catch(e){fail(e);send({results:[]})}})()</script>`;
}

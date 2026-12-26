// Prefix a temporary, extracted engine only. Never modify production HTML.
const fs=require("node:fs"),vm=require("node:vm");
const path=process.argv[2],engine=fs.readFileSync(path,"utf8");
if(!engine.startsWith('const STORE="blp-v6";')||!path.endsWith(".js"))throw Error("Expected extracted engine");
const schedule=JSON.parse(fs.readFileSync(process.env.BLP_SCHEDULE,"utf8"));
if(!vm.runInNewContext(engine+";validSchedule(course)",{__schedule:schedule}))throw Error("Invalid profile");
fs.writeFileSync(path,"const __schedule=JSON.parse("+JSON.stringify(JSON.stringify(schedule))+");\n"+engine);

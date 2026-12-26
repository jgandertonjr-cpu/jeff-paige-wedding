// Run with esbuild 0.28.2 available. A regular site build uses the committed HTML.
const fs=require('node:fs'),path=require('node:path'),es=require('esbuild');
const dest=path.resolve(__dirname,'../../src/blue-line-prep.html');
const html=fs.readFileSync(dest,'utf8'),jsx=fs.readFileSync(path.resolve(__dirname,'../interface.jsx'),'utf8');
const mark=html.indexOf('/* ── icons '),begin=html.indexOf('*/',mark)+2,end=html.lastIndexOf('})();\n</script>');
if(mark<0||begin<mark||end<begin)throw Error('Missing interface boundary');
const js=es.transformSync(jsx,{loader:'jsx',legalComments:'none',target:'es2020',charset:'utf8',jsx:'transform'}).code;
const result=html.slice(0,begin)+'\n'+js.replaceAll('</script','<\\/script')+html.slice(end);
if(process.argv.includes('--check')){
  if(result!==html)throw Error('Stale generated UI');
}else fs.writeFileSync(dest,result);

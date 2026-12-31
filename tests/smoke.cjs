// Optional: playwright and a local Chromium browser. Uses an isolated context, no network.
const { chromium }=require('playwright');
const {resolve,join}=require('node:path');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const out=process.env.SHOTS;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,headless:true});
 try {
 const context=await browser.newContext({viewport:{width:1366,height:900},reducedMotion:'reduce'});
 await context.route(/^https?:/,route=>route.abort());
 const p=await context.newPage(),errors=[];
 p.setDefaultTimeout(4500);p.on('pageerror',err=>errors.push(err.message));
 const shot=async n=>out&&await p.screenshot({path:join(out,n+'.png'),fullPage:true});
 const click=async (id,n=1)=>{for(let i=0;i<n;i++)await p.locator('#'+id).click()};
 const go=async file=>{await p.goto(pathToFileURL(resolve(file)).href);await p.waitForTimeout(150);assert.deepEqual(errors,[])};
 const fits=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'horizontal overflow');
 await go('潮汐邮局.html');await fits();await shot('desk');
 await click('ccw',2);await click('fire');await p.waitForTimeout(400);assert.equal(await p.locator('#score').textContent(),'1/4');
 await click('cw',5);await click('guide');await shot('normal');
 async function send(){await click('fire');await p.locator('dialog[open]').waitFor();assert.match(await p.locator('#heading').textContent(),/到/)}
 async function next(){await click('fire');await p.getByText('下一站 →',{exact:true}).click()}
 await send();await p.getByText('看光路倒放').click();await p.locator('dialog[open]').waitFor();await p.getByText('下一站 →').click();
 await click('cw',2);await click('fire');await p.waitForTimeout(400);assert.match(await p.locator('#talk').textContent(),/雾团/);
 await click('cw',3);await click('fire');await p.waitForTimeout(400);assert.match(await p.locator('#objective').textContent(),/雾已散开/);
 await click('ccw',3);await next();
 await click('ccw',2);await click('swap');await click('ccw',3);await shot('two');await next();
 await click('ccw',8);await send();await shot('last');
 await p.getByText('换风向再寄').click();await click('cw',6);await send();await p.getByText('换风向再寄').click();await click('ccw',4);await send();await click('close');
 await click('collection');await p.getByText('清空进度').click();await p.getByText('确认清空').click();assert.equal(await p.locator('#score').textContent(),'0/4');
 await p.setViewportSize({width:390,height:844});await p.waitForTimeout(240);await fits();await shot('phone');
 const b=await p.locator('canvas').boundingBox();
 const xy=(x,y)=>[b.x+(520-y)/520*b.width,b.y+x/1000*b.height];
 await p.mouse.move(...xy(508,367));await p.mouse.down();await p.mouse.move(...xy(555,347),{steps:5});await p.mouse.up();await send();await click('close');
 await p.setViewportSize({width:320,height:680});await fits();
 console.log('PASS: stamp, gate, reflection, reverse, double mirror, 3 fog layouts, reset, portrait dragging');
 if(process.argv.includes('--library')){
  await p.setViewportSize({width:1300,height:840});await go('知识图鉴.html');await fits();await shot('library');
  await p.locator('#search').fill('物理 光的反射');
  assert.match(await p.locator('h2').textContent(),/光的反射/);
  await p.locator('button[data-goto="PH1-10"]').first().click();assert.match(await p.locator('h2').textContent(),/光的直线/);
  await p.locator('button[data-sub="生物学"]').click();await p.selectOption('#term','下册');
  assert.equal(await p.locator('#list button').count(),13);
  await p.selectOption('#mission','R09');
  assert.equal(await p.locator('#list button').count(),4);
  assert.match(await p.locator('h2').textContent(),/沿海开放/);
  await p.setViewportSize({width:390,height:844});await fits();
  console.log('PASS: library search, graph navigation, filters and layout')
 }
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

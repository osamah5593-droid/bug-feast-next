extends RefCounted
# Local test entitlements never represent App Store or Play transactions.
var config=JSON.parse_string(FileAccess.get_file_as_string("res://family.json"))
var data={"orders":[],"vip":0,"last_spin":-1,"days":0,"ads":false,"school":false,"clears":0}
const PREVIEW=true
var prompt=""
var expected=""
var typed=""
var pending=""
var expires=0
var origin=""
var chosen=""
var offset=0
var angle=0.0
var goal=0.0
var prize=0
var ad_type=""
var ad_origin=""
var ad_age=0.0
var rewarded=false
var due=false
var g
var p:
 get: return g.profile.p
var products:
 get: return config.products

func _init(game):
 g=game
 data.merge(g.profile.family,true)
 g.profile.family=data

func vip():
 return Time.get_unix_time_from_system()<data.vip

func quiet():
 return data.school or vip() or "no_ads" in data.orders

func allowed(n):
 if n<1 or n>100: return false
 if n<=p.level or data.school: return true
 var w=1+floori((n-1)/20.0)
 return ("all_worlds" in data.orders or "world_"+str(w) in data.orders) and ((n-1)%20==0 or p.stars.has(str(n-1)))

func refresh():
 if p.skin=="nova" and not vip(): p.skin="classic"
 if vip() and not "nova" in p.owned: p.owned.append("nova")
 if not vip(): p.owned.erase("nova")
 if p.stars.size()>=3 and not "cap" in p.owned: p.owned.append("cap")
 if data.days>=2 and not "lilac" in p.owned: p.owned.append("lilac")

func daily():
 var amount=g.profile.claim()
 if not amount: return
 data.days+=1
 if vip():
  amount+=int(config.vipGift)
  p.coins+=int(config.vipGift)
 refresh()
 g.profile.save()
 celebrate()
 g.say("Lilac unlocked!" if data.days==2 else "+%d daily coins"%amount)

func celebrate():
 for i in 18:
  g.pieces.append([Vector2(195,350),Vector2(randf_range(-160,160),randf_range(-280,-80)),0.8,g.HONEY if i%2 else g.WHITE,true])
 g.audio.tone(86)

func spin():
 if data.last_spin>=g.profile.day() or goal>angle: return
 var n=randi_range(0,7)
 prize=int(config.wheel[n])
 data.last_spin=g.profile.day()
 p.coins+=prize
 goal=angle+TAU*4+fposmod(-n*TAU/8-angle,TAU)
 g.profile.save()
 g.audio.tone(72)

func protect(task):
 pending=task
 origin=g.screen
 typed=""
 var a=randi_range(12,19)
 var b=randi_range(4,9)
 var c=randi_range(3,11)
 prompt="%d × %d + %d"%[a,b,c]
 expected=str(a*b+c)
 expires=Time.get_ticks_msec()+60000
 g.change("parent")

func cancel_gate():
 pending=""
 expected=""
 typed=""
 expires=0
 g.change(origin if origin!="" else "map")

func leave():
 if g.screen=="parent": cancel_gate()
 if g.screen in ["family","offer","host","cloud","school"]: g.home()
 if g.screen=="clip": end_clip(false)

func gate_digit(k):
 if g.screen!="parent" or pending=="": return
 if Time.get_ticks_msec()>expires:
  cancel_gate()
  return
 if k=="del": typed=typed.left(-1)
 elif k=="ok":
  var task=pending
  var valid=typed==expected
  cancel_gate()
  if not valid:
   g.say("Try again with a grown-up")
   return
  execute(task)
 elif typed.length()<3: typed+=k

func execute(task):
 if task=="family":
  offset=0
  g.change("family")
 elif task=="cloud": g.cloud()
 elif task=="rank" or task=="scores": g.online(task)
 elif task=="share":
  DisplayServer.clipboard_set("BF-%03d"%g.friend)
  g.say("Challenge code copied")
 elif task.begins_with("coins:"):
  var parts=task.split(":")
  if g.profile.purchase(parts[2],parts[1]):
   celebrate()
   g.say("Added to your tray" if parts[1]=="pu" else "Equipped!")
  else: g.say("Collect more coins")
 elif task=="external":
  var url=config.nextGame
  if url.begins_with("https://") and not data.school: OS.shell_open(url)
 elif task=="schools":
  var url=config.schools
  if url.begins_with("https://"): OS.shell_open(url)
 elif task=="checkout":
  if PREVIEW: grant(chosen)

func grant(id):
 if not PREVIEW or not products.has(id) or data.school: return
 if id.begins_with("coins_"): p.coins+=int(id.get_slice("_",1))
 elif id=="vip":
  if vip(): return
  data.vip=Time.get_unix_time_from_system()+30*86400
  refresh()
  p.skin="nova"
 elif not id in data.orders:
  data.orders.append(id)
  if id=="sunset":
   for k in ["peach","sunset"]:
    if not k in p.owned: p.owned.append(k)
   p.skin="peach"
   p.frame="sunset"
 g.profile.save()
 g.home()
 if id.begins_with("world_") or id=="all_worlds": g.lobby=false
 if id.begins_with("world_"): g.page=(int(id.right(1))-1)*4
 elif id=="all_worlds": g.page=4
 celebrate()
 g.say("Preview applied • No charge")

func on_win():
 if g.mode!="story": return
 data.clears+=1
 due=data.ads and not quiet() and int(data.clears)%int(config.breakEvery)==0
 var had_cap="cap" in p.owned
 refresh()
 if not had_cap and "cap" in p.owned: g.profile.notice="New cap in Characters!"
 g.profile.save()

func begin_clip(kind):
 if not data.ads or data.school or g.mode!="story": return
 if kind=="retry" and (g.screen!="loss" or g.expanded): return
 if kind in ["break","double"] and g.screen!="win": return
 if kind=="break" and (not due or quiet()): return
 if kind!="break" and rewarded: return
 due=false
 ad_origin=g.screen
 ad_type=kind
 ad_age=0.0
 g.change("clip")

func end_clip(done):
 if g.screen!="clip": return
 var k=ad_type
 ad_type=""
 g.change(ad_origin)
 if k=="break":
  g.action("go")
 elif done and ad_age>=4 and not rewarded:
  rewarded=true
  if k=="double":
   p.coins+=g.earnings
   g.earnings*=2
   g.profile.save()
   celebrate()
  elif k=="retry": g.action("continue")

func tick(dt):
 if g.screen=="parent" and Time.get_ticks_msec()>expires: cancel_gate()
 if g.screen=="clip":
  ad_age+=minf(dt,0.1)
  if ad_age>=4: end_clip(true)
 if angle<goal:
  angle=minf(goal,angle+maxf(0.9,(goal-angle)*1.8)*dt)
  if angle==goal and g.screen=="wheel": celebrate()

func action(key,arg):
 match key:
  "parents": protect("family")
  "gate": gate_digit(arg)
  "wheel": g.change("wheel")
  "spin": spin()
  "gifts": g.change("gifts")
  "claim": daily()
  "wardrobe":
   g.tab="skin"
   g.change("shop")
  "catalog": offset=0 if offset else 5
  "offer":
   chosen=arg
   g.change("offer")
  "purchase": protect("checkout")
  "catalogback": g.change("family")
  "ads":
   data.ads=not data.ads
   g.profile.save()
  "class":
   data.school=not data.school
   if data.school: data.ads=false
   g.profile.save()
  "ad": begin_clip(arg)
  "skip": end_clip(false)
  "external","schools": protect(key)
  _: return false
 return true

func draw():
 var screen=g.screen
 var gold=g.HONEY
 var ink=g.INK
 var white=g.WHITE
 var purple=g.PURPLE
 if screen not in ["parent","family","offer","wheel","gifts","clip"]: return false
 g.card(15,78,360,688,g.PAPER,27,7)
 g.button("back","‹",30,101,43,42)
 g.label({"parent":"Grown-ups","family":"Family settings","offer":"Test purchase","wheel":"Daily spin","gifts":"Daily gifts","clip":"Preview"}[screen],208,124,23,ink,true,245)
 if screen=="parent":
  g.label("Ask a grown-up to solve this.",195,192,17)
  g.label(prompt,195,253,34,purple)
  g.rect(74,290,242,56,Color("ebe8ff"),13)
  g.label(typed if typed else "–",195,317,26)
  for j in 12:
   var key=["1","2","3","4","5","6","7","8","9","del","0","ok"][j]
   g.button("gate:"+key,{"del":"⌫","ok":"OK"}.get(key,key),45+j%3*104,369+floori(j/3.0)*70,92,53,gold if j==11 else white,ink,21)
  g.label("One action only • No personal information",195,688,13,g.MUTED)
 elif screen=="family":
  g.label("Store preview • No real payments",195,169,15,purple)
  if data.school:
   g.mascot(Vector2(195,281),53,"cap")
   g.label("Classroom mode",195,384,24)
   g.label("All puzzles available for practice.",195,427,16)
   g.label("No spending, ads or sharing.",195,460,16)
   if config.schools!="": g.button("schools","School licensing",46,536,298,49)
  else:
   for j in 5:
    var key=products.keys()[j+offset]
    var info=products[key]
    var owned=key in data.orders or (key=="vip" and vip()) or (key.begins_with("world_") and "all_worlds" in data.orders)
    g.button("offer:"+key,info[0]+"    "+("Active" if owned else info[1]),35,197+j*59,320,46,white,ink,16)
   g.button("catalog","More offers   ›" if not offset else "‹   Previous offers",35,493,320,44,purple,white)
   g.button("ads","Test ad breaks   /   "+("On" if data.ads else "Off"),35,554,320,44,gold)
   if config.nextGame!="": g.button("external","Our other game",35,671,320,44)
   elif config.schools!="": g.button("schools","School licensing",35,671,320,44)
   else: g.label("Local demos only • No tracking",195,704,14,g.MUTED)
  g.button("class","Classroom mode   /   "+("On" if data.school else "Off"),35,614,320,44,g.GREEN if data.school else white)
 elif screen=="offer":
  var info=products[chosen]
  g.mascot(Vector2(195,242),47,"nova" if chosen=="vip" else "peach")
  g.label(info[0],195,341,25)
  g.label(info[1]+(" / month" if chosen=="vip" else ""),195,390,23,purple)
  g.label(info[2],195,440,15,ink,true,310)
  if chosen=="vip": g.label("Nova • 50 daily coins • No breaks",195,476,15)
  var owned=chosen in data.orders or (chosen=="vip" and vip()) or (chosen.begins_with("world_") and "all_worlds" in data.orders)
  if not owned: g.button("purchase","Apply test • Pay nothing",43,540,304,56,gold)
  else: g.label("Already active",195,562,18,purple)
  g.button("catalogback","Back to family settings",43,620,304,48)
 elif screen=="gifts":
  g.label("Come back on seven days in a row",195,179,16)
  var claimed=p.daily.last==str(g.profile.day())
  var streak=int(p.daily.streak) if claimed or p.daily.last==str(g.profile.day()-1) else 0
  if not claimed and streak==7: streak=0
  for j in 7:
   var x=39+j%3*106 if j<6 else 39
   var y=212+floori(j/3.0)*99
   var w=98 if j<6 else 310
   g.card(x,y,w,83,g.GREEN if j<streak else (gold if j==streak and not claimed else white))
   g.label("Day "+str(j+1),x+w/2.0,y+22,14)
   g.coin(Vector2(x+w/2.0-19,y+54))
   g.label(g.profile.GIFTS[j]+(50 if vip() else 0),x+w/2.0+10,y+54,18)
  g.label("3 story wins • Cap     /     2 gifts • Lilac",195,534,14,g.MUTED)
  if claimed: g.label("Gift collected",195,592,19,purple)
  else: g.button("claim","Collect gift",40,566,310,53,gold)
  g.button("wheel","Free daily spin",40,639,310,55,purple,white)
 elif screen=="wheel":
  g.label("One free spin per day",195,182,16)
  var center=Vector2(195,374)
  g.dot(center,148,ink)
  for i in 8:
   var a=angle+i*TAU/8
   var poly=PackedVector2Array([center])
   for j in 17: poly.append(center+Vector2.UP.rotated(a+(j-8)*TAU/128)*142)
   g.draw_colored_polygon(poly,[gold,purple,g.GREEN,g.CORAL][i%4])
   var pt=center+Vector2.UP.rotated(a)*101
   g.label(config.wheel[i],pt.x,pt.y,22,ink if i%2==0 else white)
  g.dot(center,44,white)
  g.mascot(center,28,p.skin)
  g.draw_colored_polygon(PackedVector2Array([Vector2(177,214),Vector2(213,214),Vector2(195,254)]),ink)
  if data.last_spin<g.profile.day(): g.button("spin","Spin for free",42,571,306,58,gold)
  else: g.label("Spinning…" if angle<goal else ("+%d coins"%prize if prize else "Collected today"),195,601,24,purple)
  g.label("No paid spins • No extra attempts",195,687,14,g.MUTED)
 elif screen=="clip":
  g.label("Local demo • No advertiser",195,185,16)
  g.mascot(Vector2(195,332+sin(ad_age*5)*22),72,"bee")
  g.label("Follow the colours!",195,484,22)
  g.rect(49,532,292,10,ink,5)
  g.rect(49,532,292*minf(1,ad_age/4),10,gold,5)
  g.button("skip","Close" if ad_type=="break" else "Skip without reward",43,592,304,50)
 return true

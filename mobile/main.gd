extends "res://art.gd"
const Board=preload("res://board.gd")
const Profile=preload("res://profile.gd")
const Music=preload("res://audio.gd")
const TRIALS={10:"Honey hive",21:"Hidden colours",25:"Key hunt",41:"Linked pair",46:"Split colours",61:"Deep freeze",65:"Armour",100:"Final feast"}
const TOOLS=["mag","shd","x2","queen"]
const TITLES={"mag":"Magnet","shd":"Shield","x2":"2x coins","queen":"Queen"}
const APP_URL="" # Optional HTTPS root of the first-party service
var profile=Profile.new()
var family=preload("res://family.gd").new(self)
var audio=Music.new()
var levels=JSON.parse_string(FileAccess.get_file_as_string("res://levels.json"))
var guides=JSON.parse_string(FileAccess.get_file_as_string("res://guide.json"))
var board
var lv=1
var mode="story"
var screen="map"
var lobby=true
var sprint_time=0.0
var tremor=0.0
var tab="skin"
var page=0
var shelf=0
var friend=1
var stage_day=0
var twice=false
var guide=[]
var shielded=false
var helped=false
var expanded=false
var doubled=false
var earnings=0
var medals=0
var toast=""
var toast_time=0.0
var last_sound=0.0
var age=0.0
var pieces=[]
var flights=[]
var press=Vector2.ZERO
var grid_img: Image
var grid_texture: ImageTexture
var dirty=false
var entry=LineEdit.new()
var online_status=""
var rankings=[]
var busy=false
var confirm_load=false
var p:
 get: return profile.p
var world:
 get: return int(page/4.0) if screen=="map" else int((lv-1)/20.0)

func _ready():
 TranslationServer.set_locale("en")
 prepare_art()
 texture_filter=CanvasItem.TEXTURE_FILTER_NEAREST
 add_child(audio)
 audio.sfx=p.opt.sfx
 audio.music=p.opt.music
 get_viewport().size_changed.connect(fit)
 add_child(entry)
 entry.visible=false
 entry.alignment=HORIZONTAL_ALIGNMENT_CENTER
 entry.max_length=180
 entry.add_theme_font_size_override("font_size",15)
 entry.position=Vector2(38,300)
 entry.size=Vector2(314,46)
 fit()
 home()

func fit():
 var size=get_viewport_rect().size
 var safe=Rect2(Vector2.ZERO,size)
 if OS.get_name() in ["Android","iOS"]:
  var d=DisplayServer.get_display_safe_area()
  var physical=DisplayServer.screen_get_size()
  if d.size.x>0 and physical.x>0:
   var factor=size/Vector2(physical)
   safe=Rect2(Vector2(d.position)*factor,Vector2(d.size)*factor).intersection(safe)
 var ratio=minf(safe.size.x/390.0,safe.size.y/778.0)
 scale=Vector2.ONE*maxf(ratio,0.1)
 position=safe.get_center()-Vector2(195,422)*scale

func change(next):
 screen=next
 age=0
 highlight=""
 hit.clear()
 toast_time=0
 entry.visible=screen=="cloud" or screen=="host"
 if not entry.visible: entry.release_focus()
 queue_redraw()

func home():
 profile.refresh()
 family.refresh()
 page=floori((mini(100,int(p.level))-1)/5.0)
 friend=mini(100,int(p.level))
 board=null
 change("map")

func say(message):
 toast=message
 toast_time=2.25

func start(number,variant="story"):
 if variant=="story" and not family.allowed(int(number)):
  say("Clear the previous stage first")
  return
 if family.data.school: variant="trial"
 family.rewarded=false
 family.due=false
 lv=int(number)
 mode=variant
 stage_day=profile.day()
 board=Board.new(levels[lv-1],lv)
 grid_img=picture(lv,levels).get_image()
 grid_texture=ImageTexture.create_from_image(grid_img)
 guide=guides[lv-1] if mode=="story" and lv<=3 and not p.stars.has(str(lv)) else []
 pieces.clear()
 flights.clear()
 shielded=false
 helped=false
 expanded=false
 doubled=false
 last_sound=0
 change("play")
 if mode=="trial": change("rules")
 elif mode=="cup": say("Weekly Cup  /  no helpers")
 elif lv%10==0: say("Hive stage  /  +75 first clear")
 elif lv in [21,25,41,46,61,65,81]: change("rules")

func _notification(what):
 if what==NOTIFICATION_APPLICATION_PAUSED or what==NOTIFICATION_APPLICATION_FOCUS_OUT:
  if is_instance_valid(family): family.leave()
  if screen=="play": change("pause")
  if is_instance_valid(audio): audio.process_mode=Node.PROCESS_MODE_DISABLED
  if profile: profile.save()
 elif what==NOTIFICATION_APPLICATION_RESUMED or what==NOTIFICATION_APPLICATION_FOCUS_IN:
  if is_instance_valid(family): family.refresh()
  if is_instance_valid(audio): audio.process_mode=Node.PROCESS_MODE_INHERIT
 elif what==NOTIFICATION_WM_GO_BACK_REQUEST: back()

func back():
 if screen=="parent": family.cancel_gate()
 elif screen=="clip": family.end_clip(false)
 elif screen=="map" and not lobby:
  lobby=true
  home()
 elif screen=="map": get_tree().quit()
 elif screen=="play": change("pause")
 elif screen in ["rules","pause"]: change("play")
 elif screen in ["friend","cup","cloud"]: change("quests")
 elif screen=="host": cloud()
 else: home()

func pick(pos):
 for i in range(hit.size()-1,-1,-1):
  if hit[i][1].has_point(pos): return hit[i][0]
 return ""

func _unhandled_input(e):
 if e is InputEventKey and e.pressed and e.keycode==KEY_ESCAPE: back()
 if not e is InputEventMouseButton or e.button_index!=MOUSE_BUTTON_LEFT: return
 var pos=to_local(e.position)
 if e.pressed:
  press=pos
  highlight=pick(pos)
 else:
  var id=pick(pos)
  if abs(pos.x-press.x)>60 and screen in ["map","album"]:
   action("prev" if pos.x>press.x else "next")
  elif id!="" and id==highlight: action(id)
  highlight=""

func action(id):
 if id!="sound": audio.tone(70)
 var args=id.split(":")
 var key=args[0]
 var arg=args[1] if args.size()>1 else ""
 if family.action(key,arg): return
 if key in ["cloud","rank","scores","share"]:
  if family.data.school: say("Unavailable in classroom mode")
  else: family.protect(key)
  return
 match key:
  "trials": change("trials")
  "trial": start(int(arg),"trial")
  "sprint":
   sprint_time=0.0
   start(1,"sprint")
  "levels":
   lobby=false
   home()
  "lobby":
   lobby=true
   home()
  "play": start(mini(100,int(p.level)))
  "stage":
   if family.allowed(int(arg)): start(int(arg))
   else: say("Clear the previous stage first")
  "prev","next":
   var dir=1 if key=="next" else -1
   if screen=="map":
    lobby=false
    page=clampi(page+dir,0,19)
   elif screen=="album": shelf=clampi(shelf+dir,0,8)
  "go":
   if family.due and not family.quiet():
    family.begin_clip("break")
    return
   if mode=="sprint" and lv<3: start(lv+1,"sprint")
   elif mode=="story" and lv<100 and family.allowed(lv+1): start(lv+1)
   elif mode=="story": home()
   elif mode=="trial": change("trials")
   else: change("quests")
  "home":
   lobby=false
   home()
  "back": back()
  "pause","settings","rules","shop","cup","quests","album":
   if key=="album": shelf=0
   if key=="cup": rankings=[];online_status=""
   if key=="quests": profile.refresh()
   change(key)
  "resume": change("play")
  "retry": start(lv,mode)
  "continue":
   if mode!="cup" and not expanded:
    expanded=true
    board.extra_slot()
    change("play")
  "time": twice=not twice
  "box": choose(int(arg))
  "tool": helper(arg)
  "tab": tab=arg
  "buy":
   if arg in p.owned:
    if profile.purchase(arg,tab): say("Equipped!")
   elif family.data.school: say("No purchases in classroom mode")
   elif Profile.PRICES[arg]<0: say("Win 5 in a row" if arg=="jade" else "Master 25 stages")
   elif p.coins>=Profile.PRICES[arg]: family.protect("coins:"+tab+":"+arg)
   else: say("Collect more coins")
  "daily": start(profile.daily(),"daily")
  "round": start(int(arg),"cup")
  "gift": change("gifts")
  "chest": say(profile.treasure() if not family.data.school else "Classroom mode")
  "friend":
   if screen=="win": friend=lv
   change("friend")
  "join": start(friend,"friend")
  "digit":
   if arg=="del": friend=floori(friend/10.0)
   else: friend=int(arg) if friend*10+int(arg)>100 else friend*10+int(arg)
  "music":
   p.opt.music=not p.opt.music
   audio.music=p.opt.music
   profile.save()
  "sound":
   p.opt.sfx=not p.opt.sfx
   audio.sfx=p.opt.sfx
   audio.tone(81)
   profile.save()
  "host":
   if busy: return
   change("host")
   entry.secret=false
   entry.text=profile.sync.host
   entry.placeholder_text="https://your-server"
  "connect":
   var url=entry.text.strip_edges().trim_suffix("/")
   if not url.begins_with("https://") or url.length()<10 or " " in url:
    say("Enter an HTTPS address")
    return
   if url!=profile.sync.host:
    profile.sync={"token":"","rev":0,"host":url}
    profile.save()
   cloud()
  "copy":
   DisplayServer.clipboard_set(entry.text)
   say("Keep your recovery code private")
  "paste": entry.text=DisplayServer.clipboard_get().strip_edges()
  "save","load": online(key)

func choose(k):
 if board.state!="play": return
 var expected=board.moves.size()
 if guide.size()>expected and int(guide[expected])!=k:
  say("Tap the glowing box first")
  return
 var why=board.reason(k)
 if why!="":
  say(why)
  return
 for b in board.group(k):
  var pos=Vector2(61+89*b.col,705)
  for j in 4: flights.append([pos,-0.04*j,b.c,j])
 board.launch(k)
 toast_time=0

func helper(id):
 if mode=="sprint": return say("Sprint uses no helpers")
 if family.data.school or mode=="trial": return say("Practice uses no helpers")
 if mode=="cup": return say("No helpers in the Weekly Cup")
 if p.pu[id]<1: return say("Find more helpers in the shop")
 match id:
  "shd": return say("Auto shield adds a slot if stuck")
  "mag":
   if not board.magnet(): return say("No sleeping single box to return")
   helped=true
   guide=[]
   say("Sleeping box returned")
  "x2":
   if doubled: return
   doubled=true
   say("Double coins for this round")
  "queen":
   if board.queen_time>0: return
   board.queen_time=3.0
   helped=true
   say("Royal bugs eat every colour")
 p.pu[id]-=1
 profile.save()

func finish():
 medals=1 if expanded or shielded else (2 if helped else 3)
 earnings=profile.finish(mode,lv,medals,board.moves,doubled,stage_day)
 if mode=="sprint":
  profile.notice="Sprint %d/3   •   %.1f s"%[lv,sprint_time]
  if lv==3:
   var best=family.data.get("best",0.0)
   if best<=0 or sprint_time<best: family.data.best=sprint_time
   if family.data.get("sprint_day",-1)!=profile.day():
    family.data.sprint_day=profile.day()
    earnings=30
    p.coins+=30
   medals=3 if sprint_time<=60 else (2 if sprint_time<=90 else 1)
   profile.notice="%.1f s   •   Best %.1f s"%[sprint_time,family.data.best]
   profile.save()
 family.on_win()
 change("win")
 audio.tone(84)
 for k in 70:
  pieces.append([Vector2(195,312),Vector2(randf_range(-210,210),randf_range(-350,40)),randf_range(0.6,1.7),pal[k%8],true])

func _process(dt):
 family.tick(dt)
 tremor=maxf(0,tremor-dt)
 age+=dt
 clock+=dt
 toast_time-=dt
 for i in range(pieces.size()-1,-1,-1):
  var a=pieces[i]
  a[0]+=a[1]*dt
  a[1].y+=dt*420
  a[2]-=dt
  if a[2]<0: pieces.remove_at(i)
 for i in range(flights.size()-1,-1,-1):
  flights[i][1]+=dt
  if flights[i][1]>.36: flights.remove_at(i)
 if screen=="play":
  if mode=="sprint": sprint_time+=dt*(2 if twice else 1)
  board.tick(dt,twice)
  for event in board.events:
   var i=event[1]
   match event[0]:
    "eat":
     grid_img.set_pixel(i%board.n,floori(float(i)/board.n),Color.TRANSPARENT)
     dirty=true
     if pieces.size()<80:
      pieces.append([board.point(i)+Vector2(12,132),Vector2(randf_range(-35,35),-70),0.24,pal[event[2]],false])
     if clock-last_sound>.11:
      audio.tone(65+mini(17,int(board.combo/3.0)))
      last_sound=clock
    "clear":
     audio.tone(84)
     if p.opt.sfx and OS.get_name() in ["Android","iOS"]: Input.vibrate_handheld(16)
     for j in 9:
      pieces.append([Vector2(195,536),Vector2(randf_range(-110,110),randf_range(-180,0)),0.48,HONEY,true])
    "key": say("Golden key found!")
    "hive": say("Hive opened an extra slot!")
    "crack":
     tremor=0.14
     audio.tone(54)
  if dirty:
   grid_texture.update(grid_img)
   dirty=false
  if board.state=="win": finish()
  elif board.state=="stuck":
   if mode not in ["cup","trial","sprint"] and p.pu.shd>0 and not shielded:
    p.pu.shd-=1
    shielded=true
    board.extra_slot()
    profile.save()
    say("Shield saved you! Extra slot")
   else:
    if mode=="story":
     p.log.run=0
     profile.save()
    audio.tone(48)
    change("loss")
 queue_redraw()

func _draw():
 hit.clear()
 if screen=="map":
  RenderingServer.canvas_item_set_transform(get_canvas_item(),transform)
  draw_map()
 elif board and screen in ["play","win","loss","pause","rules"]:
  if tremor>0 and screen=="play" and p.opt.sfx:
   var shift=Vector2(sin(tremor*120),cos(tremor*100))*tremor*19
   RenderingServer.canvas_item_set_transform(get_canvas_item(),transform.translated(shift))
  else: RenderingServer.canvas_item_set_transform(get_canvas_item(),transform)
  draw_game()
 else: landscape(int(page/4.0))
 if screen not in ["map","play"]:
  hit.clear()
  draw_rect(Rect2(-400,-400,1200,1800),Color(0.055,0.06,0.18,0.65))
  if screen in ["win","loss","pause","rules"]: dialog()
  elif not family.draw(): journal()
 for a in pieces:
  if a[4]: star(a[0],5,a[3])
  else: draw_rect(Rect2(a[0],Vector2(4,4)),a[3])
 if toast_time>0:
  var y=186 if screen=="play" else 744
  rect(23,y,344,40,INK,20)
  label(toast,195,y+20,14,WHITE,true,326)
 if age<0.14:
  draw_rect(Rect2(-400,-400,1200,1800),Color(0.98,0.95,0.81,(1-age/0.14)*0.45))

func draw_lobby():
 label("BUG FEAST",195,158,48,INK)
 label("BUG FEAST",195,153,48,PAPER)
 card(144,186,102,31,PURPLE,15)
 label("N E X T",195,201,17,WHITE)
 var leap=absf(sin(clock*2))
 rect(128+leap*18,422,134-leap*36,13,Color(0.07,0.14,0.28,0.20),7)
 for side in [-1,1]:
  star(Vector2(195+side*121,288+12*sin(clock*3+side)),19,HONEY)
  star(Vector2(195+side*145,319+7*cos(clock*3+side)),8,PAPER)
  coin(Vector2(195+side*116,378+7*sin(clock*2+side)),14)
  for j in 3:
   dot(Vector2(195+side*(49+leap*(21+17*j)),426-leap*(6+j*5)),(7+j)*(1-leap),Color(1,1,1,0.55))
 mascot(Vector2(195,358-29*leap),65,p.skin,"happy",sin(clock*2)*0.1)
 button("play","PRACTICE" if family.data.school else "PLAY",55,463,280,73,CORAL,WHITE,35)
 draw_colored_polygon(PackedVector2Array([Vector2(83,486),Vector2(83,514),Vector2(104,500)]),PAPER)
 rect(95,556,200,32,INK,16)
 label("Level %d  •  %s"%[mini(100,int(p.level)),WORLDS[world]],195,572,14,WHITE,true,188)
 button("shop","Shop",24,625,100,51)
 button("levels","Map",136,625,118,51,PURPLE,WHITE,19)
 button("wardrobe","Heroes",266,625,100,51)
 button("trials","Try new stages",87,710,216,46,HONEY,INK,17)

func draw_map():
 landscape(world)
 button("settings","",16,54,45,41)
 for k in 3:
  line(Vector2(27,68+7*k),Vector2(50,68+7*k),INK,2)
  dot(Vector2(33+k%2*11,68+7*k),3.5,INK)
 button("shop","",74,54,100,41)
 coin(Vector2(92,75),10)
 label(str(int(p.coins)),134,75,15,INK,true,66)
 button("chest","",185,54,82,41)
 golden_key(Vector2(204,75),0.85)
 label("%d/3"%mini(3,int(p.keys)),239,75,15)
 button("gift","Gifts" if p.daily.last!=str(profile.day()) else "Spin",278,54,96,41,HONEY)
 if family.data.school: label("CLASSROOM",195,42,11,INK)
 if lobby:
  draw_lobby()
  return
 button("lobby","Home",16,192,66,41,WHITE,INK,14)
 var shade=Color("fff6d9")
 label("BUG FEAST NEXT",195,133,34,INK)
 label("BUG FEAST NEXT",195,129,34,shade)
 rect(89,155,212,26,INK,13)
 label("%02d   /   %s" % [world+1,WORLDS[world].to_upper()],195,168,13,WHITE)
 button("trials","Try new stages",91,192,208,41,HONEY,INK,17)
 var pts=[]
 for k in 5: pts.append(Vector2(195+97*sin(k*1.6+0.2),591-k*79))
 for k in 4:
  line(pts[k],pts[k+1],Color("48645d"),19)
  line(pts[k],pts[k+1],Color("fae2aa"),14)
  for j in range(1,6): dot(pts[k].lerp(pts[k+1],j/6.0),2,Color("ce9257"))
 for k in 5:
  var pos=pts[k]
  var num=page*5+k+1
  var current=num==mini(int(p.level),100)
  var locked=not family.allowed(num)
  var col=HONEY if current else (Color("c3d6d3") if locked else GREEN)
  if current:
   dot(pos,38+sin(clock*4)*2,Color(1,0.95,0.67,0.6))
   var side=1 if pos.x<235 else -1
   mascot(pos+Vector2(side*73,sin(clock*4)*4-9),29,p.skin,"happy",side*-0.12)
  card(pos.x-34,pos.y-22,68,44,col,21,5)
  label(num,pos.x,pos.y,21,INK)
  if locked: padlock(pos+Vector2(29,-13),0.9)
  if num%10==0: star(pos+Vector2(-30,-17),12,CORAL)
  if p.stars.has(str(num)):
   for j in 3: star(pos+Vector2((j-1)*15,21),9,HONEY if j<p.stars[str(num)] else MUTED)
  target("stage:"+str(num),pos.x-39,pos.y-28,78,56)
 if page>0: button("prev","<",15,406,44,44)
 if page<19: button("next",">",331,406,44,44)
 label("%d  -  %d     /     100"%[page*5+1,page*5+5],195,632,13,WHITE)
 button("play","PLAY   /   LEVEL %d"%mini(int(p.level),100),23,654,344,62,CORAL,WHITE,23)
 button("album","Album",23,735,102,49)
 button("quests","Challenges",134,735,122,49,PURPLE,WHITE)
 button("shop","Shop",265,735,102,49)
 button("wardrobe","Heroes",16,521,79,44,WHITE,INK,14)
 mascot(Vector2(54,490+sin(clock*5)*3),19,p.skin)
 if p.level==1:
  var bounce=6*sin(clock*5)
  draw_colored_polygon(PackedVector2Array([Vector2(42,623+bounce),Vector2(66,623+bounce),Vector2(54,640+bounce)]),HONEY)

func advice():
 if board.queen_time>0: return "Royal bugs  /  %ds" % ceili(board.queen_time)
 if board.slots.count(null)==0: return "Full tray  /  wait for a slot"
 if board.slots.count(null)==1: return "One slot left. Choose carefully!"
 if not guide.is_empty():
  if lv==1: return "Tap sky blue on the edge" if board.moves.is_empty() else "Follow the glowing box"
  return "Sleeping bugs wait for their colour" if lv==2 else "Keep room for a colour on the edge"
 var lines=rules()
 return lines[int(clock/4.0)%lines.size()] if lines else "Tap a front box to send its bugs"

func rules():
 var r=board.rule
 var lines=[]
 if r.get("mystery",false): lines.append("Hidden colours reveal at the front")
 if r.has("lock"): lines.append("Eat the key to unlock a box")
 if r.has("link"): lines.append("Linked boxes need two slots")
 if r.has("duo"): lines.append("Split boxes switch colours once")
 if r.has("ice"): lines.append("Clear two boxes to melt the ice")
 if r.has("armor"): lines.append("Armoured pixels take two bites")
 if r.has("hive"): lines.append("Eat the hive for an extra slot")
 return lines

func box(b,x,y,w,h,front,hidden=false):
 var col=Color("7c739d") if hidden else pal[b.c]
 card(x,y,w,h,col,9,3)
 if not hidden and b.has("next"): rect(x+w*0.51,y,w*0.49,h,pal[b.next.c],8)
 line(Vector2(x,y+h*0.28),Vector2(x+w,y+h*0.28),Color(0,0,0,0.17),2)
 var size=19 if front else 12
 var wide=minf(w-5,53 if front else 40)
 rect(x+(w-wide)*0.5,y+h*0.5-size*0.68,wide,size*1.36,WHITE,6)
 label("?" if hidden else str(b.left),x+w*0.5,y+h*0.5,size,INK,true,wide-2)
 if hidden: return
 var badge=Vector2(x+w-6,y+4)
 if b.c==board.rule.get("lock",-1) and not board.unlocked:
  dot(badge,11,HONEY)
  padlock(badge)
 elif b.c==board.rule.get("ice",-1) and board.done<2:
  dot(badge,12,Color("76e5ff"))
  for j in 3:
   var a=Vector2(0,9).rotated(j*PI/3)
   line(badge-a,badge+a,WHITE,2.5)
 elif board.linked(b):
  dot(badge,11,PURPLE)
  for j in [-1,1]: draw_arc(badge+Vector2(j*3,0),4,0,TAU,16,WHITE,1.8,true)

func draw_game():
 landscape(world,false)
 button("pause","II",14,53,45,42)
 rect(77,53,236,42,INK,20)
 var title={"sprint":"SPRINT","story":"LEVEL","cup":"CUP","daily":"DAILY","friend":"FRIEND","trial":"PRACTICE"}[mode]
 label(("SPRINT  %d/3    •    %.1f s"%[lv,sprint_time]) if mode=="sprint" else ("%s %d   /   %s"%[title,lv,levels[lv-1].e]),195,74,16,WHITE,true,215)
 button("time","2x",331,53,45,42,HONEY if twice else WHITE)
 rect(38,108,270,10,INK,5)
 var progress=1.0-float(board.left)/(board.n*board.n)
 if progress>0: rect(40,110,266*progress,6,HONEY,3)
 label("%d%%"%floori(progress*100),340,113,14,INK if world<3 else WHITE)
 var paint=Color(FRAMES.get(p.frame,"df9651"))
 card(12,132,366,366,paint,21,6)
 rect(26,146,338,338,INK,8)
 draw_rect(Rect2(30,150,330,330),PAPER)
 for i in 10:
  draw_rect(Rect2(30+33*i,150,16.5,330),Color(1,0.42,0.53,0.2))
  draw_rect(Rect2(30,150+33*i,330,16.5),Color(1,0.42,0.53,0.2))
 draw_texture_rect(grid_texture,Rect2(30,150,330,330),false)
 for j in range(1,board.n):
  var u=j*board.cell
  line(Vector2(30+u,150),Vector2(30+u,480),Color(0.13,0.12,0.22,0.14),0.65)
  line(Vector2(30,150+u),Vector2(360,150+u),Color(0.13,0.12,0.22,0.14),0.65)
 for i in board.armor:
  var xy=Vector2(12,132)+board.point(i)
  dot(xy,5,INK)
  line(xy-Vector2(2,1),xy+Vector2(2,1),WHITE,1.8)
 if board.rule.has("key") and not board.unlocked:
  var key=Vector2(12,132)+board.point(int(board.rule.key))
  dot(key,15,PAPER)
  golden_key(key)
 if board.rule.has("hive") and not board.hive:
  var hive_pos=Vector2(12,132)+board.point(int(board.rule.hive))
  dot(hive_pos,14,INK)
  for j in 3: rect(hive_pos.x-10+j*1.5,hive_pos.y+4-6*j,20-3*j,5,HONEY,3)
 rect(0,551,390,340,Color("92583d"),28)
 rect(120,512,150,50,Color("b8754a"),25)
 rect(163,525,64,22,Color("422838"),11)
 mascot(Vector2(64,530+sin(clock*5)*2),19,p.skin,"worry" if board.slots.count(null)<=1 else "happy")
 if board.combo>=5 and board.elapsed-board.last_bite<0.5:
  rect(286,516,84,30,INK,14)
  label("x%d"%board.combo,328,531,15,HONEY)
 for b in board.bugs:
  var orig=b.pos
  b.pos=orig+Vector2(12,132)
  beetle(b,clampf(board.cell*0.6,5.5,9),p.skin)
  b.pos=orig
 for i in 4:
  var id=TOOLS[i]
  var text=TITLES[id]+" "+str(int(p.pu[id]))
  if id=="x2" and doubled: text="2x active"
  button("tool:"+id,text,19+89*i,563,83,36,Color("ffdf84") if p.pu[id]>0 else Color("c9b397"),INK,12)
 var count=board.slots.size()
 rect(12,612,366,62,HONEY if board.slots.count(null)==1 else Color("553547"),14)
 var width=354.0/count
 for i in count:
  var x=18+i*width
  var b=board.slots[i]
  rect(x+2,618,width-4,49,Color("724c42"),9)
  if b:
   box(b,x+2,618,width-4,48,true)
   rect(x+6,658,(width-12)*b.left/b.n,4,INK,2)
   if not board.ready(b) and b.fly==0:
    dot(Vector2(x+6,620),10,INK)
    label("z",x+6,619,13,PAPER)
 label(advice(),195,690,14,PAPER)
 for k in 4:
  var col=board.cols[k]
  var x=19+k*89
  if col.is_empty():
   rect(x,709,83,42,Color("704339"),10)
   continue
  if guide.size()>board.moves.size() and k==int(guide[board.moves.size()]) and board.reason(k)=="":
   rect(x-4,704,91,53,HONEY.lightened(0.25+sin(clock*6)*0.22),13)
   var y=694+sin(clock*6)*6
   draw_colored_polygon(PackedVector2Array([Vector2(x+25,y-8),Vector2(x+58,y-8),Vector2(x+41,y+12)]),HONEY)
   star(Vector2(x+6,702),10,HONEY)
  for j in mini(3,col.size()):
   box(col[j],x,[709,759,786][j],83,[43,21,17][j],j==0,j>0 and board.rule.get("mystery",false))
  target("box:"+str(k),x,705,83,49)
 for a in flights:
  if a[1]<0: continue
  var u=a[1]/0.36
  var pos=a[0].lerp(Vector2(195,536),u)+Vector2((a[3]-2)*10,-18)*sin(u*PI)
  dot(pos,5,INK)
  dot(pos,3.5,pal[a[2]])

func dialog():
 card(24,174,342,500,PAPER,28,7)
 mascot(Vector2(195,177+sin(clock*4)*3),45,p.skin,"worry" if screen=="loss" else "happy")
 var title={"win":"Feast complete!","loss":"Sleepy bugs!","pause":"Take a break","rules":WORLDS[world]}[screen]
 label(title,195,269,27)
 if screen=="win":
  for k in 3: star(Vector2(144+51*k,325+abs(k-1)*6),25,HONEY if k<medals else Color("d3cdca"))
  label(levels[lv-1].e+"  /  +%d coins"%earnings,195,381,19)
  label(profile.notice if profile.notice else ("Mastered!" if medals==3 else "Try again without helpers"),195,410,15,MUTED)
  var go_label="Challenges"
  if mode=="story": go_label="Next stage" if lv<100 and family.allowed(lv+1) else "Map"
  if mode=="trial": go_label="Try new stages"
  if mode=="sprint" and lv<3: go_label="Next sprint puzzle"
  button("go",go_label,46,442,298,53,CORAL,WHITE)
  if mode=="story" and family.data.ads and not family.rewarded and not doubled and not family.data.school:
   button("ad:double","Optional clip • Double coins",46,510,298,44,HONEY)
  elif not family.data.school: button("friend","Challenge a friend",46,510,298,44)
  button("sprint" if mode=="sprint" else "retry","New sprint" if mode=="sprint" else "Replay",46,572,142,44)
  button("home","Map",202,572,142,44)
 elif screen=="loss":
  label("No box can eat from here.",195,340,18)
  label("Try revealing a different colour first.",195,376,15,MUTED)
  if not expanded and mode!="cup":
   if family.data.ads and not family.data.school and mode=="story": button("ad:retry","Optional clip • Extra slot",46,432,298,48,HONEY)
   else: button("continue","Open one extra slot",46,432,298,48,HONEY)
  button("retry","Try again",46,498,298,48,CORAL,WHITE)
  button("home","Map",46,564,298,44)
 else:
  var instructions=rules()
  if instructions.is_empty(): instructions=["Match a box to the outside colour.","Sleeping bugs wait for their colour.","Keep a slot free for the next box."]
  for k in instructions.size(): label(instructions[k],195,314+25*k,14,MUTED,true,304)
  button("resume","Let's play" if screen=="rules" else "Resume",46,504,298,46,CORAL,WHITE)
  button("retry","Restart",46,570,142,44)
  button("home","Map",202,570,142,44)

func journal():
 var title={"trials":"Try new stages","shop":"Feast Shop","album":"Picture album","settings":"Settings","friend":"Play a friend","cup":"Weekly Cup","cloud":"Cloud saves","host":"Server address","quests":"Challenges"}[screen]
 card(15,84,360,664,PAPER,26,7)
 label(title,195,127,26)
 button("back","<",30,105,41,38,WHITE)
 var l=p.log
 match screen:
  "trials":
   label("Practice without changing your story progress.",195,172,14,MUTED)
   var index=0
   for number in TRIALS:
    var x=33+index%2*166
    var y=202+floori(index/2.0)*130
    card(x,y,158,116,WHITE,17)
    draw_texture_rect(picture(number,levels),Rect2(x+45,y+8,68,68),false)
    rect(x+6,y+7,35,23,PURPLE,10)
    label(number,x+23,y+18,13,WHITE)
    label(TRIALS[number],x+79,y+95,15)
    target("trial:"+str(number),x,y,158,119)
    index+=1
  "settings":
   mascot(Vector2(195,232),47,p.skin)
   button("music","Music   /   "+("On" if p.opt.music else "Off"),40,315,310,53)
   button("sound","Sound & haptics   /   "+("On" if p.opt.sfx else "Off"),40,388,310,53)
   button("parents","Grown-ups",40,461,310,53,HONEY)
   if not family.data.school: button("cloud","Cloud saves",40,602,310,44)
   label("Your progress is saved on this device.",195,568,14,MUTED)
   label("BUG FEAST    /    FAMILY",195,673,13,MUTED)
  "album":
   label("%d of 100 pictures"%p.stars.size(),195,169,15,MUTED)
   for i in 12:
    var num=shelf*12+i+1
    if num>100: break
    var x=32+i%3*112
    var y=203+floori(i/3.0)*111
    rect(x,y,102,102,Color("ebe2d3"),13)
    if str(num) in p.stars:
     draw_texture_rect(picture(num,levels),Rect2(x+15,y+6,72,72),false)
     label(levels[num-1].e,x+51,y+89,12,INK,true,96)
     target("stage:"+str(num),x,y,102,102)
    else:
     padlock(Vector2(x+51,y+37),1.6)
     label(num,x+51,y+73,15,MUTED)
   if shelf>0: button("prev","<",37,666,68,42)
   label("%d of 9"%(shelf+1),195,688,15)
   if shelf<8: button("next",">",285,666,68,42)
  "shop":
   coin(Vector2(155,174))
   label(str(int(p.coins)),208,174,16,INK,true,80)
   for j in 3:
    var key=["skin","frame","pu"][j]
    button("tab:"+key,["Bugs","Frames","Helpers"][j],31+j*111,204,105,40,PURPLE if key==tab else WHITE,WHITE if key==tab else INK,14)
   var ids={"skin":SKINS.keys(),"frame":FRAMES.keys(),"pu":TOOLS}[tab]
   ids=ids.filter(func(k): return Profile.PRICES[k]>=0 or k in p.owned or k in ["jade","aurora"])
   for j in ids.size():
    var id=ids[j]
    var x=34+j%2*165
    var y=264+floori(j/2.0)*80
    var owned=id in p.owned
    var equipped=tab!="pu" and p[tab]==id
    card(x,y,156,70,Color("bcf1da") if equipped else WHITE,15)
    if tab=="skin": mascot(Vector2(x+27,y+35),18,id)
    elif tab=="frame":
     rect(x+9,y+16,39,39,Color(FRAMES[id]),7)
     rect(x+15,y+22,27,27,PAPER,4)
    else:
     dot(Vector2(x+28,y+41),20,HONEY)
     label(int(p.pu[id]),x+28,y+41,15)
    label(TITLES.get(id,id.capitalize()),x+101,y+21,14,INK,true,99)
    var msg=str(Profile.PRICES[id])+" coins"
    if owned: msg="Equipped" if equipped else "Use"
    elif Profile.PRICES[id]<0: msg="5-win streak" if id=="jade" else "25 perfect"
    label(msg,x+101,y+48,13,MUTED,true,94)
    target("buy:"+id,x,y,156,74)
   if tab=="pu":
    for i in 4: label(["Magnet returns one sleeping box.","Shield opens a slot when stuck.","2x coins doubles your next reward.","Queen eats all colours for 3 seconds."][i],195,516+i*33,15,MUTED)
   elif tab=="skin" and ids.size()<11: label("Three story wins unlock the cap.",195,708,14,MUTED)
  "quests":
   label("WIN STREAK    "+str(int(l.run)),195,176,16,PURPLE)
   rect(34,206,322,110,Color("e1eee3"),15)
   label("Daily    /    Clear 3 different stages",195,228,14)
   label("%d / 3    +45 coins"%mini(3,l.wins.size()),195,250,13,MUTED)
   label("Weekly    /    Master 7 stages",195,276,14)
   label("%d / 7    +150 coins"%mini(7,l.perfect.size()),195,298,13,MUTED)
   button("daily","Daily puzzle   /   "+("Done" if l.daily else "+60"),40,350,310,54,CORAL,WHITE)
   button("cup","Weekly Cup    %d/7"%l.cup.size(),40,423,310,54,PURPLE,WHITE)
   button("friend","Play a friend",40,496,310,54)
   if not family.data.school:
    button("sprint","3-puzzle sprint   /   "+("Done" if family.data.get("sprint_day",-1)==profile.day() else "+30"),40,569,310,54,HONEY)
    label("3 stars in 60s • 2 in 90s • Finish for 1",195,660,15,MUTED)
    if family.data.has("best"): label("Best %.1f s"%family.data.best,195,693,15,PURPLE)
   else: label("Classroom practice • All levels open",195,606,15,MUTED)
  "friend":
   label("Choose a stage or enter its number.",195,190,15,MUTED)
   label("BF-%03d"%friend,195,247,36,PURPLE)
   for j in 12:
    var k=["1","2","3","4","5","6","7","8","9","del","0","copy"][j]
    button("share" if k=="copy" else "digit:"+k,k.capitalize(),45+j%3*104,302+floori(j/3.0)*62,92,47)
   if friend>=1 and friend<=100: button("join","Play stage %d"%friend,44,581,302,54,CORAL,WHITE)
   label("Only story stages unlock the map.",195,686,14,MUTED)
  "cup":
   label("Seven stages. No helpers. One point each.",195,183,14,MUTED)
   var ids=profile.rounds()
   for j in 7:
    var num=ids[j]
    button("round:"+str(num),"Stage "+str(num),38+j%2*163,223+floori(j/2.0)*56,150,41,GREEN if l.cup.has(str(num)) else WHITE)
   label("%d / 7"%l.cup.size(),278,413,18,PURPLE)
   button("rank","Submit score",38,473,150,44,CORAL,WHITE,14)
   button("scores","Standings",201,473,150,44,WHITE,INK,14)
   label(online_status if online_status else "Starts Monday  /  UTC",195,546,13,MUTED,true,320)
   for j in mini(5,rankings.size()): label("%d   %s    %d / 7"%[j+1,rankings[j].name,rankings[j].points],195,576+22*j,13)
   button("cloud","Cloud setup",102,689,186,37,WHITE,INK,14)
  "cloud","host":
   var setup=screen=="host"
   label("Use your own Bug Feast server." if setup else "Keep your recovery code private.",195,207,16)
   label("HTTPS required. A new server" if setup else "Anyone with it can access your save.",195,236,14,MUTED)
   label("uses a separate recovery code." if setup else "Restore replaces local progress.",195,258,14,MUTED)
   if setup:
    button("connect","Use this server",38,394,314,48,PURPLE,WHITE)
   else:
    button("copy","Copy code",38,367,149,42)
    button("paste","Paste code",203,367,149,42)
    button("save","Back up now",38,435,314,46,PURPLE,WHITE)
    button("load","Confirm restore" if confirm_load else "Restore",38,500,314,46,CORAL if confirm_load else WHITE)
    button("host","Configure server",38,566,314,46)
   label(online_status,195,671,14,MUTED,true,321)

func cloud():
 change("cloud")
 entry.secret=true
 entry.placeholder_text="Recovery code"
 entry.text=profile.sync.token
 confirm_load=false
 online_status="Offline until a server is set" if profile.sync.host=="" and APP_URL=="" else "Manual cloud backup"

func request_api(path,body={},token=""):
 var host=profile.sync.host if profile.sync.host!="" else APP_URL
 if not host.begins_with("https://"):
  online_status="Set up an HTTPS server in Cloud saves"
  return {}
 var service=HTTPRequest.new()
 service.timeout=15.0
 service.max_redirects=0
 add_child(service)
 var headers=PackedStringArray(["Content-Type: application/json"])
 if token!="": headers.append("Authorization: Bearer "+token)
 var status=service.request(host+"/api/"+path,headers,HTTPClient.METHOD_POST,JSON.stringify(body))
 if status!=OK:
  service.queue_free()
  online_status="Could not reach server"
  return {}
 var result=await service.request_completed
 service.queue_free()
 if result[1] not in [200,201]:
  online_status={409:"A newer backup exists. Restore it first.",401:"Check your recovery code.",422:"No verified rounds yet."}.get(result[1],"Server unavailable. Progress kept locally.")
  return {}
 var data=JSON.parse_string(result[3].get_string_from_utf8())
 return data if data is Dictionary else {}

func online(key):
 if busy: return
 if key=="load" and not confirm_load:
  confirm_load=true
  online_status="Tap again to replace local progress"
  return
 confirm_load=false
 busy=true
 online_status="Connecting..."
 var token=profile.sync.token
 var scene=screen
 if key in ["save","rank"] and token=="":
  var result=await request_api("new")
  if not result.has("key"):
   busy=false
   return
  token=result.key
  profile.sync.token=token
  profile.save()
  if screen=="cloud": entry.text=token
 if screen!=scene:
  busy=false
  return
 if key=="save":
  var saved=await request_api("save",{"save":p,"rev":profile.sync.rev},token)
  if saved.has("rev"):
   profile.sync.rev=saved.rev
   profile.save()
   online_status="Saved. Keep a copy of your code."
 elif key=="load":
  token=entry.text.strip_edges()
  var res=await request_api("load",{},token)
  if screen=="cloud" and res.has("save"):
   if profile.valid(res.save):
    profile.apply_save(res.save)
    profile.sync.token=token
    profile.sync.rev=res.rev
    profile.refresh()
    profile.save()
    audio.sfx=p.opt.sfx
    audio.music=p.opt.music
    home()
    say("Progress restored")
   else: online_status="No compatible backup found"
 else:
  var result=await request_api("score",{"week":profile.week(),"rounds":p.log.cup},token) if key=="rank" else await request_api("ranks")
  if result.has("top"):
   rankings=result.top
   online_status="You: "+str(result.me) if result.get("me") else "Weekly standings"
 busy=false

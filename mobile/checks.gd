extends SceneTree
var scene
var failed=false
func _init():
 call_deferred("exercise")

func check(value,what):
 if not value:
  printerr("Failed: ",what)
  failed=true

func show_frame():
 await process_frame
 await process_frame

func exercise():
 scene=load("res://main.tscn").instantiate()
 var path="user://qa-%d.json"%Time.get_ticks_usec()
 scene.profile=preload("res://profile.gd").new(path)
 scene.family=preload("res://family.gd").new(scene)
 root.add_child(scene)
 await show_frame()
 check(scene.pick(Vector2(190,502))=="play","home play")
 scene.action("levels")
 await show_frame()
 check(scene.pick(Vector2(190,681))=="play","map hit targets")
 scene.action("trials")
 await show_frame()
 check(scene.pick(Vector2(80,380))=="trial:25","key hunt button")
 scene.action("trial:25")
 await show_frame()
 check(scene.screen=="rules" and scene.board.rule.has("lock"),"practice intro")
 scene.action("resume")
 await show_frame()
 scene.action("home")
 for cmd in ["settings","home","shop","tab:frame","tab:pu","home","album","next","prev","home","quests","friend","digit:2","join","pause","resume","home","quests","cup","cloud","host","back","home"]:
  scene.action(cmd)
  await show_frame()
 scene.home()
 scene.action("parents")
 await show_frame()
 check(scene.screen=="parent","private catalog")
 scene.action("gate:ok")
 check(scene.screen=="map","wrong answer closes gate")
 scene.action("parents")
 scene.family.expires=Time.get_ticks_msec()-1
 scene.family.tick(0.1)
 check(scene.screen=="map" and scene.family.pending=="","expired action cleared")
 scene.action("parents")
 scene.family.leave()
 check(scene.screen=="map" and scene.family.expected=="","background cancels parent gate")
 scene.action("parents")
 solve()
 await show_frame()
 check(scene.screen=="family","adult entry")
 scene.action("offer:coins_500")
 await show_frame()
 scene.action("purchase")
 check(scene.p.coins==0 and scene.screen=="parent","order requires its own gate")
 solve()
 check(scene.p.coins==500,"demo currency")
 scene.action("gate:ok")
 check(scene.p.coins==500,"gate is one use")
 scene.action("shop")
 scene.action("tab:skin")
 scene.action("buy:bee")
 check(scene.p.coins==500,"coin payment waits")
 solve()
 check(scene.p.coins==350 and scene.p.skin=="bee","payment applied once")
 scene.action("gift")
 await show_frame()
 scene.action("claim")
 scene.action("claim")
 check(scene.p.coins==370,"daily once")
 scene.action("wheel")
 await show_frame()
 scene.action("spin")
 var total=scene.p.coins
 scene.action("spin")
 check(total==scene.p.coins and total>370,"one free spin")
 scene.family.grant("world_3")
 check(scene.family.allowed(41) and not scene.family.allowed(42) and scene.p.level==1,"world shortcut")
 scene.family.data.ads=true
 scene.start(1)
 for i in 4: scene.family.on_win()
 check(scene.family.due,"four story wins")
 scene.change("win")
 scene.earnings=20
 scene.action("ad:double")
 await show_frame()
 scene.action("skip")
 check(scene.p.coins==total,"no skipped reward")
 scene.action("ad:double")
 for i in 42: scene.family.tick(0.1)
 check(scene.p.coins==total+20,"reward after complete clip")
 scene.action("ad:double")
 check(scene.screen=="win","no duplicate clip")
 scene.family.grant("no_ads")
 check(scene.family.quiet(),"quiet option")
 scene.family.grant("vip")
 check(scene.family.vip() and scene.p.skin=="nova","VIP")
 scene.family.data.vip=0
 scene.family.refresh()
 check(scene.p.skin=="classic" and not "nova" in scene.p.owned,"VIP expiry")
 scene.family.data.school=true
 scene.start(96)
 check(scene.mode=="trial","classroom practice")
 scene.family.data.school=false
 scene.home()
 scene.action("sprint")
 for n in [1,2,3]:
  check(scene.mode=="sprint" and scene.lv==n,"sprint order")
  scene.sprint_time=n*19
  scene.finish()
  await show_frame()
  scene.action("go")
 check(scene.family.data.best==57 and scene.earnings==30 and scene.medals==3,"sprint reward")
 scene.action("sprint")
 scene.sprint_time=97
 scene.start(3,"sprint")
 scene.finish()
 check(scene.family.data.best==57 and scene.earnings==0 and scene.medals==1,"sprint replay")
 scene.home()
 scene.p.level=100
 for lv in [1,2,3,10,21,25,41,46,61,65,81,84,100]:
  scene.start(lv)
  await show_frame()
  if scene.screen=="rules": scene.action("resume")
  await show_frame()
  check(scene.screen=="play","play "+str(lv))
  if lv==1:
   scene.choose(0)
   check(scene.board.moves.is_empty(),"tutorial rejects non-edge box")
   scene.choose(2)
   check(scene.board.moves.size()==1,"tutorial points to sky blue")
  scene.action("time")
  scene.action("pause")
  await show_frame()
  scene.action("home")
 scene.start(78,"friend")
 scene.board.state="stuck"
 await show_frame()
 scene.change("loss")
 await show_frame()
 scene.change("win")
 await show_frame()
 scene.free()
 DirAccess.remove_absolute(ProjectSettings.globalize_path(path))
 print("Native navigation and screen checks completed")
 quit(1 if failed else 0)

func solve():
 var answer=scene.family.expected
 for ch in answer: scene.action("gate:"+ch)
 scene.action("gate:ok")

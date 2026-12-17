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
 root.add_child(scene)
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
 print("Native navigation and screen checks completed")
 quit(1 if failed else 0)

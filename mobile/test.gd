extends SceneTree
const Board=preload("res://board.gd")
func _init():
 var levels=JSON.parse_string(FileAccess.get_file_as_string("res://levels.json"))
 var routes=JSON.parse_string(FileAccess.get_file_as_string(ProjectSettings.globalize_path("res://")+"../build/paths.json"))
 if not routes or routes.size()!=100:
  printerr("Missing solution paths")
  quit(1)
  return
 var first=Board.new(levels[0],1)
 first.launch(2)
 first.tick(1.0/60)
 var flight=first.bugs[0]
 if flight.speed<260 or flight.speed>340 or first.bugs.size()!=2 or abs(first.slots[0].cool+1.0/60-8.0/397)>0.00001:
  printerr("Original speed changed")
  quit(1)
  return
 for pass_no in 2:
  for i in levels.size():
   var board=Board.new(levels[i],i+1)
   var route=routes[i]
   for frame in range(60*240):
    if board.state!="play": break
    if frame%18==0 and board.moves.size()<route.size():
     board.launch(int(route[board.moves.size()]))
    board.tick(1.0/60,pass_no==1)
   if board.state!="win" or board.left or not board.armor.is_empty():
    printerr("Unsolved ",i+1," ",board.moves," left ",board.left)
    quit(1)
    return
   if i in [0,39,76,99]: print("Level ",i+1," x",pass_no+1," game time ",board.elapsed)
 print("All 100 native levels won without helpers at 1x and manual 2x")
 quit()

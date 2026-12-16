extends SceneTree
const Profile=preload("res://profile.gd")
var path="user://test-profile-%d-%d.json" % [OS.get_process_id(),Time.get_ticks_usec()]
var failed=false

func check(ok):
 if not ok:
  failed=true
  print_stack()

func _init():
 var pr=Profile.new(path)
 var today=pr.day()
 check(pr.claim()==20)
 check(Profile.new(path).claim()==0)
 for i in range(1,26):
  pr=Profile.new(path)
  pr.finish("story",i,3,[0,1,2],false,today)
  check(pr.p.level==i+1 and pr.p.stars.size()==i and pr.p.keys==i)
 check('jade' in pr.p.owned and 'aurora' in pr.p.owned)
 pr=Profile.new(path)
 check(pr.p.log.weekly and pr.p.log.claimed)
 pr.finish("story",25,3,[],false,today)
 check(pr.p.keys==25 and pr.p.log.wins.size()==25)
 var amt=pr.p.coins
 check(pr.purchase("gold","frame") and Profile.new(path).p.coins==amt-500)
 pr.treasure()
 check(Profile.new(path).p.keys==22)
 check(pr.finish("daily",pr.daily(),3,[],false,today)==60)
 check(Profile.new(path).finish("daily",pr.daily(),3,[],false,today)==0)
 var cup=pr.rounds()
 for n in cup:
  check(pr.finish("cup",n,3,[0,1,2],false,today)==25)
  check(Profile.new(path).finish("cup",n,3,[0,1,2],false,today)==0)
 check(Profile.new(path).p.log.cup.size()==7 and Profile.new(path).p.level==26)
 DirAccess.remove_absolute(ProjectSettings.globalize_path(path))
 if not failed: print("Save checks passed after 25 reloads, all quests and cup rounds")
 quit(1 if failed else 0)

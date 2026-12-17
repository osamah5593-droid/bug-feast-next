extends SceneTree
func _init(): call_deferred("run")
func game(path):
 var g=load("res://main.tscn").instantiate()
 g.profile=preload("res://profile.gd").new(path)
 g.family=preload("res://family.gd").new(g)
 root.add_child(g)
 return g
func run():
 var path="user://regression-%d.json"%Time.get_ticks_usec()
 var g=game(path)
 g.family.grant("vip")
 var amount=0
 for i in 7:
  if i>0: g.p.daily.last=str(g.profile.day()-1)
  g.family.daily()
  amount+=int(g.profile.GIFTS[i])+50
  g.family.daily()
  assert(g.p.coins==amount and g.family.data.days==i+1)
 assert("lilac" in g.p.owned)
 g.family.grant("all_worlds")
 g.family.grant("sunset")
 g.family.data.ads=true
 g.family.spin()
 var total=g.p.coins
 g.free()
 g=game(path)
 assert(g.family.data.days==7 and g.p.coins==total and g.family.vip())
 assert(g.p.skin=="peach" and g.p.frame=="sunset")
 assert(g.family.allowed(21) and g.family.allowed(81) and not g.family.allowed(82))
 g.family.spin()
 assert(g.p.coins==total)
 g.start(1)
 g.change("loss")
 g.family.begin_clip("retry")
 for i in 41: g.family.tick(0.1)
 assert(g.expanded and g.screen=="play" and g.family.rewarded)
 g.family.data.vip=0
 g.start(1)
 g.change("win")
 for i in 4: g.family.on_win()
 g.p.level=2
 g.action("go")
 assert(g.screen=="clip")
 g.action("skip")
 assert(g.screen=="play" and g.lv==2)
 g.p.keys=3
 var count=g.p.pu.mag
 g.profile.treasure()
 assert(g.p.pu.mag==count+1 and g.p.coins==total+90 and g.p.keys==0)
 g.free()
 DirAccess.remove_absolute(ProjectSettings.globalize_path(path))
 print("7-day VIP rewards, restore, cosmetics, world starts, spin limit, rewarded continue, fourth break and deterministic chest passed")
 quit()

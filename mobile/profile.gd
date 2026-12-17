extends RefCounted
var family={}
var save_path: String
const PRICES={"cap":-1,"lilac":-1,"nova":-1,"peach":-1,"sunset":-1,"classic":0,"bee":150,"star":250,"ninja":300,"crown":400,"jade":-1,"aurora":-1,
 "wood":0,"ocean":200,"candy":200,"mint":250,"night":300,"gold":500,
 "mag":60,"shd":80,"x2":50,"queen":110}
const GIFTS=[20,30,40,50,60,80,150]
var p={"level":1,"coins":0,"keys":0,"stars":{},"owned":["classic","wood"],"skin":"classic","frame":"wood",
 "pu":{"mag":1,"shd":1,"x2":1,"queen":1},"opt":{"sfx":true,"music":true},
 "daily":{"last":"","streak":0},"log":{"run":0}}
var sync={"token":"","rev":0,"host":""}
var notice=""

func _init(path="user://feast-v3.json"):
 save_path=path
 if FileAccess.file_exists(save_path):
  var saved=JSON.parse_string(FileAccess.get_file_as_string(save_path))
  if saved is Dictionary and valid(saved.get("save")):
   family=saved.get("family",{})
   apply_save(saved.save)
   sync.merge(saved.get("sync",{}),true)
 refresh()

func apply_save(data):
 # JSON numbers load as floats. Collection lookups for stage and star counts use integers.
 p=data
 for key in p.stars: p.stars[key]=int(p.stars[key])
 for key in ["wins","perfect"]:
  p.log[key]=p.log[key].map(func(stage): return int(stage))

func valid(data):
 if not data is Dictionary: return false
 for k in p:
  if not data.has(k): return false
  if typeof(p[k])!=typeof(data[k]) and not (typeof(p[k]) in [TYPE_INT,TYPE_FLOAT] and typeof(data[k]) in [TYPE_INT,TYPE_FLOAT]): return false
 if data.level<1 or data.level>101 or not data.skin in PRICES or not data.frame in PRICES: return false
 for k in ["mag","shd","x2","queen"]:
  if not data.pu.has(k): return false
 if not data.log.get("wins") is Array or not data.log.get("perfect") is Array or not data.log.get("cup") is Dictionary: return false
 return data.opt.has_all(["sfx","music"]) and data.daily.has_all(["last","streak"]) and data.log.has_all(["run","day","week","wins","perfect","cup","daily","weekly","claimed"])

func save():
 var f=FileAccess.open(save_path+".tmp",FileAccess.WRITE)
 if not f: return false
 f.store_string(JSON.stringify({"save":p,"sync":sync,"family":family}))
 f.close()
 return DirAccess.rename_absolute(ProjectSettings.globalize_path(save_path+".tmp"),ProjectSettings.globalize_path(save_path))==OK

func day():
 return floori(Time.get_unix_time_from_system()/86400.0)
func week():
 return floori((day()+3)/7.0)
func daily():
 return 1+(day()*37+19)%100
func rounds():
 var ids=[]
 for i in 7: ids.append(1+(week()*23+i*37)%100)
 return ids

func refresh():
 var logbook=p.log
 if logbook.get("day",-1)!=day():
  logbook.merge({"day":day(),"daily":false,"wins":[],"claimed":false},true)
 if logbook.get("week",-1)!=week():
  logbook.merge({"week":week(),"perfect":[],"cup":{},"weekly":false},true)

func claim():
 if p.daily.last==str(day()): return 0
 p.daily.streak=int(p.daily.streak)%7+1 if p.daily.last==str(day()-1) else 1
 p.daily.last=str(day())
 var amount=GIFTS[int(p.daily.streak)-1]
 p.coins+=amount
 save()
 return amount

func treasure():
 if p.keys<3: return "Collect three keys for a chest"
 p.keys-=3
 var type="mag"
 var bonus=90
 p.pu[type]+=1
 p.coins+=bonus
 save()
 return "+%d coins and one %s" % [bonus,{"mag":"magnet","shd":"shield","x2":"coin boost","queen":"royal bug"}[type]]

func purchase(id,tab):
 if not tab in ["skin","frame","pu"] or (tab=="pu")!=p.pu.has(id): return false
 if tab=="frame" and id not in ["wood","ocean","mint","gold","night","candy","sunset"]: return false
 if tab=="skin" and id not in ["classic","bee","star","ninja","crown","jade","aurora","cap","lilac","peach","nova"]: return false
 if not id in PRICES: return false
 if not id in p.owned:
  if PRICES[id]<0 or p.coins<PRICES[id]: return false
  p.coins-=PRICES[id]
  if tab=="pu": p.pu[id]+=1
  else: p.owned.append(id)
 if tab!="pu": p[tab]=id
 save()
 return true

func finish(mode,lv,stars,moves,doubled,started):
 refresh()
 var l=p.log
 var gain=0
 notice=""
 if mode=="story":
  var prev=int(p.stars.get(str(lv),0))
  p.stars[str(lv)]=maxi(stars,prev)
  while p.level<=100 and p.stars.has(str(int(p.level))): p.level+=1
  if stars==3 and prev<3:
   p.keys+=1
   notice="New gold key!"
  gain=5+maxi(0,stars-prev)*10+floori(lv/10.0)*5
  if prev==0 and lv%10==0:
   gain+=75
   notice="Hive bonus +75"
  l.run+=1
  if not lv in l.wins: l.wins.append(lv)
  if stars==3 and not lv in l.perfect: l.perfect.append(lv)
  if l.wins.size()>=3 and not l.claimed:
   l.claimed=true
   gain+=45
   notice="Daily quest +45"
  if l.perfect.size()>=7 and not l.weekly:
   l.weekly=true
   gain+=150
   notice="Weekly quest +150"
  if l.run>=5 and not "jade" in p.owned:
   p.owned.append("jade")
   notice="Jade unlocked!"
  if p.stars.values().count(3)>=25 and not "aurora" in p.owned:
   p.owned.append("aurora")
   notice="Aurora unlocked!"
 elif mode=="daily" and started==day() and not l.daily:
  gain=60
  l.daily=true
  notice="Daily puzzle complete"
 elif mode=="cup" and floori((started+3)/7.0)==week() and not l.cup.has(str(lv)):
  gain=25
  l.cup[str(lv)]=moves.duplicate()
  notice="Cup score: %d / 7" % l.cup.size()
 if doubled: gain*=2
 p.coins+=gain
 save()
 return gain

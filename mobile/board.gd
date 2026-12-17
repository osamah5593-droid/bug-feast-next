extends RefCounted
# Game coordinates match the original 390-point phone. Rendering scales independently.
const WIDTH = 366.0
const NEST = Vector2(183, 404.48)
var n: int
var grid := PackedInt32Array()
var left: int
var cell: float
var cols := []
var slots := []
var rule: Dictionary
var armor := {}
var moves := []
var done := 0
var unlocked := false
var hive := false
var queen_time := 0.0
var queen_cool := 0.0
var blocked := 0.0
var freeze := 0.0
var elapsed := 0.0
var combo := 0
var last_bite := -1.0
var bugs := []
var events := []
var edge := []
var revealed := PackedByteArray()
var totals := {}
var rng := RandomNumberGenerator.new()
var state := "play"

static func unpack(s: String) -> PackedInt32Array:
 var a := PackedInt32Array()
 var count := 0
 var color := -1
 for i in range(s.length()+1):
  var ch := s.unicode_at(i) if i<s.length() else 65
  if ch>=65:
   if color>=0:
    for j in maxi(1,count): a.append(color)
   color=ch-65
   count=0
  else: count=count*10+ch-48
 return a

func _init(level: Dictionary, number: int):
 rng.seed=number*7919+13
 n=int(level.N)
 cell=(WIDTH-36.0)/n
 grid=unpack(level.g)
 left=grid.size()
 assert(left==n*n)
 rule=level.rule
 for i in rule.get("armor",[]): armor[int(i)]=true
 slots.resize(int(level.s))
 for col in level.c:
  var queue=[]
  for a in col:
   var b={"c":int(a[0]),"n":int(a[1]),"left":int(a[1]),"col":cols.size(),"cool":0.0,"fly":0}
   queue.append(b)
   b.linked=a.size()>2 and a[2]=="link"
   totals[b.c]=totals.get(b.c,0)+b.n
  cols.append(queue)
 if rule.has("duo"):
  var q=cols[int(rule.duo[0])]
  var index=int(rule.duo[1])
  q[index].next=q.pop_at(index+1)
 revealed.resize(left)
 for i in 24: edge.append({})
 for i in n:
  expose(i)
  expose(left-1-i)
  expose(i*n)
  expose(i*n+n-1)

func expose(i: int):
 if revealed[i]: return
 revealed[i]=1
 edge[grid[i]][i]=true

func point(i: int) -> Vector2:
 return Vector2(18+(i%n+0.5)*cell,18+(floori(float(i)/n)+0.5)*cell)

func linked(b) -> bool:
 return b!=null and b.linked

func group(k: int) -> Array:
 if k<0 or k>=cols.size() or cols[k].is_empty(): return []
 var b=cols[k][0]
 if not linked(b): return [b]
 var pair=[]
 for col in cols:
  if not col.is_empty() and linked(col[0]): pair.append(col[0])
 return pair if pair.size()==2 else []

func reason(k: int) -> String:
 var boxes=group(k)
 if boxes.is_empty(): return "No box available"
 if slots.count(null)<boxes.size(): return "Linked boxes need two slots" if boxes.size()==2 else "Tray full. Wait for a slot."
 for b in boxes:
  if b.c==rule.get("lock",-1) and not unlocked: return "Find the golden key first"
  if b.c==rule.get("ice",-1) and done<2: return "Clear two boxes to thaw the ice"
 return ""

func launch(k: int) -> bool:
 if state!="play" or reason(k)!="": return false
 for b in group(k):
  cols[b.col].pop_front()
  slots[slots.find(null)]=b
 moves.append(k)
 blocked=0
 return true

func ready(b) -> bool:
 return b!=null and not edge[b.c].is_empty()

func magnet() -> bool:
 for j in slots.size():
  var b=slots[j]
  if b and b.fly==0 and not ready(b) and not linked(b):
   cols[b.col].push_front(b)
   slots[j]=null
   blocked=0
   return true
 return false

func send(b,slot: int,royal=false):
 var best=-1
 var distance=INF
 for i in edge[b.c]:
  var d=point(i).distance_to(NEST)+rng.randf()*cell*3
  if d<distance:
   distance=d
   best=i
 if best<0: return false
 edge[b.c].erase(best)
 b.fly+=1
 bugs.append({"pos":NEST+Vector2(rng.randf_range(-10,10),0),"goal":point(best),"i":best,
   "b":b,"slot":slot,"returning":false,"speed":260.0+rng.randf()*80.0,
   "angle":0.0,"wiggle":rng.randf()*6,"royal":royal})
 return true

func bite(f):
 var b=f.b
 var i=int(f.i)
 b.fly-=1
 if armor.erase(i):
  edge[b.c][i]=true
  events.append(["crack",i,b.c])
  return
 grid[i]=-1
 left-=1
 b.left-=1
 if i%n>0: expose(i-1)
 if i%n<n-1: expose(i+1)
 if i>=n: expose(i-n)
 if i+n<grid.size(): expose(i+n)
 combo=combo+1 if elapsed-last_bite<0.3 else 1
 last_bite=elapsed
 events.append(["eat",i,b.c])
 if rule.get("key",-1)==i:
  unlocked=true
  events.append(["key",i,b.c])
 if rule.get("hive",-1)==i:
  hive=true
  slots.append(null)
  events.append(["hive",i,b.c])
 if b.left==0:
  var j=slots.find(b)
  assert(j>=0)
  slots[j]=b.get("next")
  done+=1
  freeze=0.07
  events.append(["clear",i,b.c])

func tick(real_dt: float, twice=false):
 events.clear()
 if state!="play": return
 var dt=minf(0.05,real_dt)
 if freeze>0:
  freeze-=dt
  return
 step(dt)
 if twice and state=="play": step(dt)

func step(dt: float):
 # Preserve the original launch cadence and round trip. Never speed up a full tray.
 elapsed+=dt
 for j in slots.size():
  var b=slots[j]
  if not b: continue
  b.cool-=dt
  for k in 8:
   if b.cool>0 or b.left-b.fly<=0: break
   if send(b,j): b.cool+=clampf(4.0/totals[b.c],0.006,0.07)
   else: b.cool=0.15
  if b.cool< -0.1: b.cool=0.0
 if queen_time>0:
  queen_time-=dt
  queen_cool-=dt
  if queen_cool<=0:
   queen_cool=0.07
   var sent={}
   for queue in [slots]+cols:
    for box in queue:
     if not box: continue
     for b in [box,box.get("next")]:
      if b and not sent.has(b.c) and b.left-b.fly>1 and ready(b) and send(b,-1,true):
       sent[b.c]=true
 var live=[]
 for f in bugs:
  var aim=NEST if f.returning else f.goal
  var delta=aim-f.pos
  var length=delta.length()
  var speed=f.speed*dt*(1.0+WIDTH/600.0)
  f.angle=delta.angle()
  f.wiggle+=dt*30.0
  if length<=speed:
   if f.returning: continue
   f.pos=aim
   f.returning=true
   bite(f)
  else: f.pos+=delta*(speed/length)
  live.append(f)
 bugs=live
 if not bugs.is_empty() or queen_time>0:
  blocked=0
  return
 if left<=0:
  state="win"
  return
 for b in slots:
  if ready(b):
   blocked=0
   return
 for k in 4:
  if reason(k)=="":
   blocked=0
   return
 blocked+=dt
 if blocked>0.6: state="stuck"

func extra_slot():
 slots.append(null)
 state="play"
 blocked=0

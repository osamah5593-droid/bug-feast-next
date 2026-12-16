extends Node
var sfx=true
var music=true
var pool=[]
var index=0
var notes={}
var clock=0.0
var beat=0
const TUNE=[72,0,76,79,0,76,74,0,72,0,69,72,0,74,76,0,79,81,79,76,0,74,76,0,72,74,72,69,72,0,0,0]
func _ready():
 for i in 12:
  var voice=AudioStreamPlayer.new()
  add_child(voice)
  pool.append(voice)

func tone(note: int, backing=false):
 if DisplayServer.get_name()=="headless": return
 if not note or (not backing and not sfx) or pool.is_empty(): return
 var key=note+(200 if backing else 0)
 if not notes.has(key):
  var sample=AudioStreamWAV.new()
  sample.format=AudioStreamWAV.FORMAT_16_BITS
  sample.mix_rate=22050
  var data=PackedByteArray()
  var size=12100 if backing else 2400
  data.resize(size*2)
  var step=TAU*440.0*pow(2.0,(note-69)/12.0)/22050.0
  for j in size:
   var v=sin(j*step)+0.12*sin(2*j*step)
   data.encode_s16(j*2,int(11000*v*minf(1,j/80.0)*pow(1.0-float(j)/size,2)))
  sample.data=data
  notes[key]=sample
 var player=pool[index]
 index=(index+1)%pool.size()
 player.volume_db=-19 if backing else -9
 player.stream=notes[key]
 player.play()

func _process(dt):
 if not music: return
 clock-=dt
 if clock<=0:
  clock=0.31
  tone(TUNE[beat%32],true)
  if beat%4==0: tone([48,45,41,43][floori(beat/4.0)%4],true)
  beat+=1

func _exit_tree():
 for player in pool:
  player.stop()
  player.stream=null
 pool.clear()
 notes.clear()

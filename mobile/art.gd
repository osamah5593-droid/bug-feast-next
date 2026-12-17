extends Node2D
const INK=Color("202446")
const MUTED=Color("626589")
const PAPER=Color("fffbed")
const WHITE=Color.WHITE
const CORAL=Color("f95865")
const HONEY=Color("ffcb43")
const GREEN=Color("44d6a0")
const PURPLE=Color("7164dc")
const PALETTE=["ff4757","ff9f1a","ffd32a","2ed573","1fc8f5","3b5bfd","9c55f2","ff5fb0","a0612f","ffffff","2f3542","00c2a0","ffc8a2","a8e6ff","a4b0be","1f8a45","9b1d2a","b8f03c","1e2a78","f5d98f","d4b8ff","ffc2dc","5c3317","b6f5d8"]
const WORLDS=["Dewdrop Grove","Sunlit Dunes","Candy Valley","Coral Cove","Starfall Sky"]
const SKY=["87dbe9","ffbd88","f5b7d9","428cd1","383474"]
const HILLS=["54c597","e69457","da72b5","187fa2","5750a5"]
const FORE=["268c77","c66d4d","a85395","1f597e","303765"]
const SKINS={"cap":"21bfac","lilac":"ca83ee","nova":"5756cf","peach":"ff8869","classic":"ff514c","bee":"ffbe32","star":"429ff8","ninja":"41ba92","crown":"ff9f1a","jade":"0ab998","aurora":"a075ff"}
const FRAMES={"sunset":"fc7c54","wood":"df9651","ocean":"399ddb","candy":"f071a6","mint":"42c9a2","night":"524193","gold":"edbb3c"}
var styles={}
var regular: Font
var bold: Font
var clock=0.0
var hit=[]
var highlight=""
var pal=[]
var previews={}

func prepare_art():
 regular=ThemeDB.fallback_font
 var font=FontVariation.new()
 font.base_font=regular
 font.variation_embolden=0.8
 bold=font
 for hex in PALETTE: pal.append(Color(hex))

func rect(x,y,w,h,color,r=12):
 var id=str(color.to_html())+":"+str(int(r))
 if not styles.has(id):
  var s=StyleBoxFlat.new()
  s.bg_color=color
  s.set_corner_radius_all(int(r))
  s.anti_aliasing=true
  styles[id]=s
 draw_style_box(styles[id],Rect2(x,y,w,h))

func card(x,y,w,h,color,r=17,depth=4):
 rect(x,y+depth,w,h,INK,r)
 rect(x,y,w,h,color,r)
 rect(x+3,y+2,w-6,3,Color(1,1,1,0.26),r)

func label(t,x,y,size=16,color=INK,strong=true,width=340):
 var f=bold if strong else regular
 var s=int(size)
 while s>9 and f.get_string_size(str(t),HORIZONTAL_ALIGNMENT_LEFT,-1,s).x>width: s-=1
 draw_string(f,Vector2(x-width/2.0,y+(f.get_ascent(s)-f.get_descent(s))*0.5),str(t),HORIZONTAL_ALIGNMENT_CENTER,width,s,color)

func target(id,x,y,w,h):
 hit.append([id,Rect2(x,y,w,h)])

func button(id,t,x,y,w,h,col=WHITE,fg=INK,size=16):
 var down=highlight==id
 card(x,y+(3 if down else 0),w,h,col,mini(int(h*0.45),18),1 if down else 4)
 label(t,x+w*0.5,y+h*0.5+(3 if down else 0),size,fg,true,w-10)
 target(id,x,y,w,h+4)

func line(a,b,c,width=2.0):
 draw_line(a,b,c,width,true)

func dot(pos,r,color):
 draw_circle(pos,r,color,true,-1,true)

func star(pos,r,tint):
 var points=PackedVector2Array()
 for k in 10:
  points.append(pos+Vector2.UP.rotated(k*PI/5.0)*r*(1 if k%2==0 else 0.5))
 draw_colored_polygon(points,tint)

func coin(pos,r=9):
 dot(pos,r,Color("d88622"))
 dot(pos-Vector2(0,1.5),r*0.87,HONEY)
 draw_arc(pos-Vector2(0,1),r*0.64,PI,PI*1.7,10,WHITE,1.5,true)
 line(pos-Vector2(0,r*0.4),pos+Vector2(0,r*0.2),Color("c57726"),2.5)

func golden_key(pos,r=1.0):
 var a=pos+Vector2(-5,-3)*r
 for c in [INK,HONEY]:
  var w=(7 if c==INK else 3.8)*r
  line(a,pos+Vector2(6,6)*r,c,w)
  line(pos+Vector2(6,6)*r,pos+Vector2(9,3)*r,c,w)
  draw_arc(a,5*r,0,TAU,18,c,w,true)

func padlock(pos,scale_by=1.0):
 draw_arc(pos+Vector2(0,-2),4.5*scale_by,PI,TAU,14,INK,2.3,true)
 rect(pos.x-7*scale_by,pos.y-2,14*scale_by,10*scale_by,INK,3)
 dot(pos+Vector2(0,2),1.3*scale_by,WHITE)

func mascot(pos: Vector2,r: float,skin: String,mood="happy",tilt=0.0):
 var color=Color(SKINS.get(skin,SKINS.classic))
 draw_set_transform(pos,tilt,Vector2.ONE*r/30.0)
 for side in [-1,1]:
  line(Vector2(10*side,-19),Vector2(19*side,-35),INK,3)
  dot(Vector2(19*side,-35),4.4,INK)
  for i in 3:
   var foot=Vector2(side*(31+2*sin(clock*6+i)),i*10-4)
   line(Vector2(17*side,i*8-5),foot,INK,3)
   dot(foot,2.6,INK)
  dot(Vector2(side*11,25),6,INK)
 dot(Vector2.ZERO,29,INK)
 dot(Vector2.ZERO,26,color)
 for side in [-1,1]:
  dot(Vector2(side*20,10),4,INK.darkened(0.1))
  if skin in ["star","aurora"]: star(Vector2(19*side,10),5,PAPER)
 if skin in ["bee","jade"]:
  line(Vector2(-15,18),Vector2(15,18),INK,5)
 if skin=="cap":
  rect(-21,-29,43,12,Color("285ad6"),6)
  rect(-30,-21,45,6,HONEY,3)
 if skin in ["lilac","nova","peach"]:
  for side in [-1,1]:
   star(Vector2(20*side,-17),8,WHITE if skin!="nova" else HONEY)
  if skin=="nova": star(Vector2(0,-25),11,HONEY)
 if skin=="ninja": rect(-26,-14,52,13,INK,6)
 if skin=="crown":
  draw_colored_polygon(PackedVector2Array([Vector2(-12,-22),Vector2(-15,-37),Vector2(-7,-32),Vector2(0,-42),Vector2(7,-32),Vector2(15,-37),Vector2(12,-22)]),HONEY)
 for side in [-1,1]:
  var eye=Vector2(10*side,-6)
  if fmod(clock,4.5)<0.11: line(eye-Vector2(4,0),eye+Vector2(4,0),INK,3)
  else:
   dot(eye,8,WHITE)
   dot(eye+Vector2(1,1),4.5,INK)
   dot(eye+Vector2(2,-1),1.6,WHITE)
  dot(Vector2(12*side,5),3,Color(1,0.66,0.66,0.85))
 if mood=="worry": dot(Vector2(0,10),4,INK)
 else:
  draw_arc(Vector2(0,6),6.5,0.1,PI-0.1,14,INK,3,true)
  dot(Vector2(-10,-19),3,Color(1,1,1,0.55))
 draw_set_transform(Vector2.ZERO)

func beetle(f,r,skin):
 var wing=sin(f.wiggle)
 draw_set_transform(f.pos,f.angle,Vector2.ONE*r)
 var shell=pal[f.b.c]
 for k in [-1,1]:
  for j in [-1,0,1]:
   line(Vector2(j*0.47,k*0.3),Vector2(j*0.55+wing*0.21*k,k*1.01),INK,0.14)
  line(Vector2(0.86,0),Vector2(1.48,k*0.47),INK,0.15)
  dot(Vector2(0.05,k*0.65),0.38+wing*0.1,Color(1,1,1,0.5))
 dot(Vector2(0.82,0),0.44,INK)
 dot(Vector2(-0.04,0.0),0.85,INK)
 dot(Vector2(-0.04,0.0),0.71,shell)
 line(Vector2(-0.77,0),Vector2(0.65,0),INK,0.13)
 if skin=="bee" or skin=="jade": line(Vector2(-0.15,-0.65),Vector2(-0.15,0.65),INK,0.32)
 elif skin in ["star","aurora","nova","lilac","peach"]: star(Vector2.ZERO,0.65,WHITE)
 elif skin=="ninja": line(Vector2(0.9,-0.42),Vector2(0.9,0.42),CORAL,0.22)
 else:
  dot(Vector2(-0.3,-0.35),0.15,INK)
  dot(Vector2(0.18,0.34),0.17,INK)
 if f.royal or skin=="crown": star(Vector2(1.18,0),0.59,HONEY)
 dot(Vector2(0.3,-0.3),0.11,WHITE)
 draw_set_transform(Vector2.ZERO)

func landscape(world,detail=true):
 var sky=Color(SKY[world])
 var hills=Color(HILLS[world])
 var fore=Color(FORE[world])
 draw_rect(Rect2(-300,-350,990,1600),sky)
 var sun=Vector2(301,180)
 dot(sun,54,Color(1,1,1,0.1))
 dot(sun,39,Color("ffdf84") if world<3 else Color(1,1,1,0.24))
 for i in 7:
  var x=(i*117)%460-35+sin(clock*0.16+i)*8
  var y=102+(i*103)%345
  if world==4: star(Vector2(x,y),4+sin(clock+i)*2,WHITE)
  elif world==3: draw_arc(Vector2(x,y),11,0,TAU,20,Color(1,1,1,0.38),2,true)
  else:
   for j in 3: dot(Vector2(x+19*j,y),14 if j!=1 else 22,sky.lightened(0.54))
 for i in 4:
  dot(Vector2(-40+155*i,476+(i%2)*50),188,hills)
  dot(Vector2(-50+156*i,607-(i%2)*55),175,fore)
 draw_rect(Rect2(-300,612,990,520),fore)
 if not detail: return
 for i in 21:
  var x=(i*179+23)%395
  var y=332+i*18
  if abs(x-195)<110: continue
  var pt=Vector2(x,y)
  if world==4:
   star(pt,6,Color("fff6be"))
  elif world==2:
   line(pt,pt-Vector2(0,32),WHITE,4)
   dot(pt-Vector2(0,33),13,CORAL)
   dot(pt-Vector2(0,33),8,PAPER)
   dot(pt-Vector2(0,33),5,CORAL)
  elif world==1 or world==3:
   var c=Color("287e69") if world==1 else CORAL
   for k in [-1,0,1]:
    var tip=pt+Vector2(k*8,-22+abs(k)*7)
    line(pt,tip,c,6)
    dot(tip,3.5,c)
  else:
   for k in 5: dot(pt+Vector2(6,0).rotated(k*TAU/5),4,WHITE)
   dot(pt,4,HONEY)

func picture(lv,levels):
 if not previews.has(lv):
  var data=levels[lv-1]
  var pixels=preload("res://board.gd").unpack(data.g)
  var n=int(data.N)
  var img=Image.create(n,n,false,Image.FORMAT_RGBA8)
  for i in pixels.size(): img.set_pixel(i%n,floori(float(i)/n),pal[pixels[i]])
  previews[lv]=ImageTexture.create_from_image(img)
 return previews[lv]

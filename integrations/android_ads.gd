extends Node
## For a separately reviewed Android build with Poing 5.1.
## Do not package this adapter unless every mediated source enforces gated exits.
signal finished(kind: String, earned: bool)
var guard: Callable
var units := {}
var active = null
var placement := ""
var ticket := 0
var earned := false
var listener
var configured := false

func configure(reviewed_units: Dictionary, policy: Callable) -> bool:
 if OS.get_name()!="Android" or configured or not policy.is_valid(): return false
 if policy.call("initialize","")!=true: return false
 for k in ["rewarded","break"]:
  if not str(reviewed_units.get(k,"")).begins_with("ca-app-pub-"): return false
 guard = policy
 units = reviewed_units.duplicate()
 var conf = RequestConfiguration.new()
 conf.tag_for_child_directed_treatment = RequestConfiguration.TagForChildDirectedTreatment.TRUE
 conf.max_ad_content_rating = RequestConfiguration.MAX_AD_CONTENT_RATING_G
 MobileAds.set_request_configuration(conf)
 MobileAds.initialize()
 configured = true
 return true

func request(kind: String, approval: String) -> bool:
 if not configured or placement!="" or kind not in ["double","retry","break"]: return false
 if not guard.is_valid() or guard.call(kind,approval)!=true: return false
 placement=kind
 earned=false
 ticket+=1
 var id=ticket
 var cb=InterstitialAdLoadCallback.new() if kind=="break" else RewardedAdLoadCallback.new()
 cb.on_ad_failed_to_load=func(_err): _complete(id,false)
 cb.on_ad_loaded=func(ad): _show(id,ad)
 get_tree().create_timer(12.0).timeout.connect(func():
  if id==ticket and active==null: _complete(id,false)
 )
 if kind=="break": InterstitialAdLoader.new().load(units["break"],AdRequest.new(),cb)
 else: RewardedAdLoader.new().load(units.rewarded,AdRequest.new(),cb)
 return true

func _show(id,ad):
 if id!=ticket or placement=="":
  ad.destroy()
  return
 if not guard.is_valid() or guard.call("still_allowed",placement)!=true:
  ad.destroy()
  _complete(id,false)
  return
 active=ad
 var cb=FullScreenContentCallback.new()
 cb.on_ad_failed_to_show_full_screen_content=func(_err): _complete(id,false)
 cb.on_ad_dismissed_full_screen_content=func(): _complete(id,earned)
 ad.full_screen_content_callback=cb
 if placement=="break":
  ad.show()
 else:
  listener=OnUserEarnedRewardListener.new()
  listener.on_user_earned_reward=func(_item):
   if id==ticket and active!=null: earned=true
  ad.show(listener)

func _complete(id,credit):
 if id!=ticket or placement=="": return
 var kind=placement
 ticket+=1
 placement=""
 if active: active.destroy()
 active=null
 listener=null
 finished.emit(kind,credit and kind!="break")

func _notification(what):
 if what==NOTIFICATION_APPLICATION_PAUSED and active==null and placement!="":
  _complete(ticket,false)
